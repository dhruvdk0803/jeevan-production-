"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

// Soft drifting color field in the brand palette: bone-white base with
// diffused sage / terracotta / soft-gold washes and a film-grain finish.
const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_t;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = uv;
  p.x *= u_res.x / u_res.y;

  float t = u_t * 0.045;

  vec3 bone  = vec3(0.961, 0.949, 0.925);
  vec3 sage  = vec3(0.655, 0.690, 0.620);
  vec3 terra = vec3(0.761, 0.431, 0.290);
  vec3 gold  = vec3(0.820, 0.690, 0.459);

  float n = noise(p * 2.2 + t * 0.6) * 0.28;

  vec2 c1 = vec2(1.25 + 0.28 * sin(t * 0.9), 0.82 + 0.18 * cos(t * 0.6));
  vec2 c2 = vec2(0.22 + 0.20 * cos(t * 0.7), 0.20 + 0.16 * sin(t * 0.8));
  vec2 c3 = vec2(0.95 + 0.24 * sin(t * 0.5 + 2.0), 0.16 + 0.14 * cos(t * 0.9 + 1.0));

  float w1 = smoothstep(0.85, 0.0, distance(p, c1) + n);
  float w2 = smoothstep(0.75, 0.0, distance(p, c2) + n);
  float w3 = smoothstep(0.65, 0.0, distance(p, c3) + n);

  vec3 col = bone;
  col = mix(col, sage,  w1 * 0.58);
  col = mix(col, terra, w2 * 0.46);
  col = mix(col, gold,  w3 * 0.38);

  // gentle vignette toward bone at the top so nav/text stays clean
  col = mix(col, bone, smoothstep(0.6, 1.0, uv.y) * 0.45);

  // film grain
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.018;

  gl_FragColor = vec4(col, 1.0);
}
`;

export function MeshGradient({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uT = gl.getUniformLocation(prog, "u_t");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth * dpr;
      const h = canvas.clientHeight * dpr;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const start = performance.now();

    const draw = (t: number) => {
      gl.uniform1f(uT, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    if (reduce) {
      draw(8.0);
    } else {
      const loop = () => {
        if (!document.hidden) draw((performance.now() - start) / 1000);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
