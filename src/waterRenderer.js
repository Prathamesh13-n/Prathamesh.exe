const vertexSource = `
attribute vec2 aPosition;
varying vec2 vPosition;
void main() {
  vPosition = aPosition * .5 + .5;
  gl_Position = vec4(aPosition, 0., 1.);
}`

const fragmentSource = `
precision mediump float;
varying vec2 vPosition;
uniform sampler2D uPhoto;
uniform vec2 uCrop;
uniform vec2 uOffset;
uniform float uAspect;
uniform vec4 uRipples[7];
void main() {
  vec2 displacement = vec2(0.);
  for (int i = 0; i < 7; ++i) {
    vec4 ripple = uRipples[i];
    vec2 delta = vPosition - ripple.xy;
    vec2 corrected = delta * vec2(uAspect, 1.);
    float radius = length(corrected);
    float age = ripple.z;
    float wave = radius - age * .54;
    float envelope = exp(-abs(wave) * 33.) * max(0., 1. - age / .88);
    float shift = sin(wave * 56.) * envelope * ripple.w;
    displacement += delta / max(radius, .009) * shift;
  }
  vec2 uv = clamp((vPosition + clamp(displacement, -.009, .009)) * uCrop + uOffset, .001, .999);
  gl_FragColor = texture2D(uPhoto, uv);
}`

export function createWaterRenderer(canvas, photo) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) return null
  const program = gl.createProgram()
  const shaders = []
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
    const shader = gl.createShader(kind)
    shaders.push(shader)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      shaders.forEach(item => gl.deleteShader(item))
      gl.deleteProgram(program)
      return null
    }
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  shaders.forEach(shader => gl.deleteShader(shader))
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const geometry = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, geometry)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'aPosition')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const uniforms = Object.fromEntries(['uCrop', 'uOffset', 'uAspect', 'uRipples[0]'].map(name => [name, gl.getUniformLocation(program, name)]))
  const texture = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.uniform1i(gl.getUniformLocation(program, 'uPhoto'), 0)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  let currentSource
  let frame = 0
  let last = null
  let ripples = []
  const buffer = new Float32Array(28)

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    ripples = []
    last = null
    canvas.classList.remove('is-rippling')
  }
  function draw(time) {
    frame = 0
    ripples = ripples.filter(ripple => time - ripple.time < 880)
    if (!ripples.length || gl.isContextLost() || !photo.naturalWidth) { stop(); return }
    if (photo.currentSrc !== currentSource) {
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo) } catch { stop(); return }
      currentSource = photo.currentSrc
    }
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) { stop(); return }
    const dpr = Math.min(devicePixelRatio, 1.45, 1100 / Math.max(width, height))
    const pixelsWide = Math.max(1, Math.round(width * dpr))
    const pixelsHigh = Math.max(1, Math.round(height * dpr))
    if (canvas.width !== pixelsWide) canvas.width = pixelsWide
    if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh
    gl.viewport(0, 0, canvas.width, canvas.height)
    const ratio = Math.max(width / photo.naturalWidth, height / photo.naturalHeight)
    const cropX = width / (photo.naturalWidth * ratio)
    const cropY = height / (photo.naturalHeight * ratio)
    gl.uniform2f(uniforms.uCrop, cropX, cropY)
    gl.uniform2f(uniforms.uOffset, (1 - cropX) * .62, (1 - cropY) * .5)
    gl.uniform1f(uniforms.uAspect, width / height)
    buffer.fill(0)
    ripples.forEach((ripple, index) => buffer.set([ripple.x, ripple.y, (time - ripple.time) / 1000, ripple.amplitude], index * 4))
    gl.uniform4fv(uniforms['uRipples[0]'], buffer)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    canvas.classList.add('is-rippling')
    frame = requestAnimationFrame(draw)
  }
  function add(x, y, touch) {
    const time = performance.now()
    if (!touch && last && (time - last.time < 95 || Math.hypot(x - last.x, y - last.y) < .045)) return
    const ripple = { x, y, time, amplitude: touch ? .004 : .007 }
    last = ripple
    ripples.push(ripple)
    if (ripples.length > 7) ripples.shift()
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function destroy() {
    stop()
    gl.deleteTexture(texture)
    gl.deleteBuffer(geometry)
    gl.deleteProgram(program)
  }
  return { add, stop, destroy }
}
