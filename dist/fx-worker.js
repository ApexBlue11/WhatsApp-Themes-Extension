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

  // Domain-warped magnetic curtains with crisp bright 557nm lower hem + distinct vertical ray striations
  float warp1 = fbm(vec2(p.x * 0.9 - uTime * 0.06, uTime * 0.03));
  float base1 = 0.38 + sin(p.x * 1.9 + uTime * 0.22 + warp1 * 1.6) * 0.09 + cos(p.x * 1.1 - uTime * 0.14) * 0.06;
  float d1 = uv.y - base1;
  float hem1 = smoothstep(-0.018, 0.024, d1);
  float rim1 = exp(-max(0.0, d1) * 20.0) * hem1;
  float curtain1 = hem1 * exp(-max(0.0, d1) * 2.55);
  float rayCoord1 = p.x * 20.0 + warp1 * 3.8 + uTime * 0.14;
  float rays1 = 0.28 + 0.72 * pow(noise(vec2(rayCoord1, d1 * 1.2 - uTime * 0.05)), 2.1);

  float warp2 = fbm(vec2(p.x * 1.2 + uTime * 0.05 + 6.4, uTime * 0.025));
  float base2 = 0.50 + cos(p.x * 1.55 - uTime * 0.18 + warp2 * 1.4) * 0.08 + (warp2 - 0.5) * 0.14;
  float d2 = uv.y - base2;
  float hem2 = smoothstep(-0.018, 0.028, d2);
  float rim2 = exp(-max(0.0, d2) * 18.0) * hem2;
  float curtain2 = hem2 * exp(-max(0.0, d2) * 2.9);
  float rays2 = 0.25 + 0.75 * pow(noise(vec2(p.x * 17.0 + warp2 * 3.2 - uTime * 0.12, d2 * 1.5)), 2.0);

  // Physical emission spectra: 557nm emerald oxygen lower edge -> Chameleon accent -> violet/magenta upper fringe
  vec3 cEdge = mix(vec3(0.08, 0.96, 0.52), uAccent, 0.52);
  vec3 cMid = mix(vec3(0.14, 0.80, 0.72), uAccent, 0.62);
  vec3 cViolet = mix(vec3(0.52, 0.24, 0.94), uSecondary, 0.55);
  vec3 cPink = vec3(0.88, 0.30, 0.68);

  vec3 spec1 = mix(cEdge, cMid, smoothstep(0.0, 0.12, d1));
  spec1 = mix(spec1, cViolet, smoothstep(0.12, 0.42, d1));
  spec1 = mix(spec1, cPink, smoothstep(0.36, 0.72, d1));

  vec3 spec2 = mix(cMid, cViolet, smoothstep(0.0, 0.28, d2));
  spec2 = mix(spec2, cPink, smoothstep(0.24, 0.62, d2));

  float i1 = (curtain1 * 0.85 + rim1 * 0.75) * rays1;
  float i2 = (curtain2 * 0.68 + rim2 * 0.55) * rays2;
  vec3 col = spec1 * i1 * 1.15 + spec2 * i2 * 0.85;

  // Delicate crisp upper-sky stars (zero square grid artifacts)
  vec2 starGrid = vec2(96.0, 56.0);
  vec2 sg = floor(uv * starGrid);
  vec2 sf = fract(uv * starGrid) - 0.5;
  float seed = hash(sg);
  float starMask = step(0.985, seed) * smoothstep(0.20, 0.72, uv.y);
  vec2 jitter = (vec2(hash(sg + 1.7), hash(sg + 4.3)) - 0.5) * 0.58;
  float dotStar = (1.0 - smoothstep(0.0, 0.11, length(sf - jitter))) * starMask * (0.4 + 0.6 * sin(uTime * 2.2 + seed * 18.8));
  col += vec3(0.94, 0.98, 1.0) * dotStar * 0.95;

  float alpha = clamp((i1 * 0.58 + i2 * 0.42 + dotStar * 0.65) * min(1.3, 0.76 + uDensity * 0.30), 0.0, 0.82);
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

vec3 blurBackdrop(vec2 uv, float r) {
  vec2 texel = r / max(vec2(64.0), uRes);
  vec3 sum = texture(uBackdrop, clamp(uv, 0.002, 0.998)).rgb * 0.24;
  sum += texture(uBackdrop, clamp(uv + vec2(texel.x, 0.0), 0.002, 0.998)).rgb * 0.11;
  sum += texture(uBackdrop, clamp(uv - vec2(texel.x, 0.0), 0.002, 0.998)).rgb * 0.11;
  sum += texture(uBackdrop, clamp(uv + vec2(0.0, texel.y), 0.002, 0.998)).rgb * 0.11;
  sum += texture(uBackdrop, clamp(uv - vec2(0.0, texel.y), 0.002, 0.998)).rgb * 0.11;
  sum += texture(uBackdrop, clamp(uv + texel, 0.002, 0.998)).rgb * 0.08;
  sum += texture(uBackdrop, clamp(uv - texel, 0.002, 0.998)).rgb * 0.08;
  sum += texture(uBackdrop, clamp(uv + vec2(texel.x, -texel.y), 0.002, 0.998)).rgb * 0.08;
  sum += texture(uBackdrop, clamp(uv + vec2(-texel.x, texel.y), 0.002, 0.998)).rgb * 0.08;
  return sum;
}

vec4 dropLayer(vec2 uv, float t, float cols, float speed) {
  float aspect = uRes.y / max(1.0, uRes.x);
  // Keep droplet aspect & hero scale consistent on both wide #main and narrow #side
  float effCols = max(2.8, cols * (uRes.x / 980.0));
  vec2 st = uv * vec2(effCols, effCols * aspect * 0.56);
  vec2 id = floor(st);
  vec2 gv = fract(st) - 0.5;
  float seed = h21(id);
  float isActive = step(0.36, seed);

  // Gravity: uv.y = 0 (top) -> 1 (bottom), so +t makes dropY travel DOWNWARD!
  float ySpeed = speed * (0.55 + seed * 0.72);
  float cycle = fract(t * ySpeed + seed * 6.283);
  float dropY = cycle * 0.68 - 0.34;
  float wobble = sin((cycle * 8.0 + seed * 19.0)) * 0.038;
  float x = clamp((h11(seed * 91.7) - 0.5) * 0.28 + wobble, -0.24, 0.24);

  vec2 d = gv - vec2(x, dropY);
  // Gravity teardrop: heavier fuller bulge at bottom (d.y > 0), slightly tapered top (d.y < 0)
  vec2 ds = vec2(d.x, d.y * (d.y > 0.0 ? 0.80 : 1.12));
  float dist = length(ds);
  float rad = 0.135 + h11(seed * 17.3) * 0.065;
  float mainDrop = (1.0 - smoothstep(rad * 0.78, rad, dist)) * isActive;
  float mainRim = smoothstep(rad * 0.62, rad * 0.90, dist) * (1.0 - smoothstep(rad * 0.90, rad * 1.03, dist)) * isActive;

  // Clear wiped trail + circular trailing micro-beads sitting ABOVE the falling drop (gv.y < dropY)
  float wakeRange = smoothstep(dropY - 0.36, dropY - 0.08, gv.y) * (1.0 - smoothstep(dropY - 0.05, dropY, gv.y));
  float wakeChannel = (1.0 - smoothstep(0.015, rad * 0.52, abs(gv.x - x))) * wakeRange * isActive * (1.0 - mainDrop);
  float beadY = fract((gv.y + 0.5) * 6.8) - 0.5;
  float beadX = (gv.x - x) * 6.8;
  float beadDist = length(vec2(beadX, beadY));
  float beadCell = h21(id + vec2(floor((gv.y + 0.5) * 6.8) * 1.37, 2.13));
  float bead = (1.0 - smoothstep(0.14, 0.34, beadDist)) * step(0.46, beadCell) * wakeRange * isActive * (1.0 - mainDrop);

  // Spherical dome surface normal inside drop (0 at center, steep toward rim)
  vec2 mainNorm = mainDrop * (ds / max(0.001, rad));
  vec2 beadNorm = bead * (vec2(beadX, beadY) / 0.34) * 0.55;
  return vec4(mainNorm + beadNorm, max(mainDrop, bead * 0.85), max(mainRim, wakeChannel * 0.45));
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float t = uTime;
  vec4 l1 = dropLayer(uv, t, 5.2 + uDensity * 1.4, 0.10);
  vec4 l2 = dropLayer(uv + vec2(0.43, 0.27), t * 0.78, 8.0 + uDensity * 2.0, 0.065);

  // Clear round resting condensation droplets scattered organically on the window
  vec2 mistScale = vec2(max(10.0, uRes.x / 52.0), max(10.0, uRes.y / 52.0));
  vec2 mistGrid = uv * mistScale;
  vec2 mid = floor(mistGrid);
  vec2 mgv = fract(mistGrid) - 0.5;
  float ms = h21(mid);
  vec2 mOff = (vec2(h21(mid + 3.1), h21(mid + 7.7)) - 0.5) * 0.46;
  float mRad = 0.12 + h11(ms * 37.2) * 0.09;
  vec2 md = mgv - mOff;
  float mDist = length(md);
  float clearMask = clamp(max(l1.z, l2.z), 0.0, 1.0);
  float mDrop = (1.0 - smoothstep(mRad * 0.72, mRad, mDist)) * step(0.62, ms) * (1.0 - clearMask);
  float mRim = smoothstep(mRad * 0.55, mRad * 0.88, mDist) * (1.0 - smoothstep(mRad * 0.88, mRad * 1.06, mDist)) * step(0.62, ms) * (1.0 - clearMask);

  vec2 rawNormal = l1.xy + l2.xy * 0.75 + (md / max(0.001, mRad)) * mDrop * 0.7;
  float dropMask = clamp(max(clearMask, mDrop), 0.0, 1.0);
  float rimMask = clamp(max(max(l1.w, l2.w * 0.75), mRim * 0.7), 0.0, 1.0);
  float trailClear = clamp(max(l1.w, l2.w) * (1.0 - dropMask), 0.0, 1.0);
  float normMag = length(rawNormal);

  // Real water-lens lighting: round glossy upper-left highlight bead + soft curved lower caustic crescent (zero pie-slice wedges!)
  float topGlint = (1.0 - smoothstep(0.06, 0.34, length(rawNormal - vec2(-0.30, -0.36)))) * dropMask;
  float botCaustic = (1.0 - smoothstep(0.10, 0.72, length(rawNormal - vec2(0.08, 0.54)))) * smoothstep(0.38, 0.92, normMag) * dropMask;
  float outerBorder = smoothstep(0.68, 0.96, normMag) * dropMask;

  if (uHasBackdrop > 0.5) {
    // Steamy window blur outside drops; RAZOR-SHARP inverted refraction inside drops & clear wiped trail!
    vec3 foggyBg = blurBackdrop(uv, 6.5) * 0.92 + mix(vec3(0.09, 0.13, 0.18), uAccent * 0.12, 0.35);
    vec2 refrUv = clamp(uv - rawNormal * 0.095, vec2(0.002), vec2(0.998));
    vec3 sharpDrop = texture(uBackdrop, refrUv).rgb;
    vec3 clearTrail = texture(uBackdrop, uv).rgb;

    vec3 dropCol = sharpDrop * (1.02 - outerBorder * 0.24)
                 + mix(vec3(0.82, 0.94, 1.0), uAccent, 0.14) * botCaustic * 0.42
                 + vec3(1.0) * topGlint * 0.95;

    vec3 outRgb = mix(foggyBg, clearTrail, trailClear * 0.72);
    outRgb = mix(outRgb, dropCol, dropMask);
    float a = clamp(0.38 + dropMask * 0.58 + rimMask * 0.16, 0.0, 0.96);
    outColor = vec4(outRgb * a, a);
  } else {
    // No wallpaper loaded: crystal-clear dark-glass water droplets over blurred chat surface
    vec3 glassRim = mix(vec3(0.76, 0.90, 1.0), uAccent, 0.16);
    vec3 dropCol = vec3(0.02, 0.04, 0.07) * dropMask * 0.35
                 + glassRim * (outerBorder * 0.38 + botCaustic * 0.55 + rimMask * 0.18)
                 + vec3(0.98, 1.0, 1.0) * topGlint * 1.15;
    float a = clamp(dropMask * 0.26 + outerBorder * 0.36 + botCaustic * 0.44 + topGlint * 0.85 + rimMask * 0.10, 0.0, 0.88);
    outColor = vec4(dropCol * a, a);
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
            console.warn("[WA Studio GL] shader compile failed:", gl.getShaderInfoLog(s));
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
      if (mode === "snow") count = Math.round(92 * scale);
      else if (mode === "rain") count = Math.round(78 * scale);
      else if (mode === "sakura") count = Math.round(34 * scale);
      else if (mode === "autumn") count = Math.round(28 * scale);
      else if (mode === "fireflies") count = Math.round(26 * scale);
      else if (mode === "bokeh") count = Math.round(14 * scale);
      else if (mode === "rain-glass") count = Math.round(36 * scale);
      else if (mode === "aurora") count = 3;
      count = Math.max(mode === "aurora" ? 3 : 8, Math.min(220, count));
      const secHex = this.config.secondaryHex || "#6366f1";
      const sakuraColors = ["#fff2f7", "#ffd6e7", "#ffb3d1", "#ff94c2", "#f7b2cc"];
      const autumnColors = ["#c84b31", "#a22a12", "#d47a22", "#b3541e", "#e09f3e"];
      const bokehColors = [this.config.accentHex, secHex, "#f472b6", "#fbbf24", "#93c5fd"];
      for (let i = 0; i < count; i++) {
        if (mode === "snow") {
          const depth = Math.random();
          const variant = depth < 0.55 ? 0 : depth < 0.88 ? 1 : 2;
          const size = variant === 0 ? 1.5 + Math.random() * 1.9 : variant === 1 ? 3.5 + Math.random() * 2.5 : 4.2 + Math.random() * 3;
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * (9 + depth * 18),
            vy: 16 + depth * 46,
            size,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 1.1,
            phase: Math.random() * Math.PI * 2,
            alpha: variant === 0 ? 0.58 + Math.random() * 0.34 : variant === 1 ? 0.72 + Math.random() * 0.24 : 0.2 + Math.random() * 0.16,
            color: variant === 2 ? "#e8f4ff" : i % 6 === 0 ? "#dbeafe" : "#f5faff",
            trail: depth,
            variant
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
            alpha: 0.14 + depth * 0.38,
            color: i % 4 === 0 ? this.config.accentHex : "#cdeeff",
            trail: 0.6 + depth * 1
          });
        } else if (mode === "sakura") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: 5 + Math.random() * 10,
            vy: 9 + Math.random() * 13,
            size: 5.5 + Math.random() * 6.8,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.9,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.72 + Math.random() * 0.24,
            color: sakuraColors[i % (i % 6 === 0 ? 5 : 4)],
            variant: i % 3
          });
        } else if (mode === "autumn") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: 12 + Math.random() * 24,
            vy: 28 + Math.random() * 36,
            size: 7.5 + Math.random() * 7.5,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 2.6,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.8 + Math.random() * 0.2,
            color: autumnColors[i % autumnColors.length]
          });
        } else if (mode === "fireflies") {
          const sx = Math.random() * this.width;
          const sy = Math.random() * this.height;
          const hist = [];
          for (let k = 0; k < 10; k++) hist.push({ x: sx, y: sy });
          this.particles.push({
            x: sx,
            y: sy,
            vx: 0,
            vy: 0,
            size: 1.5 + Math.random() * 1.4,
            rot: 0,
            vrot: 0,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.72 + Math.random() * 0.28,
            color: i % 4 === 0 ? this.config.accentHex : i % 3 === 0 ? "#d8ff5e" : "#f6d85a",
            angle: Math.random() * Math.PI * 2,
            turnSpeed: (Math.random() - 0.5) * 1.5,
            flashPhase: Math.random() * Math.PI * 2,
            flashRate: 0.85 + Math.random() * 1.35,
            history: hist,
            trail: 18 + Math.random() * 26
            // cruise speed px/s
          });
        } else if (mode === "bokeh") {
          this.particles.push({
            x: Math.random() * this.width,
            y: Math.random() * this.height,
            vx: (Math.random() - 0.5) * 9,
            vy: -4 - Math.random() * 9,
            size: 26 + Math.random() * 58,
            rot: 0,
            vrot: 0,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.14 + Math.random() * 0.22,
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
          p.x += (p.vx + Math.sin(this.time * 0.95 + p.phase) * (10 + (p.trail || 0) * 18)) * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.y > this.height + 16) {
            p.y = -12;
            p.x = Math.random() * this.width;
          }
          if (p.x > this.width + 16) p.x = -12;
          if (p.x < -16) p.x = this.width + 12;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          if (p.variant === 0) {
            const r = p.size * 1.9;
            const sg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
            sg.addColorStop(0, "#ffffff");
            sg.addColorStop(0.45, p.color);
            sg.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.variant === 1) {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 0.85;
            ctx.lineCap = "round";
            const s = p.size;
            for (let k = 0; k < 3; k++) {
              const a = k * Math.PI / 3;
              const cx = Math.cos(a) * s;
              const cy = Math.sin(a) * s;
              ctx.beginPath();
              ctx.moveTo(-cx, -cy);
              ctx.lineTo(cx, cy);
              const bx = Math.cos(a + 0.65) * s * 0.34;
              const by = Math.sin(a + 0.65) * s * 0.34;
              ctx.moveTo(cx * 0.62, cy * 0.62);
              ctx.lineTo(cx * 0.62 + bx, cy * 0.62 + by);
              ctx.moveTo(-cx * 0.62, -cy * 0.62);
              ctx.lineTo(-cx * 0.62 - bx, -cy * 0.62 - by);
              ctx.stroke();
            }
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, 0.9, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const r = p.size * 1.6;
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
            g.addColorStop(0, "rgba(255,255,255,0.68)");
            g.addColorStop(0.42, "rgba(232,244,255,0.28)");
            g.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          }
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
          grad.addColorStop(0, "rgba(205,238,255,0)");
          grad.addColorStop(0.82, p.color);
          grad.addColorStop(1, "#f0f9ff");
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.trail || 1;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          ctx.fillStyle = "#f8fdff";
          ctx.globalAlpha = p.alpha * 0.9;
          ctx.beginPath();
          ctx.arc(tx, ty, (p.trail || 1) * 0.58, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (mode === "sakura") {
        for (const p of this.particles) {
          const tumble = this.time * 0.95 + p.phase;
          const slip = Math.sin(tumble) * 16;
          p.x += (p.vx + slip) * dt;
          p.y += p.vy * (0.76 + 0.24 * Math.abs(Math.cos(tumble))) * dt;
          p.rot += p.vrot * dt;
          if (p.y > this.height + 18 || p.x > this.width + 24) {
            p.y = -16;
            p.x = Math.random() * this.width * 0.95 - 24;
          }
          const flip = Math.cos(tumble);
          const isBack = flip < 0;
          const tilt = Math.max(0.14, Math.abs(flip));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, tilt);
          ctx.globalAlpha = p.alpha;
          const s = p.size;
          const pg = ctx.createLinearGradient(0, -s, 0, s);
          if (isBack) {
            pg.addColorStop(0, "#f8e6ee");
            pg.addColorStop(1, "#e8a8c2");
          } else {
            pg.addColorStop(0, "#fff7fb");
            pg.addColorStop(0.55, p.color);
            pg.addColorStop(1, "#eb68a6");
          }
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.95);
          ctx.bezierCurveTo(-s * 0.95, s * 0.35, -s * 0.98, -s * 0.72, -s * 0.28, -s * 0.92);
          ctx.quadraticCurveTo(-s * 0.08, -s * 0.65, 0, -s * 0.56);
          ctx.quadraticCurveTo(s * 0.08, -s * 0.65, s * 0.28, -s * 0.92);
          ctx.bezierCurveTo(s * 0.98, -s * 0.72, s * 0.95, s * 0.35, 0, s * 0.95);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = isBack ? "rgba(220,145,175,0.45)" : "rgba(255,255,255,0.48)";
          ctx.lineWidth = 0.55;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.8);
          ctx.lineTo(0, -s * 0.35);
          ctx.stroke();
          ctx.restore();
        }
      } else if (mode === "autumn") {
        for (const p of this.particles) {
          const tumble = this.time * 1.65 + p.phase;
          const slip = Math.sin(tumble) * 38;
          p.x += (p.vx + slip) * dt;
          p.y += p.vy * (0.74 + 0.26 * Math.abs(Math.cos(tumble))) * dt;
          p.rot += p.vrot * dt;
          if (p.y > this.height + 24 || p.x > this.width + 28) {
            p.y = -20;
            p.x = Math.random() * this.width;
          }
          const flip = Math.cos(tumble);
          const isBack = flip < 0;
          const tilt = Math.max(0.18, Math.abs(flip));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, tilt);
          ctx.globalAlpha = p.alpha * (isBack ? 0.84 : 1);
          const s = p.size;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, s * 0.58);
          ctx.lineTo(-s * 0.35, s * 0.65);
          ctx.lineTo(-s * 0.22, s * 0.28);
          ctx.lineTo(-s * 0.96, s * 0.14);
          ctx.lineTo(-s * 0.68, -s * 0.08);
          ctx.lineTo(-s * 0.82, -s * 0.38);
          ctx.lineTo(-s * 0.4, -s * 0.25);
          ctx.lineTo(-s * 0.3, -s * 0.72);
          ctx.lineTo(-s * 0.12, -s * 0.52);
          ctx.lineTo(0, -s * 1.05);
          ctx.lineTo(s * 0.12, -s * 0.52);
          ctx.lineTo(s * 0.3, -s * 0.72);
          ctx.lineTo(s * 0.4, -s * 0.25);
          ctx.lineTo(s * 0.82, -s * 0.38);
          ctx.lineTo(s * 0.68, -s * 0.08);
          ctx.lineTo(s * 0.96, s * 0.14);
          ctx.lineTo(s * 0.22, s * 0.28);
          ctx.lineTo(s * 0.35, s * 0.65);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = isBack ? "rgba(110,44,17,0.65)" : "rgba(245,194,107,0.58)";
          ctx.lineWidth = Math.max(0.55, s * 0.06);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(0, s * 0.95);
          ctx.lineTo(0, -s * 0.78);
          ctx.moveTo(0, s * 0.15);
          ctx.lineTo(-s * 0.62, -s * 0.24);
          ctx.moveTo(0, s * 0.15);
          ctx.lineTo(s * 0.62, -s * 0.24);
          ctx.moveTo(0, s * 0.28);
          ctx.lineTo(-s * 0.72, s * 0.1);
          ctx.moveTo(0, s * 0.28);
          ctx.lineTo(s * 0.72, s * 0.1);
          ctx.stroke();
          ctx.restore();
        }
      } else if (mode === "fireflies") {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const p of this.particles) {
          const ang = (p.angle ?? 0) + (p.turnSpeed ?? 0) * dt + Math.sin(this.time * 0.8 + p.phase) * 0.03;
          p.angle = ang;
          const speed = (p.trail ?? 22) * (0.75 + 0.35 * Math.sin(this.time * 1.4 + p.phase));
          p.x += Math.cos(ang) * speed * dt;
          p.y += Math.sin(ang) * speed * dt;
          let wrapped = false;
          if (p.x < -16) {
            p.x = this.width + 12;
            wrapped = true;
          } else if (p.x > this.width + 16) {
            p.x = -12;
            wrapped = true;
          }
          if (p.y < -16) {
            p.y = this.height + 12;
            wrapped = true;
          } else if (p.y > this.height + 16) {
            p.y = -12;
            wrapped = true;
          }
          if (p.history) {
            if (wrapped) {
              for (const pt of p.history) {
                pt.x = p.x;
                pt.y = p.y;
              }
            } else {
              p.history.pop();
              p.history.unshift({ x: p.x, y: p.y });
            }
          }
          const fPhase = (p.flashPhase ?? 0) + (p.flashRate ?? 1.1) * dt;
          p.flashPhase = fPhase;
          const intensity = Math.max(0.08, Math.pow(Math.max(0, Math.sin(fPhase)), 3.2)) * p.alpha;
          if (p.history && p.history.length > 2 && intensity > 0.14) {
            ctx.beginPath();
            ctx.moveTo(p.history[0].x, p.history[0].y);
            for (let i = 1; i < p.history.length - 1; i++) {
              const xc = (p.history[i].x + p.history[i + 1].x) * 0.5;
              const yc = (p.history[i].y + p.history[i + 1].y) * 0.5;
              ctx.quadraticCurveTo(p.history[i].x, p.history[i].y, xc, yc);
            }
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = intensity * 0.34;
            ctx.lineWidth = Math.max(0.6, p.size * 0.55);
            ctx.lineCap = "round";
            ctx.stroke();
          }
          const bloomR = p.size * (3.8 + intensity * 2.2);
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, bloomR);
          grad.addColorStop(0, "#f4ffcf");
          grad.addColorStop(0.18, p.color);
          grad.addColorStop(0.45, "rgba(200, 245, 70, 0.22)");
          grad.addColorStop(1, "rgba(120, 180, 0, 0)");
          ctx.globalAlpha = intensity * 0.72;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, bloomR, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = Math.min(1, intensity * 1.35 + 0.12);
          ctx.fillStyle = "#fbffe8";
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.95, p.size * 0.62), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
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
          const normX = (p.x - this.width * 0.5) / Math.max(1, this.width * 0.5);
          const catEye = Math.max(0.76, 1 - Math.abs(normX) * 0.16);
          const pulse = 0.78 + 0.22 * Math.sin(this.time * 0.65 + p.phase);
          const r = p.size;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.scale(catEye, 1);
          ctx.globalAlpha = p.alpha * pulse;
          if (r > 36) {
            ctx.strokeStyle = "rgba(251, 146, 60, 0.34)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(1.2, 0, r * 0.96, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = "rgba(96, 165, 250, 0.34)";
            ctx.beginPath();
            ctx.arc(-1.2, 0, r * 0.96, 0, Math.PI * 2);
            ctx.stroke();
          }
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
          grad.addColorStop(0, p.color);
          grad.addColorStop(0.62, "rgba(255,255,255,0.22)");
          grad.addColorStop(0.84, p.color);
          grad.addColorStop(0.94, "rgba(255,255,255,0.68)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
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
          ctx.save();
          for (let d = 1; d <= 5; d++) {
            const by = p.y - trailLen * d / 5.5;
            const bx = p.x + Math.sin(d * 1.7 + p.phase) * 1.4;
            const br = Math.max(0.65, p.size * (0.28 - d * 0.03));
            ctx.globalAlpha = p.alpha * (0.52 - d * 0.08);
            ctx.fillStyle = "#e0f2fe";
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
          }
          const dg = ctx.createRadialGradient(p.x - p.size * 0.3, p.y - p.size * 0.35, 0.3, p.x, p.y, p.size * 1.4);
          dg.addColorStop(0, "rgba(255,255,255,0.92)");
          dg.addColorStop(0.45, "rgba(186,230,253,0.30)");
          dg.addColorStop(0.84, "rgba(224,242,254,0.58)");
          dg.addColorStop(1, "rgba(14,26,44,0.42)");
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = dg;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size, p.size * 1.38, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,0.95)";
          ctx.beginPath();
          ctx.arc(p.x - p.size * 0.32, p.y - p.size * 0.42, Math.max(0.6, p.size * 0.24), 0, Math.PI * 2);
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
