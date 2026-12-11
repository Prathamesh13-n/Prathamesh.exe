import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY } from 'd3-force'
import { endpoints, hues, lightHues } from './graphBuilder'

const radii = { Profile:13, Repository:8.5, Project:7, Technology:5, Dependency:4, Language:5.5, Folder:4.5, File:3.1 }
const radius = node => radii[node.type] || 4
const repulsion = { Profile:-360, Repository:-225, Project:-110 }
const communityCenters = {
  'Cloud Engineering':[-175,-100], Frontend:[164,-122], Backend:[-127,130],
  Database:[135,139], DevOps:[-195,20], 'Data & AI':[55,-170],
}
const groupCenter = node => communityCenters[node.group] || [0,0]
const distance = link => link.relation === 'Owns repository' ? 138 :
  link.relation === 'Contains' ? 61 : link.relation === 'Portfolio project' ? 82 : 92
const frameLength = 1000 / 60

function phaseFor(id) {
  let hash = 0
  for (let index = 0; index < id.length; index++) hash = (Math.imul(31,hash) + id.charCodeAt(index)) | 0
  return (hash >>> 0) / 4294967296
}

function displacement(body, time) {
  const phase = body.phase
  const amplitude = body.type === 'Profile' ? 2.2 : 3.4 + phase * 2.2
  return [
    Math.sin(time * (.92 + phase * .42) + phase * 41) * amplitude,
    Math.cos(time * (.81 + phase * .52) + phase * 27) * amplitude * .77,
  ]
}

function intersects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

export default forwardRef(function RepositoryGraph({ graph, active, filter, speed, paused, reduced, theme, onSelect }, ref) {
  const wrapper = useRef(null)
  const canvas = useRef(null)
  const model = useRef(null)
  const motionClock = useRef(0)
  const manualCamera = useRef(false)
  const settings = useRef({ speed, paused, reduced })
  const [size, setSize] = useState({ width:1, height:1 })
  const [visible, setVisible] = useState(true)
  const [hover, setHover] = useState(null)
  settings.current = { speed, paused, reduced }

  function fit(duration) {
    const element = wrapper.current
    if (!element || !canvas.current || element.clientWidth < 100 || graph.nodes.length < 2) return
    const padding = Math.round(Math.min(element.clientWidth,element.clientHeight) * .10)
    canvas.current.zoomToFit(duration, padding)
  }

  useEffect(() => {
    const element = wrapper.current
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.max(1,Math.round(entry.contentRect.width))
      const height = Math.max(1,Math.round(entry.contentRect.height))
      setSize(current=>current.width === width && current.height === height ? current : { width,height })
    })
    observer.observe(element)
    const intersection = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    intersection.observe(element)
    return () => { observer.disconnect(); intersection.disconnect() }
  }, [])

  useEffect(() => {
    // Simulate the stable layout separately. Canvas nodes hold the published
    // position, so edges, collision targets and hit testing share its motion.
    const current = model.current
    const bodies = graph.nodes.map(node => {
      const old = current?.byId.get(node.id)
      return { ...node, x:old?.x ?? node.x, y:old?.y ?? node.y, vx:old?.vx ?? 0, vy:old?.vy ?? 0, fx:null, fy:null, phase:phaseFor(node.id) }
    })
    const byId = new Map(bodies.map(body => [body.id,body]))
    const seeded = new Set()
    const links = graph.links.map(link => {
      const [source,target] = endpoints(link)
      const a = byId.get(source), b = byId.get(target)
      if (a && b && Number.isFinite(a.x) && current?.byId.has(a.id) && !current.byId.has(b.id) && !seeded.has(b.id)) {
        b.x = a.x + (b.phase-.5)*48
        b.y = a.y + (Math.sin(b.phase*39)*22)
        seeded.add(b.id)
      }
      return { ...link, source, target }
    })
    const simulation = forceSimulation(bodies).stop()
      .force('charge',forceManyBody().strength(node=>repulsion[node.type] || -78))
      .force('links',forceLink(links).id(node=>node.id).distance(distance).strength(link=>link.relation === 'Owns repository' ? .33 : .49))
      .force('collide',forceCollide(node=>radius(node)+(node.type === 'Repository' ? 18 : 10)).iterations(3))
      .force('center',forceCenter(0,0).strength(.1))
      .force('community-x',forceX(node=>groupCenter(node)[0]).strength(.041))
      .force('community-y',forceY(node=>groupCenter(node)[1]).strength(.041))
      .alpha(current ? .52 : .87).alphaDecay(.045).velocityDecay(.43)
    const dragging = new Set()
    const entries = graph.nodes.map(node=>({node,body:byId.get(node.id)}))
    const born = new Map(entries.filter(({node})=>current?.byId.size > 1 && !current.byId.has(node.id)).map(({node})=>[node.id,motionClock.current]))
    const runtime = { simulation, byId, dragging, born, settled:false, publish }
    function publish(time, floating) {
      for (const { node,body } of entries) {
        if (dragging.has(node.id)) continue
        const [x,y] = floating ? displacement(body,time) : [0,0]
        node.x = body.x + x
        node.y = body.y + y
      }
    }
    model.current = runtime
    const { reduced,paused } = settings.current
    if (reduced) {
      simulation.tick(145)
      runtime.settled = true
    } else if (!paused && (!current || current.byId.size <= 1)) {
      simulation.tick(30)
    }
    publish(motionClock.current,!reduced)
    if (!manualCamera.current) {
      fit(0)
    }
    return () => { simulation.stop() }
  }, [graph])

  useEffect(() => {
    if (size.width > 100 && !manualCamera.current) fit(0)
  }, [size.width,size.height])

  useEffect(() => {
    if (reduced) {
      const runtime = model.current
      if (runtime && !runtime.settled) {
        runtime.simulation.tick(145)
        runtime.settled = true
        runtime.publish(motionClock.current,false)
        if (canvas.current) canvas.current.zoom(canvas.current.zoom(),0)
        if (!manualCamera.current) fit(0)
      }
      return
    }
    if (!visible || paused || !model.current) return
    let frame
    let previous = performance.now()
    let accumulator = 0
    const runtime = model.current
    function run(time) {
      const elapsed = Math.min(time-previous,50) * settings.current.speed
      previous = time
      if (!document.hidden) {
        motionClock.current += elapsed / 1000
        if (!runtime.settled) {
          accumulator += elapsed
          while (accumulator >= frameLength) {
            runtime.simulation.tick()
            accumulator -= frameLength
          }
          if (runtime.simulation.alpha() < .022 && !runtime.dragging.size) {
            runtime.settled = true
            if (!manualCamera.current) fit(450)
          }
        }
        runtime.publish(motionClock.current,true)
      }
      frame = requestAnimationFrame(run)
    }
    frame = requestAnimationFrame(run)
    return () => cancelAnimationFrame(frame)
  }, [graph,visible,paused,reduced])

  const centered = hover || active
  const byId = useMemo(() => new Map(graph.nodes.map(node=>[node.id,node])),[graph])
  const adjacent = useMemo(() => {
    const ids = new Set([centered])
    for (const link of graph.links) {
      const [a,b] = endpoints(link)
      if (a === centered) ids.add(b)
      if (b === centered) ids.add(a)
    }
    return ids
  }, [graph,centered])
  const allowedIds = useMemo(() => {
    const allowed = node => filter === 'All Nodes' || (filter === 'Technologies' && ['Technology','Dependency'].includes(node.type)) ||
      (filter === 'Source Files' && node.type === 'File') || (filter === 'Repositories' && node.type === 'Repository') ||
      (filter === 'Web Development' && [node.group,...(node.groups || [])].some(group=>group === 'Frontend' || group === 'Backend')) ||
      node.group === filter || node.groups?.includes(filter)
    return new Set(graph.nodes.filter(allowed).map(node => node.id))
  }, [graph, filter])
  const highlightedNodes = useMemo(() => graph.nodes.filter(node => node.id === hover || node.id === active ||
    (allowedIds.has(node.id) && (!hover && active === 'profile' || adjacent.has(node.id)))),
  [graph, hover, active, allowedIds, adjacent])
  const highlightedIds = useMemo(() => new Set(highlightedNodes.map(node => node.id)), [highlightedNodes])
  const dark = theme === 'dark'
  const hoverNode = byId.get(hover)
  const labels = useMemo(() => [...graph.nodes].sort((a,b) => {
    const importance = node => node.id === hover ? 0 : node.id === active ? 1 :
      node.type === 'Profile' ? 2 : ['Repository','Project'].includes(node.type) ? 3 : 4
    return importance(a)-importance(b)
  }),[graph,hover,active])

  function renderLabels(context, scale) {
    const used = []
    const font = 11/scale
    const height = 12/scale
    const horizontalPadding = 4/scale
    context.save()
    context.font = '500 ' + font + 'px Inter, sans-serif'
    context.textBaseline = 'top'
    context.textAlign = 'left'
    context.fillStyle = dark ? '#e8e4dc' : '#25231f'
    for (const node of labels) {
      const salient = node.id === hover || node.id === active
      const major = ['Profile','Repository','Project'].includes(node.type)
      if (!salient && (!highlightedIds.has(node.id) || (!major && scale < 1.75))) continue
      if (!Number.isFinite(node.x) || !Number.isFinite(node.y)) continue
      const text = node.label.length > 34 ? node.label.slice(0,32) + '…' : node.label
      const width = context.measureText(text).width
      const r = radius(node) + 4/scale
      const options = [
        {x:node.x-width/2,y:node.y+r},
        {x:node.x+r,y:node.y-height/2},
        {x:node.x-width-r,y:node.y-height/2},
        {x:node.x-width/2,y:node.y-r-height},
      ]
      for (const point of options) {
        const box = { x:point.x-horizontalPadding, y:point.y-2/scale, w:width+2*horizontalPadding,h:height+4/scale }
        if (used.some(other=>intersects(box,other))) continue
        if (highlightedNodes.some(other=>other.id !== node.id && intersects(box,{
          x:other.x-radius(other),y:other.y-radius(other),w:2*radius(other),h:2*radius(other),
        }))) continue
        used.push(box)
        context.fillText(text,point.x,point.y)
        break
      }
      if (used.length >= 44) break
    }
    context.restore()
  }

  function focus(id) {
    const node = byId.get(id)
    if (!canvas.current || !Number.isFinite(node?.x)) return
    manualCamera.current = true
    canvas.current.centerAt(node.x,node.y,reduced ? 0 : 420)
    canvas.current.zoom(Math.max(canvas.current.zoom(),1.3),reduced ? 0 : 420)
  }
  function dragNode(node) {
    const runtime = model.current
    const body = runtime?.byId.get(node.id)
    if (!body) return
    runtime.dragging.add(node.id)
    body.fx = body.x = node.x
    body.fy = body.y = node.y
    if (!paused && !reduced) {
      runtime.settled = false
      runtime.simulation.alpha(Math.max(.18,runtime.simulation.alpha()))
    }
  }
  function endDrag(node) {
    const runtime = model.current
    const body = runtime?.byId.get(node.id)
    if (!body) return
    runtime.dragging.delete(node.id)
    const [x,y] = reduced ? [0,0] : displacement(body,motionClock.current)
    body.x = node.x - x
    body.y = node.y - y
    body.fx = null
    body.fy = null
    body.vx = 0
    body.vy = 0
  }

  useImperativeHandle(ref, () => ({
    focus,
    fit() { manualCamera.current = true; fit(reduced ? 0 : 440) },
    reset() { manualCamera.current = false; fit(reduced ? 0 : 440) },
    zoom(step) {
      if (!canvas.current) return
      manualCamera.current = true
      canvas.current.zoom(Math.min(8,Math.max(.16,canvas.current.zoom() * step)),reduced ? 0 : 180)
    },
  }))

  return <div className="universe-canvas" ref={wrapper} aria-label="Interactive GitHub relationship graph"
    onPointerDownCapture={()=>{manualCamera.current=true}} onWheelCapture={()=>{manualCamera.current=true}}>
    <ForceGraph2D ref={canvas} graphData={graph} width={size.width} height={size.height}
      backgroundColor="rgba(0,0,0,0)" cooldownTicks={0} autoPauseRedraw={!visible || paused || reduced}
      showNavInfo={false} minZoom={.12} maxZoom={8} nodeLabel="" nodeRelSize={1}
      onNodeClick={node=>onSelect(node.id)} onNodeHover={node=>setHover(node?.id || null)}
      onNodeDrag={dragNode} onNodeDragEnd={endDrag} onRenderFramePost={renderLabels}
      linkColor={link=>{
        const [a,b] = endpoints(link)
        const related = (a === centered || b === centered) && (filter === 'All Nodes' || allowedIds.has(a === centered ? b : a))
        const overview = !hover && active === 'profile' && filter === 'All Nodes'
        return related ? (dark ? 'rgba(220,197,164,.81)' : 'rgba(102,76,50,.77)') :
          overview ? (dark ? 'rgba(192,192,209,.42)' : 'rgba(83,75,67,.43)') :
            (dark ? 'rgba(174,174,198,.22)' : 'rgba(77,69,61,.23)')
      }}
      linkWidth={link=>endpoints(link).includes(centered) ? 1.3 : .9}
      nodePointerAreaPaint={(node,color,context)=>{
        context.fillStyle = color
        context.beginPath()
        context.arc(node.x,node.y,radius(node)+3,0,Math.PI*2)
        context.fill()
      }}
      nodeCanvasObject={(node,context,scale)=>{
        const selected = node.id === active
        const pointed = node.id === hover
        const born = model.current?.born.get(node.id)
        const entrance = born === undefined || reduced || paused ? 1 : Math.min(1,.32 + (motionClock.current-born)*2.25)
        context.globalAlpha = (highlightedIds.has(node.id) ? 1 : .32) * entrance
        context.beginPath()
        context.arc(node.x,node.y,radius(node)*(pointed ? 1.18 : 1),0,Math.PI*2)
        const palette = dark ? hues : lightHues
        context.fillStyle = palette[node.group] || palette.Repositories
        context.fill()
        if (selected || pointed) {
          context.strokeStyle = dark ? '#e8e4dc' : '#42362a'
          context.lineWidth = 1.5/scale
          context.stroke()
        }
        context.globalAlpha = 1
      }}/>
    {hoverNode && <div className="universe-tooltip" aria-hidden="true"><strong>{hoverNode.label}</strong><span>{hoverNode.type}</span></div>}
  </div>
})
