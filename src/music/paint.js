// The moving colours behind Music Wrapped: bands of colour that drift like oil on water, running out into black.
const FRAG = `precision highp float;
uniform vec2 size, seed; uniform float t, edge; uniform vec3 a, b, c, d;
float pm(float x) { return mod((x * 34. + 1.) * x, 289.); }
float h(vec2 p) { p = mod(p, 289.); return pm(pm(p.x) + p.y) / 289.; } // whole numbers only, or neighbouring tiles would not meet
float grain(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
float w(vec2 p) { return n(p) * .65 + n(p * 2.1 + 7.) * .25 + n(p * 4.3 + 3.) * .1; }
vec3 pal(float x) { x = fract(x) * 4.; float f = smoothstep(.15, .85, fract(x)); return x < 1. ? mix(a, b, f) : x < 2. ? mix(b, c, f) : x < 3. ? mix(c, d, f) : mix(d, a, f); }
void main() {
  vec2 u = gl_FragCoord.xy / size, p = u * vec2(size.x / size.y, 1.) * 2.1 + seed;
  vec2 q = vec2(w(p + t * .05), w(p * .9 + vec2(5.2, 1.3) - t * .04));
  float v = w(p + 2.4 * q + vec2(0., t * .03));
  float m = smoothstep(edge - .16, edge + .2, u.y + (q.y - .5) * .5 + (v - .5) * .2);
  vec3 col = mix(vec3(.071), pal(v * 2.6 + q.x), m * smoothstep(.0, .3, m));
  gl_FragColor = vec4(col + (grain(gl_FragCoord.xy + fract(t) * 9.) - .5) * .085, 1.);
}`;
const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
/* look: { c: four colours, edge: where the black begins (0 foot, 1 top), seed } */
export const paint = (canvas, look, { calm = false } = {}) => {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return { to() {}, hold() {}, stop() {} }; // the black card stays readable without it
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['size', 'seed', 't', 'edge', 'a', 'b', 'c', 'd'].map(k => [k, gl.getUniformLocation(prog, k)]));
  const flat = l => [...l.c.flatMap(rgb), l.edge, ...l.seed];
  let now = flat(look), goal = now, last = 0, drawn = 0, run = 0, time = 20, stopped = false;
  const draw = () => {
    const W = Math.max(1, Math.round(canvas.clientWidth)), H = Math.max(1, Math.round(canvas.clientHeight)); // one pixel each is plenty for something this soft
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H); gl.uniform2f(at.size, W, H); gl.uniform1f(at.t, time);
    ['a', 'b', 'c', 'd'].forEach((k, i) => gl.uniform3fv(at[k], now.slice(i * 3, i * 3 + 3)));
    gl.uniform1f(at.edge, now[12]); gl.uniform2f(at.seed, now[13], now[14]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = ms => {
    if (stopped) return;
    if (!canvas.isConnected) return stop();
    run = requestAnimationFrame(tick);
    if (ms - drawn < 30) return; // about 30 pictures a second
    const dt = Math.min(.1, (ms - (last || ms)) / 1000), k = 1 - Math.exp(-dt * 4.5);
    last = drawn = ms; time += dt * 1.6; now = now.map((v, i) => v + (goal[i] - v) * k); draw();
  };
  const stop = () => { if (stopped) return; stopped = true; cancelAnimationFrame(run); off.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  const off = new ResizeObserver(() => { if (!stopped) draw(); });
  off.observe(canvas);
  if (!calm) run = requestAnimationFrame(tick);
  /* hold(true) rests, hold(false) goes on */
  const hold = on => { cancelAnimationFrame(run); last = 0; if (!on && !calm && !stopped) run = requestAnimationFrame(tick); };
  return { hold, to(l) { goal = flat(l); if (calm && !stopped) { now = goal; draw(); } }, stop };
};
