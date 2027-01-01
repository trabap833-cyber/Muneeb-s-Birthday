import { useEffect, useRef } from 'react';
import { PartyPopper, RotateCcw } from 'lucide-react';
import { HERO_BACKDROP_SRC } from '../data/memories';

interface FinalSurpriseProps {
  onReplay: () => void;
  onFireworks: () => void;
}

export function FinalSurprise({ onReplay, onFireworks }: FinalSurpriseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const firedRef = useRef(false);

  // Trigger a celebratory burst automatically when the visitor scrolls into the finale
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !firedRef.current) {
          firedRef.current = true;
          onFireworks();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [onFireworks]);

  return (
    <section
      ref={sectionRef}
      id="finale"
      className="relative min-h-[100dvh] flex flex-col items-center justify-center px-5 py-24 overflow-hidden text-center"
    >
      {/* Full-bleed fireworks image backdrop */}
      <div aria-hidden="true" className="absolute inset-0 z-0">
        <img
          src={HERO_BACKDROP_SRC}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090714] via-[#090714]/60 to-[#090714]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.22),transparent_65%)]" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto">
        <div aria-hidden="true" className="text-5xl sm:text-6xl mb-6 animate-gentle-float">
          🎆🎂🎇
        </div>

        <h2 className="font-display font-extrabold text-[clamp(2.15rem,6.5vw,4.25rem)] leading-[1.08] text-white glow-title text-balance">
          ONCE AGAIN, HAPPY BIRTHDAY{' '}
          <span className="bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-300 bg-clip-text text-transparent animate-gradient-text">
            M MUNEEB!
          </span>{' '}
          <span aria-hidden="true">❤️</span>
        </h2>

        <p className="mt-6 font-display font-bold text-lg sm:text-2xl tracking-wide text-cyan-200 glow-blue text-balance">
          BEST FRIENDS TODAY, TOMORROW AND FOREVER!
        </p>

        <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
          Have the absolute wildest, happiest, most unforgettable birthday ever. Now go eat an extra big slice of cake!
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={onReplay}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[54px] px-8 py-3.5 rounded-2xl font-display font-bold text-base sm:text-lg text-slate-950 bg-gradient-to-r from-pink-400 via-fuchsia-300 to-cyan-300 hover:brightness-110 active:scale-[0.97] transition-all glow-box-pink cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-5 h-5" />
            <span>REPLAY THE SURPRISE 🔁</span>
          </button>

          <button
            type="button"
            onClick={onFireworks}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[54px] px-7 py-3.5 rounded-2xl font-semibold text-base text-white bg-white/10 hover:bg-white/20 border border-cyan-300/35 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
          >
            <PartyPopper className="w-5 h-5 text-cyan-300" />
            <span>More Fireworks</span>
          </button>
        </div>

        <p className="mt-14 text-xs text-slate-400">
          Made with laughs, memories & neon vibes for M MUNEEB
        </p>
        <p className="mt-2 text-xs sm:text-sm font-medium text-slate-300/90">
          Developed by{' '}
          <span className="bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-300 bg-clip-text text-transparent font-semibold">
            Abdullah Cheema
          </span>
        </p>
      </div>
    </section>
  );
}
