(() => {
  "use strict";
  const root = document.querySelector("main"),
    canvas = document.querySelector("canvas"),
    status = document.querySelector(".scene-note");
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    powerPreference: "high-performance",
  });
  const fail = () => {
    root.classList.add("failed");
    status.textContent = "VAIBHAV SHARMA";
  };
  if (!gl) {
    fail();
    return;
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const vs = `precision highp float;
attribute vec3 position; attribute vec3 color; attribute float seed;
uniform float time, aspect, mode, burst, scale, ratio, tilt, reveal, scroll, hover, layer;
uniform vec2 pointer;
varying vec3 shade; varying float opacity;
void main(){
 float a=seed*6.2831853;
 vec3 p=position;
 vec3 orbit=vec3(cos(a)*(1.2+fract(seed*33.)*.7),sin(a*3.)*.6,sin(a)*.8);
 orbit.xz=mat2(cos(time*.15),-sin(time*.15),sin(time*.15),cos(time*.15))*orbit.xz;
 float sy=fract(seed*47.13)*2.-1.;
 vec3 sphere=vec3(cos(a)*sqrt(1.-sy*sy),sy,sin(a)*sqrt(1.-sy*sy))*1.65;
 p=mix(p,orbit,min(mode,1.));
 p=mix(p,sphere,max(0.,mode-1.));
 p.y+=sin(time*.7)*.025;
 float yaw=sin(time*.23)*.07+tilt;
 p.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*p.xz;
 float spread=burst+pow(1.-reveal,3.)*2.2+scroll*scroll*1.1;
 p+=vec3(cos(a)*(1.+seed),sin(a*1.7),sin(a))*spread;
 vec2 point=vec2(p.x*scale/aspect,(p.y-.15)*scale);
 vec2 delta=point-pointer;
 float proximity=exp(-dot(delta,delta)*38.)*hover;
 point+=normalize(delta+vec2(.0001))*proximity*.13;
 point.y+=sin(time+seed*10.)*proximity*.015;
 gl_Position=vec4(point,clamp(-p.z*.1,-.9,.9),1.);
 gl_PointSize=clamp((1.1+fract(seed*133.)*.75)*ratio*(1.+p.z*.1+proximity*.6)*(1.+layer*.95),1.,10.);
 float luminance=dot(color,vec3(.299,.587,.114));
 shade=mix(vec3(.16)+vec3(.70,.75,.67)*luminance,color,.08);
 shade+=vec3(.20,.28,.10)*proximity;
 opacity=(.65+.35*reveal)*(1.-scroll*.55);
}`;
  const fs = `precision highp float; varying vec3 shade; varying float opacity; uniform float layer;
void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;vec3 ink=mix(shade*(.76+.24*sqrt(1.-r)),vec3(.043,.047,.047),layer);gl_FragColor=vec4(ink,smoothstep(1.,.5,r)*opacity);}`;
  function compile(kind, source) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  try {
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const u = {};
    [
      "time",
      "aspect",
      "mode",
      "burst",
      "scale",
      "ratio",
      "tilt",
      "reveal",
      "scroll",
      "hover",
      "pointer",
      "layer",
    ].forEach((n) => (u[n] = gl.getUniformLocation(program, n)));
    let count = 0,
      clock = 0,
      previous = 0,
      raf = 0,
      visible = true,
      paused = false,
      ready = false,
      targetMode = 0,
      mode = 0,
      tilt = 0,
      targetTilt = 0,
      scroll = 0,
      targetScroll = 0,
      hover = 0,
      targetHover = 0,
      mouse = [-3, -3],
      targetMouse = [-3, -3],
      burstAt = -10,
      drag = false,
      lastX = 0,
      moved = 0,
      reveal = 0;
    const schedule = () => {
      if (!raf && ready && visible && !document.hidden)
        raf = requestAnimationFrame(frame);
    };
    function resize() {
      const ratio = Math.min(devicePixelRatio, innerWidth < 600 ? 1.25 : 1.65);
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(u.aspect, canvas.clientWidth / canvas.clientHeight);
      gl.uniform1f(u.ratio, ratio);
      gl.uniform1f(
        u.scale,
        Math.min(0.435, (canvas.clientWidth / canvas.clientHeight) * 0.55),
      );
      schedule();
    }
    function frame(ms) {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(previous ? (ms - previous) / 1000 : 1 / 60, 0.04);
      previous = ms;
      const motion = !reduced.matches && !paused;
      if (motion) clock += dt;
      const ease = 1 - Math.exp(-dt * 6);
      if (motion) {
        mode += (targetMode - mode) * ease;
        tilt += (targetTilt - tilt) * ease;
        scroll += (targetScroll - scroll) * ease;
        hover += (targetHover - hover) * ease;
        mouse = mouse.map((v, i) => v + (targetMouse[i] - v) * ease);
        reveal = Math.min(1, reveal + dt * 0.6);
      } else {
        mode = targetMode;
        tilt = targetTilt;
        scroll = 0;
        hover = 0;
        reveal = 1;
      }
      const age = clock - burstAt,
        burst =
          motion && age >= 0 && age < 3.2
            ? Math.pow(Math.sin((Math.PI * age) / 3.2), 2) * 1.2
            : 0;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      for (const [name, value] of Object.entries({
        time: reduced.matches ? 0 : clock,
        mode,
        burst,
        tilt,
        reveal,
        scroll,
        hover,
      }))
        gl.uniform1f(u[name], value);
      gl.uniform2f(u.pointer, mouse[0], mouse[1]);
      gl.uniform1f(u.layer, 1);
      gl.drawArrays(gl.POINTS, 0, count);
      gl.uniform1f(u.layer, 0);
      gl.drawArrays(gl.POINTS, 0, count);
      if (motion) schedule();
    }
    function updateVisibility(value) {
      visible = value;
      previous = 0;
      if (!visible) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else schedule();
    }
    function choose(next) {
      targetMode = next;
      document
        .querySelectorAll("[data-mode]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            String(Number(b.dataset.mode) === next),
          ),
        );
      schedule();
    }
    function reform() {
      choose(0);
      targetTilt = 0;
      burstAt = clock;
      schedule();
    }
    addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      previous = 0;
      schedule();
    });
    addEventListener("message", (e) => {
      if (
        e.origin !== location.origin ||
        e.source !== parent ||
        e.data?.type !== "portrait-state"
      )
        return;
      if (e.data.restart) {
        reveal = 0;
        clock = 0;
        burstAt = -10;
        targetTilt = 0;
        tilt = 0;
        mode = 0;
        choose(0);
      }
      targetScroll = Math.max(0, Math.min(1, Number(e.data.progress) || 0));
      updateVisibility(Boolean(e.data.visible));
    });
    canvas.addEventListener("pointermove", (e) => {
      targetMouse = [
        (e.offsetX / canvas.clientWidth) * 2 - 1,
        1 - (e.offsetY / canvas.clientHeight) * 2,
      ];
      targetHover = e.pointerType === "mouse" ? 1 : 0;
      if (drag) {
        const dx = e.clientX - lastX;
        targetTilt = Math.max(-0.45, Math.min(0.45, targetTilt + dx * 0.003));
        moved += Math.abs(dx);
        lastX = e.clientX;
      }
      schedule();
    });
    canvas.addEventListener("pointerleave", () => {
      targetHover = 0;
    });
    canvas.addEventListener("pointerdown", (e) => {
      drag = true;
      lastX = e.clientX;
      moved = 0;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointerup", () => {
      drag = false;
      if (moved < 6) reform();
    });
    canvas.addEventListener("pointercancel", () => {
      drag = false;
      targetHover = 0;
    });
    canvas.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        reform();
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        targetTilt = Math.max(
          -0.45,
          Math.min(0.45, targetTilt + (e.key === "ArrowRight" ? 0.1 : -0.1)),
        );
        schedule();
      }
    });
    document
      .querySelectorAll("[data-mode]")
      .forEach((b) =>
        b.addEventListener("click", () => choose(Number(b.dataset.mode))),
      );
    document.querySelector("#reform").addEventListener("click", reform);
    document.querySelector("#pause").addEventListener("click", (e) => {
      paused = !paused;
      e.currentTarget.setAttribute("aria-pressed", String(paused));
      e.currentTarget.setAttribute(
        "aria-label",
        paused ? "Play portrait animation" : "Pause portrait animation",
      );
      e.currentTarget.textContent = paused ? "Play ▷" : "Pause Ⅱ";
      previous = 0;
      schedule();
    });
    reduced.addEventListener("change", () => {
      targetMode = 0;
      choose(0);
      previous = 0;
      schedule();
    });
    resize();
    fetch("portrait.bin")
      .then((r) => {
        if (!r.ok) throw Error("Portrait unavailable");
        return r.arrayBuffer();
      })
      .then((buffer) => {
        const raw = new Float32Array(buffer),
          total = raw.length / 6;
        count = Math.min(total, innerWidth < 600 ? 48000 : 72000);
        const data = new Float32Array(count * 7);
        for (let i = 0; i < count; i++) {
          const source = Math.floor((i * total) / count);
          data.set(raw.subarray(source * 6, source * 6 + 6), i * 7);
          const random = Math.sin(i * 127.1) * 43758.5453;
          data[i * 7 + 6] = random - Math.floor(random);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        for (const [name, n, offset] of [
          ["position", 3, 0],
          ["color", 3, 12],
          ["seed", 1, 24],
        ]) {
          const loc = gl.getAttribLocation(program, name);
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 28, offset);
        }
        ready = true;
        status.textContent = "MOVE TO SCATTER · DRAG TO TURN";
        schedule();
      })
      .catch(fail);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      ready = false;
      cancelAnimationFrame(raf);
      raf = 0;
      fail();
    });
  } catch (error) {
    fail();
    console.error(error);
  }
})();
