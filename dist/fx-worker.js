"use strict";
(() => {
  // src/core/fx-renderer.ts
  function hexToRgb01(hex) {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return [0.22, 0.85, 0.66];
    return [r / 255, g / 255, b / 255];
  }
  var AURORA_VERT = `#version 300 es
precision mediump float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;
  var AURORA_FRAG = `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 outColor;
uniform float uTime;
uniform vec2 uRes;
uniform vec3 uAccent;
uniform vec3 uSecondary;
uniform float uDensity;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.05 + vec2(3.1, 1.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Flowing multi-filament silk boreal curtains (bottom edge sharp, rising upward softly)
  float f1 = fbm(vec2(p.x * 1.15 - uTime * 0.08, uTime * 0.04));
  float base1 = 0.42 + sin(p.x * 1.8 + uTime * 0.25) * 0.10 + (f1 - 0.5) * 0.24;
  float above1 = uv.y - base1;
  float curtain1 = smoothstep(-0.04, 0.05, above1) * exp(-max(0.0, above1) * 3.1);
  float filaments1 = 0.45 + 0.55 * pow(noise(vec2(p.x * 16.0 + uTime * 0.18, f1 * 2.5 - uTime * 0.06)), 1.6);

  float f2 = fbm(vec2(p.x * 1.4 + uTime * 0.06 + 5.2, uTime * 0.03));
  float base2 = 0.56 + cos(p.x * 1.45 - uTime * 0.20) * 0.09 + (f2 - 0.5) * 0.20;
  float above2 = uv.y - base2;
  float curtain2 = smoothstep(-0.04, 0.06, above2) * exp(-max(0.0, above2) * 3.5);
  float filaments2 = 0.45 + 0.55 * pow(noise(vec2(p.x * 14.0 - uTime * 0.15, f2 * 3.0)), 1.5);

  // Harmonized Chameleon + Nordic emerald/indigo/rose aurora palette
  vec3 c1 = mix(vec3(0.09, 0.92, 0.68), uAccent, 0.65);
  vec3 c2 = mix(vec3(0.46, 0.36, 0.98), uSecondary, 0.55);
  vec3 c3 = mix(vec3(0.95, 0.38, 0.72), uAccent, 0.30);

  vec3 col = c1 * curtain1 * filaments1 * 0.92
           + c2 * curtain2 * filaments2 * 0.74
           + c3 * curtain1 * smoothstep(0.10, 0.34, above1) * 0.36;

  // Delicate upper-sky twinkling starlight
  vec2 starGrid = vec2(84.0, 48.0);
  vec2 sg = floor(uv * starGrid);
  vec2 sf = fract(uv * starGrid) - 0.5;
  float seed = hash(sg);
  float starMask = step(0.986, seed) * smoothstep(0.25, 0.78, uv.y);
  vec2 jitter = (vec2(hash(sg + 1.7), hash(sg + 4.3)) - 0.5) * 0.55;
  float dotStar = smoothstep(0.16, 0.0, length(sf - jitter)) * starMask * (0.45 + 0.55 * sin(uTime * 2.1 + seed * 12.56));
  col += vec3(0.92, 0.97, 1.0) * dotStar * 0.80;

  float alpha = clamp((curtain1 * filaments1 * 0.58 + curtain2 * filaments2 * 0.44 + dotStar * 0.55) * min(1.3, 0.72 + uDensity * 0.32), 0.0, 0.78);
  outColor = vec4(col * alpha, alpha);
}
`;
  var RAIN_GLASS_FRAG = `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 outColor;
uniform float uTime;
uniform vec2 uRes;
uniform vec3 uAccent;
uniform float uDensity;
uniform sampler2D uBackdrop;
uniform float uHasBackdrop;

float h11(float n) { return fract(sin(n) * 43758.5453123); }
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

vec3 dropLayer(vec2 uv, float t, float cols, float speed) {
  vec2 st = uv * vec2(cols, cols * (uRes.y / max(1.0, uRes.x)) * 0.32);
  vec2 id = floor(st);
  vec2 gv = fract(st) - 0.5;
  float seed = h21(id);
  float ySpeed = speed * (0.7 + seed * 0.75);
  float dropY = fract(-t * ySpeed + seed * 6.283) - 0.5;
  // Subtle lateral wobble
  float wobble = sin(gv.y * 12.0 + seed * 20.0 + t * 2.0) * 0.06;
  float x = wobble + (h11(seed * 91.7) - 0.5) * 0.46;
  vec2 d = gv - vec2(x, dropY);
  d.y *= 1.35;
  float dist = length(d);
  float edgeFade = smoothstep(0.5, 0.34, abs(gv.y)) * smoothstep(0.5, 0.38, abs(gv.x));
  float mainDrop = smoothstep(0.24, 0.06, dist) * edgeFade;
  // Vertical wiped condensation trail behind drop
  float trailMask = smoothstep(0.08, 0.01, abs(gv.x - x)) * smoothstep(dropY, dropY + 0.38, gv.y) * smoothstep(0.5, dropY + 0.32, gv.y) * edgeFade;
  vec2 normal = mainDrop * (d / max(0.001, dist)) * 0.42;
  return vec3(normal, max(mainDrop, trailMask * 0.34));
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float t = uTime;
  vec3 l1 = dropLayer(uv, t, 8.0 + uDensity * 3.0, 0.14);
  vec3 l2 = dropLayer(uv + vec2(0.37, 0.19), t * 0.82, 13.0 + uDensity * 4.0, 0.09);

  // Jittered static mist beads (organic non-grid distribution)
  vec2 mistGrid = uv * vec2(34.0, 22.0);
  vec2 mid = floor(mistGrid);
  vec2 mgv = fract(mistGrid) - 0.5;
  float ms = h21(mid);
  vec2 mOff = (vec2(h21(mid + 3.1), h21(mid + 7.7)) - 0.5) * 0.48;
  float mRad = 0.09 + h11(ms * 37.2) * 0.10;
  float mDrop = smoothstep(mRad, mRad * 0.25, length(mgv - mOff)) * step(0.55, ms) * (1.0 - clamp(l1.z + l2.z, 0.0, 1.0));
  vec2 offset = (l1.xy + l2.xy * 0.7) * 0.065 + ((mgv - mOff) * mDrop * 0.02);
  float dropAlpha = clamp(max(max(l1.z, l2.z * 0.85), mDrop * 0.46), 0.0, 1.0);

  if (uHasBackdrop > 0.5) {
    vec2 refrUv = clamp(uv + offset, vec2(0.002), vec2(0.998));
    vec3 refrCol = texture(uBackdrop, refrUv).rgb;
    // Subtle specular highlight rim on each lens drop
    float rim = smoothstep(0.18, 0.52, length(offset * 18.0)) * 0.35;
    vec3 col = refrCol * (0.94 + rim * 0.25) + mix(vec3(0.85, 0.94, 1.0), uAccent, 0.25) * rim * 0.45;
    float a = dropAlpha * 0.82;
    outColor = vec4(col * a, a);
  } else {
    float rim = smoothstep(0.05, 0.38, length(offset * 16.0));
    vec3 col = mix(vec3(0.75, 0.88, 1.0), uAccent, 0.18) * (0.55 + rim * 0.45);
    float a = dropAlpha * 0.48;
    outColor = vec4(col * a, a);
  }
}
`;
  var FxRenderer = class {
    canvas;
    ctx2d = null;
    gl = null;
    glPrograms = { aurora: null, "rain-glass": null };
    glVao = null;
    glTex = null;
    hasBackdropTex = false;
    glUniformCache = { aurora: null, "rain-glass": null };
    width = 1;
    height = 1;
    dpr = 1;
    config = {
      mode: "off",
      density: 1,
      speed: 1,
      fpsCap: 60,
      accentHex: "#38d9a9"
    };
    particles = [];
    bursts = [];
    time = 0;
    frameSamples = [];
    backend = "2d";
    initializedGl = false;
    constructor(canvas, initialWidth, initialHeight, dpr = 1) {
      this.canvas = canvas;
      this.dpr = Math.max(1, Math.min(2, dpr));
      this.resize(initialWidth, initialHeight, this.dpr);
    }
    getBackend() {
      return this.backend;
    }
    getAvgFrameMs() {
      if (!this.frameSamples.length) return 0;
      const sum = this.frameSamples.reduce((a, b) => a + b, 0);
      return sum / this.frameSamples.length;
    }
    getBufferBytes() {
      return this.canvas.width * this.canvas.height * 4;
    }
    getParticleCount() {
      return this.particles.length + this.bursts.length;
    }
    resize(width, height, dpr = 1) {
      this.dpr = Math.max(1, Math.min(2, dpr));
      this.width = Math.max(1, Math.round(width));
      this.height = Math.max(1, Math.round(height));
      this.canvas.width = Math.max(1, Math.round(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.round(this.height * this.dpr));
      if (this.gl) {
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      }
      this.seedParticles();
    }
    setConfig(cfg) {
      const modeChanged = cfg.mode !== void 0 && cfg.mode !== this.config.mode;
      const densityChanged = cfg.density !== void 0 && cfg.density !== this.config.density;
      const colorChanged = cfg.accentHex !== void 0 && cfg.accentHex !== this.config.accentHex || cfg.secondaryHex !== void 0 && cfg.secondaryHex !== this.config.secondaryHex;
      this.config = { ...this.config, ...cfg };
      if (modeChanged) {
        this.initContextForMode(this.config.mode);
        this.seedParticles();
      } else if (densityChanged || colorChanged) {
        this.seedParticles();
      }
    }
    initContextForMode(mode) {
      const wantsGl = mode === "aurora" || mode === "rain-glass";
      if (wantsGl && !this.ctx2d) {
        if (this.ensureWebGL2()) {
          this.backend = "webgl2";
          return;
        }
      }
      if (!wantsGl && !this.gl) {
        if (!this.ctx2d) {
          this.ctx2d = this.canvas.getContext("2d");
        }
        this.backend = "2d";
        return;
      }
      if (this.gl) this.backend = "webgl2";
      else {
        if (!this.ctx2d) {
          this.ctx2d = this.canvas.getContext("2d");
        }
        this.backend = "2d";
      }
    }
    setBackdrop(bitmap) {
      if (!bitmap) {
        this.hasBackdropTex = false;
        return;
      }
      if (!this.gl) {
        try {
          bitmap.close();
        } catch {
        }
        return;
      }
      const gl = this.gl;
      if (!this.glTex) {
        this.glTex = gl.createTexture();
      }
      gl.bindTexture(gl.TEXTURE_2D, this.glTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
      this.hasBackdropTex = true;
      try {
        bitmap.close();
      } catch {
      }
    }
    ensureWebGL2() {
      if (this.initializedGl) return Boolean(this.gl && (this.glPrograms.aurora || this.glPrograms["rain-glass"]));
      this.initializedGl = true;
      try {
        const gl = this.canvas.getContext("webgl2", {
          alpha: true,
          premultipliedAlpha: true,
          antialias: false,
          powerPreference: "low-power"
        });
        if (!gl) return false;
        const compile = (type, src) => {
          const s = gl.createShader(type);
          if (!s) return null;
          gl.shaderSource(s, src);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            gl.deleteShader(s);
            return null;
          }
          return s;
        };
        const vs = compile(gl.VERTEX_SHADER, AURORA_VERT);
        if (!vs) return false;
        const linkProg = (fragSrc) => {
          const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
          if (!fs) return null;
          const prog = gl.createProgram();
          if (!prog) return null;
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
          return prog;
        };
        const auroraProg = linkProg(AURORA_FRAG);
        const rainProg = linkProg(RAIN_GLASS_FRAG);
        if (!auroraProg && !rainProg) return false;
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const anyProg = auroraProg || rainProg;
        const loc = gl.getAttribLocation(anyProg, "aPos");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        this.gl = gl;
        this.glVao = vao;
        this.glPrograms = { aurora: auroraProg, "rain-glass": rainProg };
        const getUniforms = (prog) => prog ? {
          uTime: gl.getUniformLocation(prog, "uTime"),
          uRes: gl.getUniformLocation(prog, "uRes"),
          uAccent: gl.getUniformLocation(prog, "uAccent"),
          uSecondary: gl.getUniformLocation(prog, "uSecondary"),
          uDensity: gl.getUniformLocation(prog, "uDensity"),
          uBackdrop: gl.getUniformLocation(prog, "uBackdrop"),
          uHasBackdrop: gl.getUniformLocation(prog, "uHasBackdrop")
        } : null;
        this.glUniformCache = { aurora: getUniforms(auroraProg), "rain-glass": getUniforms(rainProg) };
        gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        return true;
      } catch {
        return false;
      }
    }
    triggerBurst(kind) {
      const palette = kind === "hearts" ? ["#ff5d8f", "#ff85a1", "#fbb1bd", "#f43f5e"] : kind === "confetti" ? ["#38d9a9", "#fbbf24", "#60a5fa", "#f472b6", "#a78bfa"] : kind === "sakura" ? ["#ffd6e7", "#ffb3d1", "#ff8cb8", "#fff0f6"] : ["#fef08a", "#38d9a9", "#93c5fd", "#ffffff"];
      const cx = this.width * (0.35 + Math.random() * 0.35);
      const cy = this.height * 0.72;
      const count = 28;
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const spd = 120 + Math.random() * 240;
        this.bursts.push({
          x: cx + (Math.random() - 0.5) * 60,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          size: 5 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 6,
          life: 0,
          maxLife: 1.2 + Math.random() * 0.9,
          color: palette[i % palette.length],
          shape: kind === "hearts" ? "heart" : kind === "confetti" ? "rect" : kind === "sakura" ? "petal" : "circle"
        });
      }
    }
    seedParticles() {
      const { mode, density } = this.config;
      this.particles = [];
      if (mode === "off" || (mode === "aurora" || mode === "rain-glass") && this.gl) return;
      const areaFactor = Math.max(0.35, Math.min(1.6, this.width * this.height / (900 * 650)));
      const scale = Math.max(0.25, density) * areaFactor;
      let count = 0;
      if (mode === "snow") count = Math.round(58 * scale);
      else if (mode === "rain") count = Math.round(78 * scale);
      else if (mode === "sakura") count = Math.round(34 * scale);
      else if (mode === "autumn") count = Math.round(28 * scale);
      else if (mode === "fireflies") count = Math.round(26 * scale);
      else if (mode === "bokeh") count = Math.round(14 * scale);
      else if (mode === "rain-glass") count = Math.round(36 * scale);
      else if (mode === "aurora") count = 3;
      count = Math.max(mode === "aurora" ? 3 : 8, Math.min(180, count));
      const secHex = this.config.secondaryHex || "#6366f1";
      const sakuraColors = ["#fff2f7", "#ffd6e7", "#ffb3d1", "#ff8cb8", this.config.accentHex];
      const autumnColors = ["#fb923c", "#dc2626", "#eab308", "#c2410c", this.config.accentHex];
      const bokehColors = [this.config.accentHex, secHex, "#f472b6", "#fbbf24"];
      for (let i = 0; i < count; i++) {
        if (mode === "snow") {
          const depth = Math.random();
          const size = depth < 0.55 ? 1.1 + Math.random() * 1.4 : depth < 0.9 ? 2.4 + Math.random() * 2.1 : 5.2 + Math.random() * 3.8;
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * (10 + depth * 22),
            vy: 18 + depth * 56,
            size,
            rot: 0,
            vrot: 0,
            phase: Math.random() * Math.PI * 2,
            alpha: depth < 0.55 ? 0.25 + Math.random() * 0.28 : depth < 0.9 ? 0.52 + Math.random() * 0.36 : 0.24 + Math.random() * 0.18,
            color: i % 5 === 0 ? this.config.accentHex : "#f4f9ff",
            trail: depth
          });
        } else if (mode === "rain") {
          const depth = Math.random();
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: -38 - depth * 45,
            vy: 300 + depth * 420,
            size: 16 + depth * 32,
            rot: 0,
            vrot: 0,
            phase: Math.random() * 6,
            alpha: 0.12 + depth * 0.34,
            color: i % 4 === 0 ? this.config.accentHex : "#bae6fd",
            trail: 0.65 + depth * 1.1
          });
        } else if (mode === "sakura") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: 14 + Math.random() * 26,
            vy: 24 + Math.random() * 32,
            size: 5.5 + Math.random() * 7,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 2.1,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.65 + Math.random() * 0.3,
            color: sakuraColors[i % (i % 6 === 0 ? 5 : 4)]
          });
        } else if (mode === "autumn") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: 14 + Math.random() * 26,
            vy: 30 + Math.random() * 40,
            size: 7 + Math.random() * 6,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 2.8,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.72 + Math.random() * 0.26,
            color: autumnColors[i % autumnColors.length]
          });
        } else if (mode === "fireflies") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 24,
            vy: (Math.random() - 0.5) * 20,
            size: 2.2 + Math.random() * 2.6,
            rot: 0,
            vrot: 0,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.35 + Math.random() * 0.6,
            color: i % 3 === 0 ? this.config.accentHex : "#fde68a"
          });
        } else if (mode === "bokeh") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 10,
            vy: -4 - Math.random() * 8,
            size: 46 + Math.random() * 78,
            rot: 0,
            vrot: 0,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.08 + Math.random() * 0.12,
            color: bokehColors[i % bokehColors.length]
          });
        } else if (mode === "rain-glass") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 2,
            vy: 14 + Math.random() * 58,
            size: 2.2 + Math.random() * 3.8,
            rot: 0,
            vrot: 0,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.35 + Math.random() * 0.45,
            color: "#dbeafe",
            trail: 28 + Math.random() * 68
          });
        } else if (mode === "aurora") {
          this.particles.push({
            x: 0,
            y: this.height * (0.22 + i * 0.18),
            vx: 0,
            vy: 0,
            size: 160,
            rot: 0,
            vrot: 0,
            phase: i * 1.9,
            alpha: 0.24,
            color: i === 0 ? this.config.accentHex : i === 1 ? "#6366f1" : "#f472b6"
          });
        }
      }
    }
    step(dtSec) {
      const t0 = performance.now();
      const dt = Math.max(4e-3, Math.min(0.05, dtSec)) * Math.max(0.2, this.config.speed);
      this.time += dt;
      const glMode = this.config.mode === "aurora" || this.config.mode === "rain-glass" ? this.config.mode : null;
      const glProg = glMode ? this.glPrograms[glMode] : null;
      const glUni = glMode ? this.glUniformCache[glMode] : null;
      if (glMode && this.gl && glProg && this.glVao && glUni) {
        const gl = this.gl;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(glProg);
        gl.bindVertexArray(this.glVao);
        const [ar, ag, ab] = hexToRgb01(this.config.accentHex);
        const [sr, sg, sb] = hexToRgb01(this.config.secondaryHex || "#6366f1");
        gl.uniform1f(glUni.uTime, this.time);
        gl.uniform2f(glUni.uRes, this.canvas.width, this.canvas.height);
        gl.uniform3f(glUni.uAccent, ar, ag, ab);
        if (glUni.uSecondary) gl.uniform3f(glUni.uSecondary, sr, sg, sb);
        gl.uniform1f(glUni.uDensity, this.config.density);
        if (glMode === "rain-glass") {
          gl.uniform1f(glUni.uHasBackdrop, this.hasBackdropTex && this.glTex ? 1 : 0);
          if (this.hasBackdropTex && this.glTex) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, this.glTex);
            gl.uniform1i(glUni.uBackdrop, 0);
          }
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (this.ctx2d) {
        this.render2D(this.ctx2d, dt);
      }
      const elapsed = performance.now() - t0;
      this.frameSamples.push(elapsed);
      if (this.frameSamples.length > 40) this.frameSamples.shift();
    }
    render2D(ctx, dt) {
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);
      const mode = this.config.mode;
      if (mode === "aurora") {
        for (const p of this.particles) {
          const yBase = p.y + Math.sin(this.time * 0.4 + p.phase) * 34;
          const grad = ctx.createLinearGradient(0, yBase - 80, 0, yBase + 90);
          grad.addColorStop(0, "rgba(0,0,0,0)");
          grad.addColorStop(0.5, p.color);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.save();
          ctx.globalAlpha = 0.24;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, yBase + 90);
          for (let x = 0; x <= this.width; x += 60) {
            const y = yBase + Math.sin(x * 8e-3 + this.time * 0.55 + p.phase) * 38;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(this.width, yBase + 90);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === "snow") {
        for (const p of this.particles) {
          p.x += (p.vx + Math.sin(this.time * 0.95 + p.phase) * (10 + (p.trail || 0) * 16)) * dt;
          p.y += p.vy * dt;
          if (p.y > this.height + 16) {
            p.y = -12;
            p.x = Math.random() * this.width;
          }
          if (p.x > this.width + 16) p.x = -12;
          if (p.x < -16) p.x = this.width + 12;
          const r = p.size * 2.1;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, "#ffffff");
          g.addColorStop(0.38, p.color);
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === "rain") {
        ctx.save();
        ctx.lineCap = "round";
        for (const p of this.particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > this.height + 40 || p.x < -40) {
            p.y = -30 - Math.random() * 100;
            p.x = Math.random() * (this.width + 140);
          }
          const tx = p.x + p.vx * 0.055;
          const ty = p.y + p.size;
          const grad = ctx.createLinearGradient(p.x, p.y, tx, ty);
          grad.addColorStop(0, "rgba(186,230,253,0)");
          grad.addColorStop(1, p.color);
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.trail || 1.1;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
        ctx.restore();
      } else if (mode === "sakura") {
        for (const p of this.particles) {
          p.x += (p.vx + Math.sin(this.time * 1.3 + p.phase) * 28) * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.y > this.height + 18 || p.x > this.width + 24) {
            p.y = -16;
            p.x = Math.random() * this.width * 0.95 - 24;
          }
          const tilt = 0.38 + 0.62 * Math.abs(Math.cos(this.time * 1.9 + p.phase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, tilt);
          ctx.globalAlpha = p.alpha;
          const s = p.size;
          const pg = ctx.createLinearGradient(0, -s, 0, s);
          pg.addColorStop(0, "#fff5f9");
          pg.addColorStop(0.55, p.color);
          pg.addColorStop(1, "#f472b6");
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.95);
          ctx.bezierCurveTo(-s * 0.95, s * 0.35, -s * 0.98, -s * 0.72, -s * 0.28, -s * 0.92);
          ctx.quadraticCurveTo(-s * 0.08, -s * 0.65, 0, -s * 0.56);
          ctx.quadraticCurveTo(s * 0.08, -s * 0.65, s * 0.28, -s * 0.92);
          ctx.bezierCurveTo(s * 0.98, -s * 0.72, s * 0.95, s * 0.35, 0, s * 0.95);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === "autumn") {
        for (const p of this.particles) {
          p.x += (p.vx + Math.sin(this.time * 1.2 + p.phase) * 32) * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.y > this.height + 20 || p.x > this.width + 24) {
            p.y = -18;
            p.x = Math.random() * this.width;
          }
          const tilt = 0.5 + 0.5 * Math.abs(Math.sin(this.time * 1.8 + p.phase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, tilt);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.55, -s * 0.35);
          ctx.lineTo(s * 0.95, -s * 0.1);
          ctx.lineTo(s * 0.45, s * 0.4);
          ctx.lineTo(0, s * 0.95);
          ctx.lineTo(-s * 0.45, s * 0.4);
          ctx.lineTo(-s * 0.95, -s * 0.1);
          ctx.lineTo(-s * 0.55, -s * 0.35);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === "fireflies") {
        for (const p of this.particles) {
          p.x += (p.vx + Math.cos(this.time * 0.9 + p.phase) * 14) * dt;
          p.y += (p.vy + Math.sin(this.time * 1.1 + p.phase) * 12) * dt;
          if (p.x < 0) p.x = this.width;
          if (p.x > this.width) p.x = 0;
          if (p.y < 0) p.y = this.height;
          if (p.y > this.height) p.y = 0;
          const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * 2.4 + p.phase));
          const r = p.size * 5.2;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          grad.addColorStop(0, p.color);
          grad.addColorStop(0.35, "rgba(253, 230, 138, 0.35)");
          grad.addColorStop(1, "rgba(253, 230, 138, 0)");
          ctx.save();
          ctx.globalAlpha = p.alpha * pulse;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === "bokeh") {
        for (const p of this.particles) {
          p.x += (p.vx + Math.sin(this.time * 0.25 + p.phase) * 6) * dt;
          p.y += p.vy * dt;
          if (p.y < -p.size) {
            p.y = this.height + p.size;
            p.x = Math.random() * this.width;
          }
          if (p.x < -p.size) p.x = this.width + p.size;
          if (p.x > this.width + p.size) p.x = -p.size;
          const grad = ctx.createRadialGradient(p.x, p.y, p.size * 0.1, p.x, p.y, p.size);
          grad.addColorStop(0, p.color);
          grad.addColorStop(0.7, "rgba(255,255,255,0.03)");
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.save();
          ctx.globalAlpha = p.alpha * (0.75 + 0.25 * Math.sin(this.time * 0.7 + p.phase));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (mode === "rain-glass") {
        for (const p of this.particles) {
          const wobble = Math.sin(this.time * 2.3 + p.phase) * 4;
          const stick = Math.sin(this.time * 1.1 + p.phase) > -0.15 ? 1 : 0.18;
          p.y += p.vy * stick * dt;
          p.x += wobble * dt;
          if (p.y > this.height + 20) {
            p.y = -12;
            p.x = Math.random() * this.width;
          }
          const trailLen = p.trail || 40;
          const tg = ctx.createLinearGradient(p.x, p.y - trailLen, p.x, p.y);
          tg.addColorStop(0, "rgba(219, 234, 254, 0)");
          tg.addColorStop(1, "rgba(219, 234, 254, 0.20)");
          ctx.save();
          ctx.strokeStyle = tg;
          ctx.lineWidth = p.size * 0.75;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - trailLen);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          const dg = ctx.createRadialGradient(p.x - p.size * 0.28, p.y - p.size * 0.28, 0.4, p.x, p.y, p.size * 1.35);
          dg.addColorStop(0, "rgba(255,255,255,0.88)");
          dg.addColorStop(0.5, "rgba(186,230,253,0.42)");
          dg.addColorStop(1, "rgba(14,26,44,0.38)");
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = dg;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size, p.size * 1.35, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          this.bursts.splice(i, 1);
          continue;
        }
        b.vy += 320 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vrot * dt;
        const a = 1 - b.life / b.maxLife;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.globalAlpha = Math.max(0, a);
        ctx.fillStyle = b.color;
        const s = b.size;
        if (b.shape === "heart") {
          ctx.beginPath();
          ctx.moveTo(0, s * 0.65);
          ctx.bezierCurveTo(-s, -s * 0.1, -s * 0.85, -s * 0.95, 0, -s * 0.35);
          ctx.bezierCurveTo(s * 0.85, -s * 0.95, s, -s * 0.1, 0, s * 0.65);
          ctx.fill();
        } else if (b.shape === "rect") {
          ctx.fillRect(-s * 0.55, -s * 0.35, s * 1.1, s * 0.7);
        } else if (b.shape === "petal") {
          ctx.beginPath();
          ctx.ellipse(0, 0, s * 0.65, s * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  };

  // src/core/fx-worker.ts
  var renderer = null;
  var rafId = 0;
  var paused = false;
  var lastTs = 0;
  var fpsCap = 60;
  function tick(ts) {
    if (paused || !renderer) {
      rafId = 0;
      return;
    }
    const minInterval = 1e3 / Math.max(15, Math.min(60, fpsCap));
    if (!lastTs || ts - lastTs >= minInterval - 2) {
      const dt = lastTs ? (ts - lastTs) / 1e3 : 1 / 60;
      lastTs = ts;
      renderer.step(dt);
      if (Math.random() < 0.08) {
        self.postMessage({
          type: "stats",
          backend: renderer.getBackend(),
          avgFrameMs: renderer.getAvgFrameMs(),
          bufferBytes: renderer.getBufferBytes(),
          particles: renderer.getParticleCount()
        });
      }
    }
    rafId = requestAnimationFrame(tick);
  }
  function startLoop() {
    if (!rafId && !paused && renderer) {
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }
  self.onmessage = (ev) => {
    const msg = ev.data;
    if (!msg) return;
    if (msg.type === "init") {
      renderer = new FxRenderer(msg.canvas, msg.width, msg.height, msg.dpr);
      fpsCap = msg.config.fpsCap;
      renderer.setConfig(msg.config);
      self.postMessage({
        type: "ready",
        backend: renderer.getBackend(),
        bufferBytes: renderer.getBufferBytes()
      });
      startLoop();
    } else if (msg.type === "config" && renderer) {
      if (msg.config.fpsCap) fpsCap = msg.config.fpsCap;
      renderer.setConfig(msg.config);
    } else if (msg.type === "resize" && renderer) {
      renderer.resize(msg.width, msg.height, msg.dpr);
    } else if (msg.type === "pause") {
      paused = msg.paused;
      if (paused && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!paused) {
        startLoop();
      }
    } else if (msg.type === "burst" && renderer) {
      renderer.triggerBurst(msg.kind);
    } else if (msg.type === "backdrop" && renderer) {
      renderer.setBackdrop(msg.bitmap);
    } else if (msg.type === "dispose") {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      renderer = null;
      self.close();
    }
  };
})();
