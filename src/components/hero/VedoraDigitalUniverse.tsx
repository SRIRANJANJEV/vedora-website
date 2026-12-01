import { useEffect, useRef } from 'react';

export type DisciplineKey = 'software' | 'security' | 'embedded' | 'ai';

interface VedoraDigitalUniverseProps {
  activeDiscipline: DisciplineKey;
  onSelectDiscipline?: (key: DisciplineKey) => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface NodeDef {
  key: DisciplineKey;
  code: string;
  label: string;
  orbitIndex: number;
  baseAngle: number;
  color: string;
}

const DISCIPLINE_NODES: NodeDef[] = [
  { key: 'software', code: '01', label: 'Software', orbitIndex: 0, baseAngle: 0.35, color: '#6D28D9' },
  { key: 'security', code: '02', label: 'Security', orbitIndex: 1, baseAngle: 2.05, color: '#FF5FA2' },
  { key: 'embedded', code: '03', label: 'Embedded', orbitIndex: 2, baseAngle: 3.65, color: '#8B5CF6' },
  { key: 'ai', code: '04', label: 'AI & LLMs', orbitIndex: 0, baseAngle: 5.1, color: '#FF5FA2' },
];

/**
 * Full-Section VEDORA Digital Universe
 * Combines:
 *  - DavidHDev/canvas-ui: Full-section canvas overlay, pointer displacement & click shockwaves
 *  - sugaith/react-three-fiber-shader-galaxy: Procedural spiral galaxy GLSL shader particles
 *  - Interactive 3D Geodesic Core + 3 Orbital Rings + 4 Selectable Technology Nodes
 */
export default function VedoraDigitalUniverse({
  activeDiscipline,
  onSelectDiscipline,
}: VedoraDigitalUniverseProps) {
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const hudCanvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef<DisciplineKey>(activeDiscipline);
  const onSelectRef = useRef(onSelectDiscipline);

  useEffect(() => {
    activeRef.current = activeDiscipline;
  }, [activeDiscipline]);

  useEffect(() => {
    onSelectRef.current = onSelectDiscipline;
  }, [onSelectDiscipline]);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const hudCanvas = hudCanvasRef.current;
    if (!glCanvas || !hudCanvas) return;
    const section = hudCanvas.closest('section') || hudCanvas.parentElement;
    if (!section) return;

    const ctx = hudCanvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isVisible = true;
    let rafId = 0;
    let w = 0;
    let h = 0;

    // -----------------------------------------------------------------------
    // 1. WebGL GLSL Spiral Galaxy Shader (with graceful fallback if unavailable)
    // -----------------------------------------------------------------------
    let gl: WebGLRenderingContext | null = null;
    let glProgram: WebGLProgram | null = null;
    let glBuffer: WebGLBuffer | null = null;
    let uTimeLoc: WebGLUniformLocation | null = null;
    let uPointerLoc: WebGLUniformLocation | null = null;
    let galaxyCount = 0;

    try {
      gl = (glCanvas.getContext('webgl2', { alpha: true, antialias: true }) ||
        glCanvas.getContext('webgl', { alpha: true, antialias: true })) as WebGLRenderingContext | null;
      if (gl) {
        const vsSrc = `
          attribute vec3 aPos;
          attribute vec3 aColor;
          attribute float aSize;
          uniform float uTime;
          uniform vec2 uPointer;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            float angle = uTime * 0.14 + length(aPos.xz) * 0.65;
            float s = sin(angle * 0.18);
            float c = cos(angle * 0.18);
            vec3 p = aPos;
            p.x = aPos.x * c - aPos.z * s + uPointer.x * 0.12 * aPos.y;
            p.z = aPos.x * s + aPos.z * c;
            p.y += sin(uTime * 0.6 + aPos.x * 3.0) * 0.04 + uPointer.y * 0.08;
            gl_Position = vec4(p.x, p.y, p.z * 0.5, 1.0);
            gl_PointSize = aSize;
            vColor = aColor;
            vAlpha = 0.42 + 0.28 * sin(uTime + aPos.x * 6.0);
          }
        `;
        const fsSrc = `
          precision mediump float;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            float d = distance(gl_PointCoord, vec2(0.5));
            if (d > 0.5) discard;
            float strength = pow(1.0 - d * 2.0, 2.2);
            gl_FragColor = vec4(vColor, strength * vAlpha);
          }
        `;
        const compile = (type: number, src: string) => {
          const sh = gl!.createShader(type)!;
          gl!.shaderSource(sh, src);
          gl!.compileShader(sh);
          return sh;
        };
        const vs = compile(gl.VERTEX_SHADER, vsSrc);
        const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
        glProgram = gl.createProgram()!;
        gl.attachShader(glProgram, vs);
        gl.attachShader(glProgram, fs);
        gl.linkProgram(glProgram);
        gl.useProgram(glProgram);

        const isMobile = window.innerWidth < 640;
        galaxyCount = isMobile ? 140 : window.innerWidth < 1024 ? 260 : 420;
        const data = new Float32Array(galaxyCount * 7);
        const branches = 4;

        for (let i = 0; i < galaxyCount; i++) {
          const radius = Math.pow(Math.random(), 1.2) * 0.98;
          const branchAngle = ((i % branches) / branches) * Math.PI * 2;
          const spinAngle = radius * 2.6;
          const rx = (Math.random() - 0.5) * 0.28 * radius;
          const ry = (Math.random() - 0.5) * 0.45;
          const rz = (Math.random() - 0.5) * 0.28 * radius;

          const x = Math.cos(branchAngle + spinAngle) * radius + rx;
          const y = ry + Math.sin(branchAngle + spinAngle) * radius * 0.55;
          const z = Math.sin(branchAngle + spinAngle) * radius + rz;

          // Interpolate between Galactic Violet (#6D28D9) and Bubblegum Pink (#FF5FA2)
          const mix = Math.min(1, radius);
          const r = (109 / 255) * (1 - mix) + (255 / 255) * mix;
          const g = (40 / 255) * (1 - mix) + (95 / 255) * mix;
          const b = (217 / 255) * (1 - mix) + (162 / 255) * mix;

          const off = i * 7;
          data[off] = x;
          data[off + 1] = y;
          data[off + 2] = z;
          data[off + 3] = r;
          data[off + 4] = g;
          data[off + 5] = b;
          data[off + 6] = 2.5 + Math.random() * 4.5;
        }

        glBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, glBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

        const stride = 7 * 4;
        const aPos = gl.getAttribLocation(glProgram, 'aPos');
        const aColor = gl.getAttribLocation(glProgram, 'aColor');
        const aSize = gl.getAttribLocation(glProgram, 'aSize');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(aColor);
        gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, stride, 3 * 4);
        gl.enableVertexAttribArray(aSize);
        gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, stride, 6 * 4);

        uTimeLoc = gl.getUniformLocation(glProgram, 'uTime');
        uPointerLoc = gl.getUniformLocation(glProgram, 'uPointer');
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      }
    } catch {
      gl = null;
    }

    const pointer = { x: -9999, y: -9999, nx: 0, ny: 0, active: false };
    const ripples: Array<{ x: number; y: number; r: number; alpha: number }> = [];
    const hitTargets: Array<{ key: DisciplineKey; sx: number; sy: number; r: number }> = [];

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width || window.innerWidth;
      h = rect.height || 680;
      hudCanvas.width = w * dpr;
      hudCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (gl) {
        glCanvas.width = w * dpr;
        glCanvas.height = h * dpr;
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(section);

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.nx = (pointer.x / Math.max(1, w) - 0.5) * 2;
      pointer.ny = (pointer.y / Math.max(1, h) - 0.5) * 2;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onClick = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      ripples.push({ x: cx, y: cy, r: 6, alpha: 0.55 });
      for (const target of hitTargets) {
        if (Math.hypot(cx - target.sx, cy - target.sy) <= target.r + 16) {
          onSelectRef.current?.(target.key);
          break;
        }
      }
    };

    section.addEventListener('pointermove', onPointerMove as EventListener);
    section.addEventListener('pointerleave', onPointerLeave);
    section.addEventListener('click', onClick as EventListener);

    // 2D Constellation + 3D Geodesic Core + 3 Orbital Rings + 4 Nodes
    const isMobile = window.innerWidth < 640;
    const fieldCount = isMobile ? 48 : window.innerWidth < 1024 ? 85 : 130;
    const fieldParticles = Array.from({ length: fieldCount }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.35 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.0005,
      vy: (Math.random() - 0.5) * 0.0005,
      size: 1.4 + (i % 4) * 0.6,
      pink: i % 4 === 0,
    }));



    const orbits = [
      { radius: 1.85, tiltX: 0.38, tiltZ: -0.22, color: 'rgba(109, 40, 217, 0.24)' },
      { radius: 2.35, tiltX: -0.48, tiltZ: 0.42, color: 'rgba(255, 95, 162, 0.24)' },
      { radius: 2.85, tiltX: 0.2, tiltZ: 0.68, color: 'rgba(139, 92, 246, 0.20)' },
    ];

    let rotX = 0.32, rotY = 0.18, innerRotY = 0, pulsePhase = 0, startTime = performance.now();

    const rotateVec = (v: Vec3, rx: number, ry: number, rz = 0): Vec3 => {
      const cosY = Math.cos(ry), sinY = Math.sin(ry);
      const x1 = v.x * cosY - v.z * sinY;
      const z1 = v.x * sinY + v.z * cosY;
      const cosX = Math.cos(rx), sinX = Math.sin(rx);
      const y2 = v.y * cosX - z1 * sinX;
      const z2 = v.y * sinX + z1 * cosX;
      if (rz === 0) return { x: x1, y: y2, z: z2 };
      const cosZ = Math.cos(rz), sinZ = Math.sin(rz);
      return { x: x1 * cosZ - y2 * sinZ, y: x1 * sinZ + y2 * cosZ, z: z2 };
    };

    const project = (v: Vec3, ox: number, oy: number, scale: number) => {
      const fov = 4.2;
      const p = fov / Math.max(0.7, v.z + fov);
      return { sx: ox + v.x * scale * p, sy: oy + v.y * scale * p, p, z: v.z };
    };

    const render = (now: number) => {
      if (!isVisible && !reducedMotion) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const elapsed = (now - startTime) * 0.001;
      if (gl && glProgram) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uTimeLoc, reducedMotion ? 0 : elapsed);
        gl.uniform2f(uPointerLoc, pointer.active ? pointer.nx : 0, pointer.active ? -pointer.ny : 0);
        gl.drawArrays(gl.POINTS, 0, galaxyCount);
      }

      ctx.clearRect(0, 0, w, h);
      if (!reducedMotion) {
        rotX += pointer.active ? pointer.ny * 0.009 : 0.0018;
        rotY += pointer.active ? pointer.nx * 0.012 : 0.0042;
        innerRotY -= 0.009;
        pulsePhase += 0.04;
      }

      const lx = pointer.active ? pointer.x : w * 0.48;
      const ly = pointer.active ? pointer.y : h * 0.45;
      const ambient = ctx.createRadialGradient(lx, ly, 20, lx, ly, Math.max(w, h) * 0.65);
      ambient.addColorStop(0, 'rgba(139, 92, 246, 0.14)');
      ambient.addColorStop(0.45, 'rgba(255, 95, 162, 0.08)');
      ambient.addColorStop(1, 'rgba(245, 246, 250, 0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, w, h);

      const screenPts: Array<{ x: number; y: number; size: number; pink: boolean }> = [];
      const dispRadius = 175;
      for (const p of fieldParticles) {
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
          if (p.y < -0.02) p.y = 1.02;
          if (p.y > 1.02) p.y = -0.02;
        }
        let sx = p.x * w + (pointer.active ? -pointer.nx * 18 * p.z : 0);
        let sy = p.y * h + (pointer.active ? -pointer.ny * 14 * p.z : 0);
        if (pointer.active) {
          const dx = sx - pointer.x, dy = sy - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < dispRadius && dist > 0.1) {
            const force = (1 - dist / dispRadius) * 24 * p.z;
            sx += (dx / dist) * force;
            sy += (dy / dist) * force;
          }
        }
        screenPts.push({ x: sx, y: sy, size: p.size * p.z, pink: p.pink });
      }

      const linkDist = isMobile ? 85 : 125;
      for (let i = 0; i < screenPts.length; i++) {
        const a = screenPts[i];
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.size, 0, Math.PI * 2);
        ctx.fillStyle = a.pink ? 'rgba(255, 95, 162, 0.55)' : 'rgba(109, 40, 217, 0.42)';
        ctx.fill();
        for (let j = i + 1; j < screenPts.length; j++) {
          const b = screenPts[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * 0.18;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = a.pink || b.pink ? `rgba(255, 95, 162, ${alpha})` : `rgba(109, 40, 217, ${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      const coreX = w * 0.52 + (pointer.active ? pointer.nx * 14 : 0);
      const coreY = h * 0.48 + (pointer.active ? pointer.ny * 10 : 0);
      const coreScale = Math.min(w, h) * 0.22;

      orbits.forEach((orb, idx) => {
        ctx.beginPath();
        for (let s = 0; s <= 72; s++) {
          const theta = (s / 72) * Math.PI * 2;
          const pt = rotateVec(
            { x: Math.cos(theta) * orb.radius, y: 0, z: Math.sin(theta) * orb.radius },
            orb.tiltX + (pointer.active ? pointer.ny * 0.1 : 0),
            rotY * 0.25 + idx * 0.65,
            orb.tiltZ
          );
          const pr = project(pt, coreX, coreY, coreScale);
          if (s === 0) ctx.moveTo(pr.sx, pr.sy);
          else ctx.lineTo(pr.sx, pr.sy);
        }
        ctx.strokeStyle = orb.color;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });



      hitTargets.length = 0;
      const centerPt = project({ x: 0, y: 0, z: 0 }, coreX, coreY, coreScale);
      const currentActive = activeRef.current;

      DISCIPLINE_NODES.forEach((node) => {
        const orb = orbits[node.orbitIndex];
        const theta = node.baseAngle + (reducedMotion ? 0 : pulsePhase * 0.14 * (node.orbitIndex % 2 === 0 ? 1 : -1));
        const pr = project(
          rotateVec({ x: Math.cos(theta) * orb.radius, y: 0, z: Math.sin(theta) * orb.radius }, orb.tiltX, rotY * 0.25 + node.orbitIndex * 0.65, orb.tiltZ),
          coreX,
          coreY,
          coreScale
        );
        const isSel = node.key === currentActive;

        ctx.beginPath();
        ctx.moveTo(centerPt.sx, centerPt.sy);
        ctx.lineTo(pr.sx, pr.sy);
        ctx.strokeStyle = isSel ? 'rgba(255, 95, 162, 0.6)' : 'rgba(109, 40, 217, 0.2)';
        ctx.lineWidth = isSel ? 1.6 : 0.9;
        ctx.stroke();

        if (isSel && !reducedMotion) {
          const t = (pulsePhase * 0.55) % 1;
          ctx.beginPath();
          ctx.arc(centerPt.sx + (pr.sx - centerPt.sx) * t, centerPt.sy + (pr.sy - centerPt.sy) * t, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = '#FF5FA2';
          ctx.fill();
        }

        const nr = isSel ? 7 : 4.8;
        if (isSel) {
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, 13 + Math.sin(pulsePhase * 1.5) * 2, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 95, 162, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, nr, 0, Math.PI * 2);
        ctx.fillStyle = isSel ? '#FF5FA2' : node.color;
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        hitTargets.push({ key: node.key, sx: pr.sx, sy: pr.sy, r: nr });
      });

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 7;
        rp.alpha *= 0.94;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 95, 162, ${rp.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        if (rp.alpha < 0.02) ripples.splice(i, 1);
      }

      if (!reducedMotion) rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      section.removeEventListener('pointermove', onPointerMove as EventListener);
      section.removeEventListener('pointerleave', onPointerLeave);
      section.removeEventListener('click', onClick as EventListener);
      if (gl && glBuffer) gl.deleteBuffer(glBuffer);
    };
  }, []);

  return (
    <>
      <canvas
        ref={glCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full z-0"
        aria-hidden="true"
      />
      <canvas
        ref={hudCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full z-0"
        aria-hidden="true"
      />
    </>
  );
}
