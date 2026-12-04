const canvas = document.querySelector("#scene"),
  status = document.querySelector("#status");
const gl = canvas.getContext("webgl", {
  alpha: true,
  antialias: false,
  powerPreference: "high-performance",
});
if (!gl) {
  status.textContent = "WEBGL IS REQUIRED TO VIEW THE PORTRAIT";
  throw new Error("WebGL unavailable");
}
const vertex = `precision highp float;
attribute vec3 pos;attribute vec3 color;attribute float seed;
uniform float time,aspect,mode,burst,mono,scale,center,tilt,ratio,offset;
uniform vec2 pointer; uniform vec3 wake[6]; uniform float glow;
varying vec3 vColor;varying float vAlpha;
void main(){
 float s=seed;vec3 p=pos;
 float phi=s*6.2831853;float theta=acos(1.-2.*fract(s*93.71));
 vec3 orb=vec3(cos(phi)*(1.3+fract(s*33.)*.8),sin(phi)*.72,sin(phi)*.8);orb.xz=mat2(cos(time*.15),-sin(time*.15),sin(time*.15),cos(time*.15))*orb.xz;
 vec3 sphere=vec3(sin(theta)*cos(phi),cos(theta),sin(theta)*sin(phi))*1.55;
 p=mix(p,orb,clamp(mode,0.,1.));p=mix(p,sphere,clamp(mode-1.,0.,1.));
 p+=vec3(sin(time*.65+p.y*2.),cos(time*.7+p.x*2.),sin(time*.5+p.y+p.x))*.014;
 float angle=sin(time*.23)*.065+tilt; p.xz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p.xz;
 p.y+=sin(time*.65)*.035;
 float swirl=burst*(1.+s*.7);p.xz=mat2(cos(swirl),-sin(swirl),sin(swirl),cos(swirl))*p.xz;
 p+=vec3(cos(phi)*(1.8+fract(s*37.)*2.2),cos(theta)*(1.5+fract(s*57.)*1.8),sin(phi)*2.5)*burst;
 vec2 screen=vec2(p.x*scale/aspect+center,p.y*scale+offset);
 float force=0.;vec2 displacement=vec2(0.);
 for(int i=0;i<6;i++){vec2 delta=(screen-wake[i].xy)*vec2(aspect,1.);float f=exp(-dot(delta,delta)*220.)*wake[i].z;force+=f;displacement+=(delta+vec2(-delta.y,delta.x)*.7)*f;}
 screen+=displacement*18./vec2(aspect,1.);p.z+=force*.15;
 float depth=1.+p.z*.085;
 gl_Position=vec4(screen,clamp(-p.z*.1,-.9,.9),1.);
 gl_PointSize=clamp((1.35+fract(s*133.)*.8)*ratio*depth*(1.+glow*2.5),1.,12.);
 float lum=dot(color,vec3(.299,.587,.114));
 vec3 vivid=clamp(mix(vec3(lum),color,1.05)*1.08,0.,1.);
 vec3 c=mix(vivid,mix(vec3(.055,.09,.15),vec3(.49,.827,.988),pow(lum,.65)),mono);
 vColor=c*clamp(1.05+p.z*.18,.85,1.25)+vec3(.302,.639,1.)*force*.35;
 vAlpha=1.;
}`;
const fragment = `precision highp float;varying vec3 vColor;varying float vAlpha;uniform float glow;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float light=.63+.37*sqrt(1.-r);gl_FragColor=glow>.5?vec4(vColor,exp(-r*5.)*.035):vec4(vColor*light+pow(1.-r,12.)*.08,smoothstep(1.,.65,r)*vAlpha);}`;
function shader(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
    throw Error(gl.getShaderInfoLog(s));
  return s;
}
const program = gl.createProgram();
gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
gl.linkProgram(program);
if (!gl.getProgramParameter(program, gl.LINK_STATUS))
  throw Error(gl.getProgramInfoLog(program));
gl.useProgram(program);
const u = {};
for (const n of [
  "time",
  "aspect",
  "mode",
  "burst",
  "mono",
  "scale",
  "center",
  "tilt",
  "ratio",
  "offset",
  "pointer",
  "glow",
])
  u[n] = gl.getUniformLocation(program, n);
u.wake = gl.getUniformLocation(program, "wake[0]");
const trails = Array.from({ length: 6 }, () => [9, 9, 0]),
  wakeData = new Float32Array(18);
let pointerActive = false,
  burstAt = -10,
  clock = 0,
  moved = 0;
let mode = 0,
  current = 0,
  burst = 0,
  mono = 0,
  currentMono = 0,
  tilt = 0,
  targetTilt = 0,
  pointer = [9, 9],
  drag = false,
  lastX = 0,
  count = 0;
function resize() {
  const dpr = Math.min(devicePixelRatio, innerWidth < 700 ? 1.25 : 1.5);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform1f(u.aspect, innerWidth / innerHeight);
  gl.uniform1f(u.ratio, dpr);
  gl.uniform1f(u.scale, innerWidth < 700 ? 0.3 : 0.35);
  gl.uniform1f(u.center, 0);
  gl.uniform1f(u.offset, -0.02);
}
addEventListener("resize", resize);
resize();
canvas.addEventListener("pointermove", (e) => {
  pointerActive = true;
  pointer = [
    (e.clientX / innerWidth) * 2 - 1,
    1 - (e.clientY / innerHeight) * 2,
  ];
  if (drag) {
    moved += Math.abs(e.clientX - lastX);
    targetTilt = Math.max(
      -0.55,
      Math.min(0.55, targetTilt + (e.clientX - lastX) * 0.004),
    );
    lastX = e.clientX;
  }
});
canvas.addEventListener("pointerleave", () => {
  pointerActive = false;
  drag = false;
});
canvas.addEventListener("pointerdown", (e) => {
  drag = true;
  moved = 0;
  lastX = e.clientX;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointerup", () => {
  drag = false;
});
canvas.addEventListener("click", () => {
  if (moved < 8) burstAt = clock;
});
canvas.addEventListener("pointercancel", () => {
  drag = false;
  pointerActive = false;
});
document.querySelectorAll("[data-mode]").forEach((b) =>
  b.addEventListener("click", () => {
    mode = +b.dataset.mode;
    document.querySelectorAll("[data-mode]").forEach((x) => {
      const selected = x === b;
      x.classList.toggle("selected", selected);
      x.setAttribute("aria-pressed", selected);
    });
  }),
);
document.querySelector("#reform").onclick = () => {
  document.querySelector('[data-mode="0"]').click();
  burstAt = clock;
  targetTilt = 0;
};
document.querySelector("#palette").onclick = (e) => {
  mono = 1 - mono;
  const b = e.currentTarget;
  b.querySelector("span").textContent = mono ? "OFF" : "ON";
  b.setAttribute("aria-pressed", !!mono);
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let last = 0,
  slow = 0,
  quality = 1,
  samples = [];
function frame(ms) {
  const elapsed = last ? (ms - last) / 1000 : 1 / 60;
  const dt = Math.min(elapsed, 0.05);
  last = ms;
  if (elapsed < 0.2) {
    samples.push(elapsed);
    if (samples.length > 90) samples.shift();
    if (elapsed > 0.028) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow > 90 && quality > 0.5) {
      quality -= 0.25;
      slow = 0;
    }
  }
  current += (mode - current) * Math.min(1, dt * 3);
  currentMono += (mono - currentMono) * Math.min(1, dt * 4);
  clock = ms / 1000;
  const age = clock - burstAt;
  burst = reduced
    ? 0
    : age >= 0 && age < 6
      ? Math.pow(Math.sin((Math.PI * age) / 6), 2) * 2.4
      : 0;
  for (let i = 5; i >= 0; i--) {
    const source = i
      ? trails[i - 1]
      : [pointer[0], pointer[1], pointerActive ? 1 : 0];
    const k = 1 - Math.exp(-dt * 4);
    for (let j = 0; j < 3; j++) trails[i][j] += (source[j] - trails[i][j]) * k;
    wakeData.set(
      [trails[i][0], trails[i][1], (trails[i][2] * (1 - i * 0.08)) / 3],
      i * 3,
    );
  }
  gl.uniform3fv(u.wake, wakeData);
  tilt += (targetTilt - tilt) * Math.min(1, dt * 5);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1f(u.time, reduced ? 0 : ms / 1000);
  gl.uniform1f(u.mode, current);
  gl.uniform1f(u.burst, reduced ? 0 : burst);
  gl.uniform1f(u.mono, currentMono);
  gl.uniform1f(u.tilt, tilt);
  gl.uniform2fv(u.pointer, pointer);
  gl.depthMask(false);
  gl.disable(gl.DEPTH_TEST);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.uniform1f(u.glow, 1);
  gl.drawArrays(gl.POINTS, 0, Math.floor(count * quality * 0.35));
  gl.depthMask(true);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1f(u.glow, 0);
  gl.drawArrays(gl.POINTS, 0, Math.floor(count * quality));
  window.portraitMetrics = {
    particles: Math.floor(count * quality),
    mode: current,
    fps: Math.round(samples.length / samples.reduce((a, b) => a + b, 0)),
    quality,
  };
  requestAnimationFrame(frame);
}
fetch("portrait.bin")
  .then((r) => {
    if (!r.ok) throw Error("Portrait could not load");
    return r.arrayBuffer();
  })
  .then((buffer) => {
    const raw = new Float32Array(buffer);
    count = Math.min(raw.length / 6, innerWidth < 700 ? 52000 : 78000);
    const data = new Float32Array(count * 7);
    for (let i = 0; i < count; i++) {
      data.set(raw.subarray(i * 6, i * 6 + 6), i * 7);
      data[i * 7 + 6] = (Math.sin(i * 127.1) * 43758.5453) % 1;
      if (data[i * 7 + 6] < 0) data[i * 7 + 6] += 1;
    }
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (const [name, n, offset] of [
      ["pos", 3, 0],
      ["color", 3, 12],
      ["seed", 1, 24],
    ]) {
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 28, offset);
    }
    status.classList.add("ready");
    window.portraitReady = { particles: count };
    requestAnimationFrame(frame);
  })
  .catch((e) => {
    status.textContent = e.message;
    console.error(e);
  });
