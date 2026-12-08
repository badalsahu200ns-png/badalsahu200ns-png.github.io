import { useState, useRef, useEffect } from 'react';
import type { MouseEvent, KeyboardEvent } from 'react';
import { Sparkles, Cpu, RotateCw } from 'lucide-react';

interface Profile3DCardProps {
  imageSrc?: string;
  cutoutSrc?: string;
  name?: string;
  identityCode?: string;
}

export function Profile3DCard({
  imageSrc = '/images/nameste hi.png',
  cutoutSrc = '/images/nameste hi.png',
  name = 'BADAL KUMAR SAHU',
  identityCode = 'BADAL // 001',
}: Profile3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState<number>(0);
  const [rotateY, setRotateY] = useState<number>(0);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rx = ((y - centerY) / centerY) * -7;
    const ry = ((x - centerX) / centerX) * 7;

    setRotateX(rx);
    setRotateY(ry);
    setGlarePos({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
    setGlarePos({ x: 50, y: 50 });
  };

  const toggleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFlip();
    }
  };

  const flipDeg = isFlipped ? 180 : 0;

  return (
    <div
      className="relative w-full max-w-[420px] mx-auto select-none"
      style={{ perspective: '1200px' }}
    >
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-pressed={isFlipped}
        aria-label={isFlipped ? 'Flip ID card back to digital persona' : 'Flip ID card to view Amity University ID'}
        onClick={toggleFlip}
        onKeyDown={handleKeyDown}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative w-full aspect-[4/5] rounded-3xl cursor-pointer transition-transform duration-500 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        style={{
          transformStyle: 'preserve-3d',
          transform: reducedMotion
            ? `rotateY(${flipDeg}deg)`
            : `rotateX(${rotateX}deg) rotateY(${rotateY + flipDeg}deg)`,
        }}
      >
        {/* ================= FRONT FACE ================= */}
        <div
          className="absolute inset-0 rounded-3xl p-3 sm:p-4"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Layer 0: Ambient Depth Back-Glow */}
          <div
            className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-emerald-500/20 via-cyan-500/15 to-transparent blur-2xl transition-opacity duration-500 pointer-events-none"
            style={{
              transform: 'translateZ(-20px)',
              opacity: isHovered ? 0.85 : 0.45,
            }}
          />

          {/* Layer 1: Base Shell with HUD Grid & Border */}
          <div
            className="absolute inset-0 rounded-3xl border border-white/15 bg-gradient-to-b from-[#0c1220]/95 via-[#080d17]/95 to-[#04070e]/95 shadow-[0_25px_50px_rgba(0,0,0,0.85)] overflow-hidden"
            style={{ transform: 'translateZ(0px)' }}
          >
            <div className="absolute inset-0 grid-background opacity-35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#04070e] via-transparent to-transparent opacity-90" />

            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-white/5 border-dashed animate-spin"
              style={{ animationDuration: '45s' }}
            />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full border border-emerald-500/10" />
          </div>

          {/* Layer 2: Real Photograph Cutout with Layered Depth */}
          <div
            className="absolute inset-x-4 bottom-2 top-8 flex items-end justify-center pointer-events-none transition-transform duration-300"
            style={{
              transform: reducedMotion ? 'none' : 'translateZ(40px)',
            }}
          >
            <img
              src={cutoutSrc}
              alt={name}
              onError={(e) => {
                (e.target as HTMLImageElement).src = imageSrc || '/media/profile/nameste-hi.png';
              }}
              className="max-h-[92%] w-auto object-contain filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.95)] contrast-[1.06] brightness-[1.02]"
            />
          </div>

          {/* Layer 3: Foreground Floating Holographic HUD Chrome */}
          <div
            className="absolute inset-0 p-5 flex flex-col justify-between pointer-events-none"
            style={{
              transform: reducedMotion ? 'none' : 'translateZ(65px)',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 backdrop-blur-md shadow-[0_0_15px_rgba(118,255,3,0.25)]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-mono text-[10px] tracking-widest text-emerald-300 font-semibold uppercase">
                  {identityCode}
                </span>
              </div>

              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-cyan-500/30 bg-black/50 text-cyan-300 text-[10px] font-mono">
                <RotateCw className="w-3 h-3 text-cyan-400" />
                <span>FLIP ID</span>
              </div>
            </div>

            <div className="space-y-1 bg-[#05070a]/80 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 shadow-2xl">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                <span className="flex items-center gap-1 text-emerald-400">
                  <Sparkles className="w-3 h-3" />
                  DIGITAL IDENTITY
                </span>
                <span className="text-slate-400 font-semibold flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-cyan-400" />
                  VERIFIED
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-display font-black text-white tracking-tight">
                {name}
              </h2>
              <div className="flex items-center justify-between pt-1 border-t border-white/[0.06] font-mono text-[10px] text-slate-400">
                <span>BUSINESS &amp; AI ARCHITECT</span>
                <span className="text-emerald-400">STATUS // ACTIVE</span>
              </div>
            </div>
          </div>

          {/* Layer 4: Interactive Light Sheen Glare */}
          {!reducedMotion && (
            <div
              className="absolute inset-0 rounded-3xl pointer-events-none transition-opacity duration-300"
              style={{
                opacity: isHovered ? 0.28 : 0,
                background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 65%)`,
                transform: 'translateZ(75px)',
              }}
            />
          )}
        </div>

        {/* ================= BACK FACE (AMITY UNIVERSITY ID CARD) ================= */}
        <div
          className="absolute inset-0 rounded-3xl p-3 sm:p-4 border border-cyan-400/40 bg-gradient-to-b from-[#0b1325] via-[#070d1a] to-[#04070e] shadow-[0_25px_55px_rgba(0,229,255,0.2)] flex flex-col justify-between overflow-hidden"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="flex items-center justify-between z-10">
            <span className="px-2.5 py-1 rounded-full border border-cyan-400/40 bg-cyan-500/15 font-mono text-[10px] tracking-widest text-cyan-300 font-semibold uppercase">
              ACADEMIC ID // VERIFIED
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-white/15 bg-black/60 font-mono text-[10px] text-slate-300">
              <RotateCw className="w-3 h-3 text-emerald-400" />
              RETURN
            </span>
          </div>

          <div className="relative flex-1 my-2.5 rounded-2xl overflow-hidden border border-white/15 bg-[#050914] flex items-center justify-center shadow-inner">
            <img
              src={`${import.meta.env.BASE_URL}images/amity-id-card.jpg`}
              alt="Badal Kumar Sahu — Amity University ID Card"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>

          <div className="bg-[#05070a]/85 backdrop-blur-md border border-white/10 rounded-xl p-2.5 text-center z-10">
            <div className="font-mono text-[10px] text-emerald-400 font-bold tracking-wider">
              AMITY UNIVERSITY ONLINE // MCA (2025-2027)
            </div>
            <div className="font-mono text-[9px] text-slate-400 mt-0.5">
              CLICK CARD TO FLIP BACK TO 3D PERSONA
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Instruction */}
      <div className="mt-3 text-center font-mono text-[10px] text-slate-400 tracking-wider">
        [ CLICK ID CARD TO FLIP &bull; MOVE CURSOR FOR 3D DEPTH ]
      </div>
    </div>
  );
}
