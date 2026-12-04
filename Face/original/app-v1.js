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
uniform vec2 pointer;
varying vec3 vColor;varying float vAlpha;
void main(){
 float s=seed;vec3 p=pos;
 float phi=s*6.2831853;float theta=acos(1.-2.*fract(s*93.71));
 vec3 orb=vec3(cos(phi)*(1.3+fract(s*33.)*.8),sin(phi)*.72,sin(phi)*.8);orb.xz=mat2(cos(time*.15),-sin(time*.15),sin(time*.15),cos(time*.15))*orb.xz;
 vec3 sphere=vec3(sin(theta)*cos(phi),cos(theta),sin(theta)*sin(phi))*1.55;
 p=mix(p,orb,clamp(mode,0.,1.));p=mix(p,sphere,clamp(mode-1.,0.,1.));
 p+=vec3(sin(time*.65+s*70.),cos(time*.7+s*43.),sin(time*.5+s*99.))*.012;
 float angle=sin(time*.23)*.065+tilt; p.xz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p.xz;
 p.y+=sin(time*.65)*.035;
 p+=normalize(vec3(sin(s*312.),cos(s*213.),sin(s*791.)))*burst*(.8+fract(s*121.)*2.);
 vec2 screen=vec2(p.x*scale/aspect+center,p.y*scale+offset);
 vec2 delta=vec2((screen.x-pointer.x)*aspect,screen.y-pointer.y);float dist=length(delta);
 float force=exp(-dist*dist*38.);screen+=normalize(delta+vec2(.00001))*force*.12/vec2(aspect,1.);
 p.z+=force*.25;
 float depth=1.+p.z*.085;
 gl_Position=vec4(screen,clamp(-p.z*.1,-.9,.9),1.);
 gl_PointSize=clamp((1.4+fract(s*133.)*1.25)*ratio*depth,1.,6.);
 float lum=dot(color,vec3(.299,.587,.114));
 vec3 c=mix(color,vec3(.62,.76,.65)*(lum*.65+.38),mono);
 vColor=c*(.87+p.z*.3)+vec3(.08,.10,.06)*force;
 vAlpha=1.;
}`;
const fragment = `precision mediump float;varying vec3 vColor;varying float vAlpha;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float light=.63+.37*sqrt(1.-r);gl_FragColor=vec4(vColor*light,smoothstep(1.,.65,r)*vAlpha);}`;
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
])
  u[n] = gl.getUniformLocation(program, n);
let mode = 0,
  current = 0,
  burst = 2.6,
  mono = 0,
  currentMono = 0,
  tilt = 0,
  targetTilt = 0,
  pointer = [9, 9],
  drag = false,
  lastX = 0,
  count = 0;
function resize() {
  const dpr = Math.min(devicePixelRatio, 1.7);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform1f(u.aspect, innerWidth / innerHeight);
  gl.uniform1f(u.ratio, dpr);
  gl.uniform1f(u.scale, innerWidth < 700 ? 0.23 : 0.39);
  gl.uniform1f(u.center, innerWidth < 700 ? 0.1 : 0.32);
  gl.uniform1f(u.offset, innerWidth < 700 ? -0.23 : -0.015);
}
addEventListener("resize", resize);
resize();
canvas.addEventListener("pointermove", (e) => {
  pointer = [
    (e.clientX / innerWidth) * 2 - 1,
    1 - (e.clientY / innerHeight) * 2,
  ];
  if (drag) {
    targetTilt = Math.max(
      -0.55,
      Math.min(0.55, targetTilt + (e.clientX - lastX) * 0.004),
    );
    lastX = e.clientX;
  }
});
canvas.addEventListener("pointerleave", () => {
  pointer = [9, 9];
  drag = false;
});
canvas.addEventListener("pointerdown", (e) => {
  drag = true;
  lastX = e.clientX;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointerup", () => {
  drag = false;
});
canvas.addEventListener("click", () => {
  burst = 1.9;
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
  burst = 2.5;
  targetTilt = 0;
};
document.querySelector("#palette").onclick = (e) => {
  mono = 1 - mono;
  const b = e.currentTarget;
  b.querySelector("span").textContent = mono ? "OFF" : "ON";
  b.setAttribute("aria-pressed", !!mono);
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let last = 0;
function frame(ms) {
  const dt = Math.min((ms - last) / 1000, 0.05);
  last = ms;
  current += (mode - current) * Math.min(1, dt * 3);
  currentMono += (mono - currentMono) * Math.min(1, dt * 4);
  burst *= Math.exp(-dt * 2);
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
  gl.drawArrays(gl.POINTS, 0, count);
  requestAnimationFrame(frame);
}
fetch("portrait.bin")
  .then((r) => {
    if (!r.ok) throw Error("Portrait could not load");
    return r.arrayBuffer();
  })
  .then((buffer) => {
    const raw = new Float32Array(buffer);
    count = raw.length / 6;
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
