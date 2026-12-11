import React, { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { DetailDialog } from './ui'

export default function CredentialViewer({ items, index, opener, onChange, close }) {
  const certificate = items[index]
  const [zoom, setZoom] = useState(1)
  const [pdf, setPdf] = useState(false)
  const viewport = useRef(null)
  const drag = useRef(null)
  function fit() {
    setZoom(1)
    viewport.current?.scrollTo({ left: 0, top: 0, behavior: 'instant' })
  }
  function step(direction) {
    fit()
    onChange((index + direction + items.length) % items.length)
  }
  function panStart(event) {
    if (zoom === 1 || event.pointerType !== 'mouse' || event.button !== 0) return
    const element = event.currentTarget
    drag.current = { x: event.clientX, y: event.clientY, left: element.scrollLeft, top: element.scrollTop }
    element.setPointerCapture(event.pointerId)
  }
  function pan(event) {
    if (!drag.current) return
    event.currentTarget.scrollLeft = drag.current.left + drag.current.x - event.clientX
    event.currentTarget.scrollTop = drag.current.top + drag.current.y - event.clientY
  }
  return createPortal(<DetailDialog opener={opener} onClose={close} className="credential-viewer" zoomTransition>
    <div className="credential-viewer-heading">
      <h2 id="detail-title">{certificate.title}</h2>
      <p>{certificate.issuer}{certificate.date && <> · <time dateTime={certificate.date}>{formatDate(certificate.date)}</time></>}</p>
      {certificate.credentialId && <p className="eyebrow">Credential ID {certificate.credentialId}</p>}
    </div>
    <div className="credential-viewer-controls" role="group" aria-label="Certificate preview controls">
      {items.length > 1 && <>
        <button type="button" className="icon" aria-label="Previous certificate" onClick={() => step(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
        <button type="button" className="icon" aria-label="Next certificate" onClick={() => step(1)}><ChevronRight size={18} aria-hidden="true" /></button>
      </>}
      {!pdf && <>
        <button type="button" className="icon" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom(value => Math.max(1, value - .25))}><Minus size={18} aria-hidden="true" /></button>
        <button type="button" className="icon" aria-label="Zoom in" disabled={zoom >= 3} onClick={() => setZoom(value => Math.min(3, value + .25))}><Plus size={18} aria-hidden="true" /></button>
        <button type="button" className="button" onClick={fit}>Fit to screen</button>
        <button type="button" className="text-link" disabled={zoom === 1} onClick={fit}>Reset zoom</button>
      </>}
      {certificate.pdf && (
        <button type="button" className="text-link" aria-pressed={pdf} onClick={() => { fit(); setPdf(value => !value) }}>{pdf ? 'Show image preview' : 'View original PDF'}</button>
      )}
      {certificate.verify && <a className="text-link" href={certificate.verify}>Verify credential</a>}
    </div>
    {pdf && certificate.pdf
      ? <iframe className="credential-pdf" src={certificate.pdf} title={certificate.title + ' PDF'} />
      : <div className={'credential-document' + (zoom > 1 ? ' is-zoomed' : '')} ref={viewport} tabIndex={0} role="region" aria-label="Certificate document"
        onPointerDown={panStart} onPointerMove={pan} onLostPointerCapture={() => { drag.current = null }}>
        <div className="credential-document-image" style={{ width: zoom * 100 + '%', height: zoom * 100 + '%' }}>
          <img src={certificate.image || certificate.thumbnail} alt={certificate.title + ' certificate'} draggable="false" />
        </div>
      </div>}
  </DetailDialog>, document.body)
}

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' })
export function formatDate(date) {
  return date ? dateFormat.format(new Date(date + 'T00:00:00Z')) : ''
}
