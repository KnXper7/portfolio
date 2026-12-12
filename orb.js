/* =====================================================================
   ORB.JS — the living artwork behind the page: sky, horizon, mirror floor
   and one liquid-chrome shape that changes as you scroll.
   One flat rectangle with a custom shader (no 3D library needed).
   You don't need to edit this: change the orb colors/speed in content.js.
   ===================================================================== */
(() => {
  const canvas = document.getElementById("orb");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) { document.body.classList.add("no-webgl"); return; }

  const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uScroll;
uniform vec3 uA; uniform vec3 uB; uniform vec2 uMouse;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
// Liquid chrome: a swirling height field bends the sphere's normal, then the
// bent normal is lit like polished metal with rainbow sheen on the steep folds.
float field(vec3 w, float t){
  for (int i = 0; i < 4; i++) w += 0.6*sin(w.yzx*1.9 + t*0.3 + float(i)*1.3);
  return 0.5*sin(w.x*1.7 + w.y*1.3) + 0.5*sin(w.z*2.1 - w.y);
}
vec3 rainbow(float x){ return 0.5 + 0.5*cos(6.2831*(x + vec3(0.0, 0.33, 0.67))); }
vec3 orbColor(vec3 n, float t){
  vec3 w = n*1.45 + vec3(0.0, t*0.04, 0.0);
  float e = 0.05, h = field(w, t);
  vec3 g = vec3(field(w + vec3(e,0,0), t), field(w + vec3(0,e,0), t), field(w + vec3(0,0,e), t)) - h;
  g /= e;
  vec3 nn = normalize(n - 0.2*(g - n*dot(g, n)));
  vec3 L = normalize(vec3(-0.25, 0.9, 0.45));
  vec3 R = reflect(vec3(0.0, 0.0, -1.0), nn);
  float sky = smoothstep(-0.35, 0.85, R.y);
  float bands = 0.5 + 0.5*sin(R.y*8.0 + R.x*3.0 + h*3.0);
  vec3 col = uB*0.05;
  col += uB * sky * (0.25 + 0.85*bands);
  col += vec3(0.85, 0.93, 1.0) * pow(bands*sky, 3.0) * 0.75;
  float fold = smoothstep(0.6, 2.4, length(g));
  vec3 sheen = mix(rainbow(h*0.55 + nn.x*0.7 + nn.y*0.45 + t*0.03), uA, 0.25);
  col = mix(col, sheen, fold*0.7*(0.35 + 0.65*sky));
  col += vec3(1.0) * pow(max(dot(nn, normalize(L + vec3(0,0,1))), 0.0), 48.0) * 1.1;
  col += mix(uB, vec3(1.0), 0.35) * pow(1.0 - max(n.z, 0.0), 3.0) * 0.9;
  col *= mix(0.4, 1.0, smoothstep(-0.9, 0.3, n.y));   // lit from above
  return col;
}
float sdBox(vec2 q, vec2 size, float rad){
  vec2 k = abs(q) - size + rad;
  return length(max(k, 0.0)) + min(max(k.x, k.y), 0.0) - rad;
}
// Soft layered noise for clouds
float fbm(vec2 x){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++){ v += a*noise(x); x = x*2.03 + 11.7; a *= 0.5; }
  return v;
}
// Blend five colors across the page: hero, work, games, about, contact.
vec3 acts(float s, vec3 k0, vec3 k1, vec3 k2, vec3 k3, vec3 k4){
  vec3 c = mix(k0, k1, smoothstep(0.04, 0.26, s));
  c = mix(c, k2, smoothstep(0.36, 0.52, s));
  c = mix(c, k3, smoothstep(0.60, 0.76, s));
  return mix(c, k4, smoothstep(0.84, 1.0, s));
}
// The hero shape: a ring that twists itself into a crystal and back.
// It is a 3D form traced per pixel, and it turns as you scroll.
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float gemMap(vec3 p, float t, float s){
  p.yz *= rot(0.55 + s*5.0);
  p.xz *= rot(t*0.25 + s*9.0);
  p.xy *= rot(p.z*0.9*sin(t*0.35));                       // liquid twist
  float ring = length(vec2(length(p.xy) - 0.6, p.z)) - 0.2;
  vec3 a = abs(p);
  float crystal = (a.x + a.y + a.z - 0.86)*0.577 - 0.04;
  float m = smoothstep(0.25, 0.75, 0.5 + 0.5*sin(t*0.3 + s*14.0));
  return mix(ring, crystal, m) - 0.03*sin(p.x*5.0 + t)*sin(p.y*5.0 - t*0.7);
}
// Returns color + coverage of the 3D shape at screen offset q
vec4 gem(vec2 q, float r, float t, float s){
  vec2 u = q / r;
  if (dot(u, u) > 1.3) return vec4(0.0);
  vec3 p = vec3(u, 1.4);
  float d = 1.0, near = 1.0;
  for (int i = 0; i < 44; i++){
    d = gemMap(p, t, s);
    near = min(near, d);
    if (d < 0.002 || p.z < -1.4) break;
    p.z -= d*0.75;
  }
  float cover = smoothstep(0.02, 0.0, near);
  if (cover <= 0.0) return vec4(0.0);
  vec2 e = vec2(0.01, 0.0);
  vec3 n = normalize(vec3(gemMap(p + e.xyy, t, s), gemMap(p + e.yxy, t, s), gemMap(p + e.yyx, t, s)) - d);
  return vec4(orbColor(n, t), cover);
}
// One shooting star: a short streak that crosses the sky every few seconds
float shoot(vec2 p, float asp, float t, float seed){
  float T = t*0.22 + seed*0.37, k = floor(T), f = fract(T)/0.3;
  if (f > 1.0) return 0.0;
  vec2 dir = normalize(vec2(-0.85, -0.4));
  vec2 start = vec2((hash(vec2(k, seed))*1.4 - 0.2)*asp, 0.2 + hash(vec2(seed, k))*0.35);
  vec2 dlt = p - (start + dir*f*1.3);
  float along = dot(dlt, -dir), perp = abs(dot(dlt, vec2(-dir.y, dir.x)));
  return step(0.0, along) * smoothstep(0.3, 0.0, along) * smoothstep(0.0035, 0.0, perp) * sin(3.1416*f);
}
float doorDist(vec2 q, float r){ return sdBox(q, vec2(r*0.6, r*1.2), r*0.04); }
vec3 doorColor(vec2 q, float r, float t){
  vec3 oc = orbColor(normalize(vec3(q*0.35/r, 1.0)), t);
  return oc*1.5 + uB*0.15;
}
// Shape at q: the 3D form, cross-fading into the flat doorway
vec4 shapeAt(vec2 q, float r, float door, float t, float s){
  vec4 g = door < 1.0 ? gem(q, r, t, s) : vec4(0.0);
  g.a *= 1.0 - door;
  float dd = doorDist(q, r);
  float da = smoothstep(0.0, -0.003, dd) * door;
  return vec4(mix(g.rgb, doorColor(q, r, t), da), max(g.a, da));
}
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5*uRes) / uRes.y;
  float asp = uRes.x / uRes.y, t = uTime, s = uScroll;

  // Scene colors for each part of the page
  vec3 top = acts(s, vec3(0.0, 0.0, 0.02), vec3(0.06, 0.09, 0.34), vec3(0.14, 0.07, 0.33), vec3(0.13, 0.33, 0.70), vec3(0.0, 0.0, 0.015));
  vec3 low = acts(s, vec3(0.01, 0.02, 0.07), vec3(0.80, 0.46, 0.64), vec3(0.95, 0.45, 0.30), vec3(0.98, 0.80, 0.64), vec3(0.015, 0.01, 0.05));
  vec3 gnd = acts(s, vec3(0.0, 0.0, 0.015), vec3(0.07, 0.09, 0.30), vec3(0.18, 0.08, 0.27), vec3(0.10, 0.20, 0.42), vec3(0.02, 0.02, 0.08));
  float cloud = 0.0;
  float night = 1.0 - smoothstep(0.03, 0.2, s) + smoothstep(0.86, 1.0, s);
  float h = -0.2;                                // horizon height

  // One shape, four acts: big beside the headline, floating over the horizon, small sun, resting at the end
  float a  = smoothstep(0.03, 0.24, s);
  float a2 = smoothstep(0.58, 0.74, s);
  float b  = smoothstep(0.84, 1.0, s);
  float door = 0.0;   // the shape stays a twisting ring/crystal the whole way down
  float rDoor = 0.24;
  vec2 c = asp < 1.0 ? vec2(asp*0.18, 0.2) : vec2(asp*0.25, -0.02);
  c = mix(c, vec2(0.0, h + rDoor*1.15), a);
  c = mix(c, vec2(asp*0.24, 0.17), a2);
  c = mix(c, vec2(0.0, -0.52), b);
  float r = mix(mix(mix(min(0.37, asp*0.42), rDoor, a), 0.11, a2), 0.26, b);
  c += uMouse*0.012*(1.0 - door);
  c.y += 0.008*sin(t*0.8)*(1.0 - door);

  vec2 q = p - c;
  float d = mix(length(q) - r*0.72, doorDist(q, r), door);   // for the glow
  float fy = h - p.y;
  vec3 glowCol = mix(uB, low + 0.25, a*(1.0 - b)*0.6);
  vec3 col;

  if (fy < 0.0){
    // Sky
    col = mix(low, top, smoothstep(0.0, 0.6, -fy));
    // Afternoon clouds in the About act; they thin out as the sky turns to space
    float day = smoothstep(0.60, 0.76, s) * (1.0 - smoothstep(0.84, 0.97, s));
    if (day > 0.0){
      vec2 cq = vec2(p.x*1.1 + t*0.012, -fy*3.2 + 2.0);
      float n = fbm(cq), n2 = fbm(cq + vec2(0.06, 0.1));
      float dens = smoothstep(0.42, 0.72, n) * smoothstep(0.0, 0.08, -fy);
      vec3 cc = mix(vec3(0.60, 0.64, 0.80), vec3(1.0, 0.95, 0.88), smoothstep(-0.04, 0.08, n - n2 + (n - 0.55)*0.3));
      col = mix(col, cc, dens * day * 0.92);
    }
  } else {
    // Ground: a wet mirror
    float rip = noise(vec2(p.x*6.0/(fy + 0.05), 40.0/(fy + 0.05) + t*0.4));
    // Water picks up the sky colour at the horizon and deepens toward you,
    // so sky and water melt together in haze instead of meeting at a hard line.
    float far = exp(-fy*16.0);
    vec3 g = mix(gnd, low, far);
    // Mirror image of the shape
    vec2 rq = vec2(p.x + (rip - 0.5)*0.02, 2.0*h - p.y) - c;
    float refl = (1.0 - cloud) * (1.0 - smoothstep(0.0, 0.5, fy)) * 0.6;
    float rd = mix(length(rq) - r*0.72, doorDist(rq, r), door);
    g += glowCol * exp(-max(rd, 0.0)*7.0) * 0.35 * refl;
    if (refl > 0.01){ vec4 m = shapeAt(rq, r, door, t, s); g = mix(g, m.rgb, m.a*refl); }
    g += (rip - 0.5) * 0.05 * smoothstep(0.0, 0.12, fy);              // ripples fade with distance
    g += low * pow(rip, 6.0) * 0.5 * far * smoothstep(0.0, 0.03, fy);  // glints of light on far water
    // At the Contact end the floor fades out, leaving open sky
    col = mix(g, mix(low, top, smoothstep(0.0, 0.6, fy)), b);
  }

  // Haze glowing along the horizon
  col += low * 0.18 * exp(-abs(fy)*22.0) * (1.0 - b);

  // Stars (sky only, until the Contact end where everything becomes space)
  float open = fy < 0.0 ? 1.0 : b;
  vec2 cell = floor(gl_FragCoord.xy / 2.0);
  float tw = 0.5 + 0.5*sin(t*1.5 + hash(cell + 7.0)*40.0);
  col += step(0.9985 - 0.002*b, hash(cell)) * max(night, b) * tw * 0.9 * open;
  // Space: soft nebula and shooting stars
  float neb = noise(p*2.2 + vec2(t*0.01, 3.0)) * noise(p*5.0 - vec2(1.0, t*0.015));
  col += (mix(uB, uA, noise(p*1.5 + 9.0)) * neb * 0.28) * b;
  col += vec3(0.85, 0.92, 1.0) * (shoot(p, asp, t, 1.0) + shoot(p, asp, t + 1.7, 2.0) + shoot(p, asp, t + 3.1, 3.0)) * b;

  // Glow + the shape itself
  float o = max(d, 0.0);
  col += glowCol * exp(-o*6.0) * 0.38;
  vec4 sh = shapeAt(q, r, door, t, s);
  col = mix(col, sh.rgb, sh.a);

  col += (hash(gl_FragCoord.xy + t) - 0.5) * 0.012;       // grain hides banding
  gl_FragColor = vec4(col, 1.0);
}`;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }"));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.error(e); document.body.classList.add("no-webgl"); return; }
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = n => gl.getUniformLocation(prog, n);
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const cfg = Object.assign({ colorA: "#ff4fd8", colorB: "#2f7dff", speed: 1 }, (window.SITE || {}).orb);
  gl.uniform3fv(U("uA"), rgb(cfg.colorA));
  gl.uniform3fv(U("uB"), rgb(cfg.colorB));

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U("uRes"), canvas.width, canvas.height);
  };
  addEventListener("resize", resize); resize();

  let mx = 0, my = 0, tx = 0, ty = 0;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; });

  const uTime = U("uTime"), uScroll = U("uScroll"), uMouse = U("uMouse");
  const px = new Uint8Array(4); let tick = 0;
  const frame = ms => {
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    gl.uniform1f(uTime, still ? 4 : ms / 1000 * cfg.speed);
    gl.uniform1f(uScroll, Math.min(scrollY / Math.max(document.documentElement.scrollHeight - innerHeight, 1), 1));
    gl.uniform2f(uMouse, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // Every so often, look at the sky behind the nav bar and tell the page if it is bright
    if (++tick % 12 === 0) {
      let lum = 0;
      for (const fx of [0.2, 0.5, 0.8]) {
        gl.readPixels(Math.floor(canvas.width * fx), canvas.height - Math.floor(canvas.height * 30 / innerHeight) - 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        lum += (px[0] * .299 + px[1] * .587 + px[2] * .114) / 255 / 3;
      }
      if (lum > 0.2) document.body.classList.add("nav-light");
      else if (lum < 0.175) document.body.classList.remove("nav-light");
    }
    if (!document.hidden) requestAnimationFrame(frame);
  };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) requestAnimationFrame(frame); });
  requestAnimationFrame(frame);
})();
