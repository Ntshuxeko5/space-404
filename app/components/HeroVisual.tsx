'use client';

import { useRef, type PointerEvent } from 'react';

export default function HeroVisual() {
  const sceneRef = useRef<HTMLDivElement>(null);

  function moveScene(event: PointerEvent<HTMLDivElement>) {
    const scene = sceneRef.current;
    if (!scene || event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = scene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    scene.style.setProperty('--glow-x', `${50 + x * 24}%`);
    scene.style.setProperty('--glow-y', `${40 + y * 24}%`);
    scene.style.setProperty('--ring-x', `${x * -22}px`);
    scene.style.setProperty('--ring-y', `${y * -22}px`);
    scene.style.setProperty('--mark-x', `${x * 12}px`);
    scene.style.setProperty('--mark-y', `${y * 12}px`);
  }

  function resetScene() {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.style.setProperty('--glow-x', '65%');
    scene.style.setProperty('--glow-y', '40%');
    scene.style.setProperty('--ring-x', '0px');
    scene.style.setProperty('--ring-y', '0px');
    scene.style.setProperty('--mark-x', '0px');
    scene.style.setProperty('--mark-y', '0px');
  }

  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <div
        ref={sceneRef}
        onPointerMove={moveScene}
        onPointerLeave={resetScene}
        className="hero-scene relative aspect-[0.92] overflow-hidden bg-[#111] text-white"
        role="img"
        aria-label="SPACE 404, find your frequency"
      >
        <div className="hero-scene__glow absolute inset-0" />
        <div className="hero-scene__ring hero-scene__ring--outer absolute -right-12 top-10 h-[74%] w-[74%] rounded-full border border-white/15" />
        <div className="hero-scene__ring hero-scene__ring--inner absolute -right-3 top-[18%] h-[57%] w-[57%] rounded-full border border-white/10" />
        <div className="absolute left-7 top-7 flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-white/55 sm:left-10 sm:top-10"><span className="h-1.5 w-1.5 rounded-full bg-[#e0a6a5]" /> New season / 2026</div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="hero-scene__mark select-none font-sans text-[clamp(7rem,22vw,15rem)] font-black leading-none tracking-[-0.13em] text-white/[0.92]">404</span>
        </div>
        <div className="absolute bottom-7 left-7 right-7 flex items-end justify-between border-t border-white/20 pt-4 sm:bottom-10 sm:left-10 sm:right-10">
          <div><p className="text-[9px] uppercase tracking-[0.22em] text-white/45">SPACE 404</p><p className="mt-2 font-serif text-xl sm:text-2xl">Find your frequency.</p></div>
          <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30">↗</span>
        </div>
      </div>
      <p className="mt-3 text-right text-[9px] uppercase tracking-[0.16em] text-black/40">Independent style. No uniform required.</p>
    </div>
  );
}
