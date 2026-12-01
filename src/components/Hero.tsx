import { lazy, Suspense, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowRight, ArrowUpRight, Heart } from 'lucide-react';
import type { DisciplineKey } from './hero/VedoraDigitalUniverse';

const VedoraDigitalUniverse = lazy(() => import('./hero/VedoraDigitalUniverse'));

interface PillarData {
  key: 'software' | 'security' | 'embedded' | 'ai';
  index: string;
  shortTitle: string;
  shortSub: string;
  badge: string;
  title: string;
  desc: string;
  image: string;
}

const HERO_PILLARS: PillarData[] = [
  {
    key: 'software',
    index: '01 · Software',
    shortTitle: 'Web & Platforms',
    badge: 'SOFTWARE & WEB',
    title: 'Software & Web Engineering',
    desc: 'Clean, functional web & software platforms built with React, Node.js, and Python',
    image: '/assets/software-web-studio.jpg',
  },
  {
    key: 'security',
    index: '02 · Security',
    shortTitle: 'Network & Forensics',
    badge: 'CYBERSECURITY',
    title: 'Network Security & Digital Forensics',
    desc: 'Security-focused development, vulnerability analysis, and resilient systems',
    image: '/assets/cybersecurity-shield.jpg',
  },
  {
    key: 'embedded',
    index: '03 · Embedded',
    shortTitle: 'STM32 & ESP32 IoT',
    badge: 'EMBEDDED & IoT',
    title: 'STM32 & ESP32 Connected Hardware',
    desc: 'Electronics programming, firmware analysis, and real-time IoT monitoring',
    image: '/assets/embedded-security-pcb.jpg',
  },
  {
    key: 'ai',
    index: '04 · AI & LLMs',
    shortTitle: 'Agents & Automation',
    badge: 'AI & AUTOMATION',
    title: 'LLM Agents & Intelligent Workflows',
    desc: 'Autonomous AI tooling, custom agents, and practical workflow automation',
    image: '/assets/ai-automation-prisms.jpg',
  },
];

export default function Hero({
  onNavigateRoute,
}: {
  onNavigateRoute?: (route: 'promotion-partner' | 'wall-of-love') => void;
}) {
  const [activeKey, setActiveKey] = useState<DisciplineKey>('software');
  const [taglineText, setTaglineText] = useState('Imagine. Engineer. Evolve.');
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stage3dCanvasRef = useRef<HTMLCanvasElement>(null);

  const activePillar = HERO_PILLARS.find((p) => p.key === activeKey) || HERO_PILLARS[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let rafId = 0;
    const mouse = { x: -1000, y: -1000, active: false };
    const ripples: Array<{ x: number; y: number; r: number; alpha: number }> = [];

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };
    const onClick = (e: MouseEvent) => {
      const rect = hero.getBoundingClientRect();
      ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, r: 4, alpha: 0.55 });
    };

    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    hero.addEventListener('click', onClick);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const spacing = 42;
      const radius = 150;

      for (let x = spacing / 2; x < w; x += spacing) {
        for (let y = spacing / 2; y < h; y += spacing) {
          let dx = 0;
          let dy = 0;
          let boost = 0;
          if (mouse.active) {
            const distX = x - mouse.x;
            const distY = y - mouse.y;
            const dist = Math.hypot(distX, distY);
            if (dist < radius && dist > 0.1) {
              const force = (1 - dist / radius) * 16;
              dx = (distX / dist) * force;
              dy = (distY / dist) * force;
              boost = 1 - dist / radius;
            }
          }
          ctx.beginPath();
          ctx.arc(x + dx, y + dy, 1.1 + boost * 1.4, 0, Math.PI * 2);
          ctx.fillStyle =
            boost > 0.05
              ? `rgba(109, 40, 217, ${0.18 + boost * 0.65})`
              : 'rgba(124, 58, 237, 0.16)';
          ctx.fill();
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 6.5;
        rp.alpha *= 0.95;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 95, 162, ${rp.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (rp.alpha < 0.02) ripples.splice(i, 1);
      }

      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      hero.removeEventListener('click', onClick);
    };
  }, []);

  const handleStageTilt = (e: ReactPointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = stage.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 7;
    stage.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const resetStageTilt = () => {
    if (stageRef.current) {
      stageRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    }
  };

  const triggerDecrypt = () => {
    const finalTxt = 'Imagine. Engineer. Evolve.';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let step = 0;
    const timer = setInterval(() => {
      setTaglineText(
        finalTxt
          .split('')
          .map((c, idx) => {
            if (c === ' ' || c === '.') return c;
            if (idx < step) return finalTxt[idx];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('')
      );
      step += 1;
      if (step > finalTxt.length) {
        clearInterval(timer);
        setTaglineText(finalTxt);
      }
    }, 26);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative overflow-hidden bg-[#F5F6FA] pt-10 pb-20 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32 border-b border-violet-200/60"
    >
      <Suspense fallback={null}>
        <VedoraDigitalUniverse activeDiscipline={activeKey} onSelectDiscipline={setActiveKey} />
      </Suspense>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-7">
            <div
              onMouseEnter={triggerDecrypt}
              className="inline-flex items-center gap-3 rounded-full border border-violet-300/60 bg-white/80 px-4 py-1.5 text-xs shadow-sm backdrop-blur-md cursor-default"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5FA2] animate-pulse" />
              <span className="font-semibold tracking-wide text-[#2E1065]">{taglineText}</span>
              <span className="text-violet-300">|</span>
              <span className="font-medium text-violet-700">Salem · India</span>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-extrabold tracking-tight leading-[1.03] text-[#1E1038]">
                Where Ideas Become <br />
                <span className="italic font-serif font-normal bg-gradient-to-r from-[#6D28D9] via-[#8B5CF6] to-[#FF5FA2] bg-clip-text text-transparent text-5xl sm:text-7xl lg:text-[78px]">
                  Living Systems.
                </span>
              </h1>
              <p className="max-w-2xl text-base sm:text-lg lg:text-xl leading-relaxed text-[#433860]">
                We create innovative technology solutions that transform businesses and shape the
                future of digital experiences. Building intelligent software, exploring emerging
                technologies, and engineering ideas into reality.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => scrollTo('services')}
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#6D28D9] via-[#8B5CF6] to-[#FF5FA2] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-pink-500/30 hover:-translate-y-0.5 transition-all"
              >
                <span>Explore Our Work</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="rounded-full border border-violet-200 bg-white/85 px-6 py-3.5 text-sm font-medium text-[#2E1065] hover:border-[#FF5FA2] transition-all"
              >
                Let's Talk
              </button>
              <button
                type="button"
                onClick={() => scrollTo('about')}
                className="rounded-full border border-violet-200 bg-white/85 px-5 py-3.5 text-sm font-medium text-[#2E1065] hover:border-[#FF5FA2] transition-all"
              >
                Learn More
              </button>
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="rounded-full border border-violet-200 bg-white/85 px-5 py-3.5 text-xs font-medium text-[#2E1065] hover:border-[#FF5FA2] transition-all"
              >
                7 Featured Projects
              </button>
            </div>

            <div className="pt-5 border-t border-violet-200/70 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5E8C]">
                Click a discipline to inspect our engineering core
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {HERO_PILLARS.map((pillar) => {
                  const isActive = pillar.key === activeKey;
                  return (
                    <button
                      key={pillar.key}
                      type="button"
                      onClick={() => setActiveKey(pillar.key)}
                      className={`rounded-2xl border p-3 text-left transition-all ${
                        isActive
                          ? 'border-violet-500 bg-white shadow-md'
                          : 'border-violet-200/60 bg-white/75 hover:border-violet-400'
                      }`}
                    >
                      <span
                        className={`block text-[11px] font-bold ${
                          pillar.key === 'ai' ? 'text-[#FF5FA2]' : 'text-[#6D28D9]'
                        }`}
                      >
                        {pillar.index}
                      </span>
                      <span className="block text-xs font-semibold text-[#1E1038] mt-0.5">
                        {pillar.shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 3D Convergence Stage */}
          <div className="lg:col-span-5 space-y-4">
            <div
              ref={stageRef}
              onPointerMove={handleStageTilt}
              onPointerLeave={resetStageTilt}
              className="relative overflow-hidden rounded-3xl border border-violet-200/70 bg-white/95 p-4 sm:p-5 shadow-xl shadow-violet-900/10"
              style={{ transformStyle: 'preserve-3d', transition: 'transform 0.18s ease-out' }}
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-violet-100">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5FA2]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2E1065]" />
                  <span className="ml-1.5 text-[11px] font-semibold text-[#6B5E8C]">
                    VEDORA Convergence Engine
                  </span>
                </div>
                <span className="rounded-full bg-violet-100 px-3 py-0.5 text-[10px] font-bold text-[#6D28D9]">
                  {activePillar.badge}
                </span>
              </div>

              <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-[#ECEEF7]">
                <img
                  src={activePillar.image}
                  alt={activePillar.title}
                  className="h-full w-full object-cover transition-all duration-500"
                />


                <div className="pointer-events-none absolute top-3 right-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#2E1065] to-[#6D28D9] shadow-lg ring-2 ring-[#FF5FA2]/70 overflow-hidden">
                  <img
                    src="/logo.png"
                    alt="VEDORA Core"
                    className="h-full w-full object-cover scale-125"
                  />
                </div>

                <div className="absolute bottom-3 left-3 right-3 rounded-2xl border border-white/40 bg-white/90 px-4 py-3 backdrop-blur-md shadow-lg flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#1E1038] truncate">
                      {activePillar.title}
                    </p>
                    <p className="text-[11px] text-[#433860] truncate">{activePillar.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollTo('services')}
                    className="shrink-0 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#FF5FA2] px-3.5 py-1.5 text-[11px] font-semibold text-white"
                  >
                    Explore Stack
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigateRoute?.('promotion-partner')}
                className="rounded-3xl border border-violet-200/70 bg-white p-4 text-left flex items-center justify-between group hover:border-violet-400 transition-all"
              >
                <div>
                  <span className="block text-[11px] font-medium text-[#6D28D9]">
                    Partner Spotlight
                  </span>
                  <span className="font-display text-sm font-semibold text-[#1E1038]">
                    Aarav Shah · Security
                  </span>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-[#6D28D9] group-hover:bg-[#FF5FA2] group-hover:text-white transition-colors">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateRoute?.('wall-of-love')}
                className="rounded-3xl border border-violet-200/70 bg-white p-4 text-left flex items-center justify-between group hover:border-pink-400 transition-all"
              >
                <div>
                  <span className="block text-[11px] font-medium text-[#FF5FA2]">
                    Community Feedback
                  </span>
                  <span className="font-display text-sm font-semibold text-[#1E1038]">
                    Client Voices
                  </span>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pink-100 text-[#FF5FA2] group-hover:bg-[#6D28D9] group-hover:text-white transition-colors">
                  <Heart className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
