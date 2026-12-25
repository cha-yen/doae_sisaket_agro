import React, { useEffect, useRef } from 'react';

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 iResolution;
uniform vec2 iMouse;
uniform float iTime;
uniform sampler2D iTex;
uniform float speed;
uniform vec3 skyColor;
uniform vec3 cloudColor;
uniform vec3 lightColor;

void main() {
  vec2 coord = gl_FragCoord.xy;
  vec2 mouseShift = (iMouse - 0.5) * vec2(0.14, 0.06);
  vec4 p;
  vec4 d = vec4(0.8, 0.0, coord / iResolution.y - 0.65 + mouseShift);
  vec3 out1 = skyColor - d.w;
  float f;
  vec2 jitterCoord = mod(coord, 256.0);
  float t = 200.0 + sin(dot(jitterCoord, jitterCoord));
  const float MAX_ITER = 100.0;
  for (float i = 1.0; i <= MAX_ITER; i += 1.0) {
    t -= 2.0;
    if (t < 0.0) {
      break;
    }
    p = 0.05 * t * d;
    p.xz += iTime * 0.50000 * speed;
    p.x += sin(iTime * 0.25 * speed) * 0.25;
    float n1 = texture2D(iTex, fract((2.0 * p.zw + ceil(2.0 * p.x)) / 200.0)).y;
    float n2 = texture2D(iTex, fract((4.0 * p.zw + ceil(4.0 * p.x)) / 200.0)).y * 0.5;
    float n3 = texture2D(iTex, fract((8.0 * p.zw + ceil(8.0 * p.x)) / 200.0)).y * 0.25;
    float n4 = texture2D(iTex, fract((16.0 * p.zw + ceil(16.0 * p.x)) / 200.0)).y * 0.125;
    f = p.w + 1.0 - n1 - n2 - n3 - n4;
    if (f < 0.0) {
      vec3 cloudColorShading = mix(lightColor, cloudColor, clamp(-f, 0.0, 1.0));
      out1 = mix(out1, cloudColorShading, clamp(-f * 0.4, 0.0, 1.0));
    }
  }
  gl_FragColor = vec4(out1, 1.0);
}
`;

function createNoiseTexture(gl) {
  const size = 256;
  const base = new Uint8Array(size * size);
  let state = 133791;
  for (let i = 0; i < base.length; i++) {
    state = (state * 1664525 + 1013904223) >>> 0;
    base[i] = (state >>> 24) & 255;
  }

  const rgba = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const gIdx = ((y + 17) & 255) * size + ((x + 37) & 255);
      const bIdx = ((y + 73) & 255) * size + ((x + 113) & 255);
      const o = idx * 4;
      rgba[o] = base[idx];
      rgba[o + 1] = base[gIdx];
      rgba[o + 2] = base[bIdx];
      rgba[o + 3] = 255;
    }
  }

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
  return tex;
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function drawFallbackSky(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#5CA6CA');
  grad.addColorStop(0.55, '#A7D7EC');
  grad.addColorStop(1, '#E8F4F8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

export default function WelcomeCloudsCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const gl =
      canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false }) ||
      canvas.getContext('experimental-webgl', { alpha: false, antialias: false, depth: false, stencil: false });

    const resize = () => {
      const dpr = window.innerWidth < 640 ? 0.65 : Math.min(window.devicePixelRatio || 1, 1);
      const w = Math.max(1, Math.round(window.innerWidth * dpr));
      const h = Math.max(1, Math.round(window.innerHeight * dpr));
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (gl) {
        gl.viewport(0, 0, w, h);
      } else {
        drawFallbackSky(canvas);
      }
    };
    resize();

    if (!gl) {
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      canvas.style.display = 'none';
      return undefined;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      canvas.style.display = 'none';
      return undefined;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      canvas.style.display = 'none';
      return undefined;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const noiseTex = createNoiseTexture(gl);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);

    const resLoc = gl.getUniformLocation(program, 'iResolution');
    const mouseLoc = gl.getUniformLocation(program, 'iMouse');
    const timeLoc = gl.getUniformLocation(program, 'iTime');
    const texLoc = gl.getUniformLocation(program, 'iTex');
    const speedLoc = gl.getUniformLocation(program, 'speed');
    const skyLoc = gl.getUniformLocation(program, 'skyColor');
    const cloudLoc = gl.getUniformLocation(program, 'cloudColor');
    const lightLoc = gl.getUniformLocation(program, 'lightColor');

    gl.uniform1i(texLoc, 0);
    gl.uniform1f(speedLoc, 1.0);
    gl.uniform3f(skyLoc, 0.361, 0.651, 0.792);
    gl.uniform3f(cloudLoc, 0.369, 0.545, 0.659);
    gl.uniform3f(lightLoc, 1.0, 1.0, 1.0);

    const targetMouse = { x: 0.5, y: 0.5 };
    const smoothMouse = { x: 0.5, y: 0.5 };

    const handleMouseMove = e => {
      targetMouse.x = e.clientX / Math.max(1, window.innerWidth);
      targetMouse.y = e.clientY / Math.max(1, window.innerHeight);
    };
    const handleTouchMove = e => {
      const t = e.touches?.[0];
      if (!t) return;
      targetMouse.x = t.clientX / Math.max(1, window.innerWidth);
      targetMouse.y = t.clientY / Math.max(1, window.innerHeight);
    };

    const startTime = performance.now();
    let rafId = 0;
    let contextLost = false;

    const renderFrame = now => {
      if (contextLost || document.hidden) {
        rafId = 0;
        return;
      }
      smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.05;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.05;

      const elapsedSec = prefersReduced ? 4.0 : (now - startTime) * 0.001 + 2.0;
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform2f(mouseLoc, smoothMouse.x, smoothMouse.y);
      gl.uniform1f(timeLoc, elapsedSec);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!contextLost && !rafId) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const handleContextLost = e => {
      e.preventDefault();
      contextLost = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      drawFallbackSky(canvas);
    };

    const handleResize = () => {
      resize();
      if (prefersReduced && !contextLost) {
        renderFrame(performance.now());
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    canvas.addEventListener('webglcontextlost', handleContextLost);
    if (!prefersReduced) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      window.addEventListener('touchmove', handleTouchMove, { passive: true });
    }

    if (!document.hidden) {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      if (!prefersReduced) {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('touchmove', handleTouchMove);
      }
      gl.deleteTexture(noiseTex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}
