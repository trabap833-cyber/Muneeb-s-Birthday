import { useState } from 'react';
import { Flame, RotateCcw, Wind } from 'lucide-react';
import { birthdayAudio } from '../utils/birthdayAudio';

interface InteractiveCakeProps {
  onAllCandlesBlown: () => void;
}

const CANDLE_COLORS = [
  'from-pink-400 to-fuchsia-600',
  'from-cyan-300 to-blue-500',
  'from-purple-300 to-violet-600',
  'from-yellow-200 to-pink-500',
  'from-sky-300 to-purple-500',
];

export function InteractiveCake({ onAllCandlesBlown }: InteractiveCakeProps) {
  const [litCandles, setLitCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [smokingIndex, setSmokingIndex] = useState<number[]>([]);
  const [wishMade, setWishMade] = useState(false);

  const remainingCount = litCandles.filter(Boolean).length;

  const triggerSmoke = (indices: number[]) => {
    setSmokingIndex((prev) => [...prev, ...indices]);
    window.setTimeout(() => {
      setSmokingIndex((prev) => prev.filter((i) => !indices.includes(i)));
    }, 1100);
  };

  const blowCandle = (index: number) => {
    if (!litCandles[index]) return;
    birthdayAudio.playBlowSfx();
    triggerSmoke([index]);

    const next = [...litCandles];
    next[index] = false;
    setLitCandles(next);

    if (next.every((lit) => !lit)) {
      setWishMade(true);
      window.setTimeout(() => {
        birthdayAudio.playWishSparkleSfx();
        onAllCandlesBlown();
      }, 280);
    }
  };

  const blowAllCandles = () => {
    const stillLit = litCandles
      .map((lit, i) => (lit ? i : -1))
      .filter((i) => i !== -1);
    if (stillLit.length === 0) return;

    birthdayAudio.playBlowSfx();
    triggerSmoke(stillLit);
    setLitCandles([false, false, false, false, false]);
    setWishMade(true);

    window.setTimeout(() => {
      birthdayAudio.playWishSparkleSfx();
      onAllCandlesBlown();
    }, 280);
  };

  const relightCandles = () => {
    setLitCandles([true, true, true, true, true]);
    setSmokingIndex([]);
    setWishMade(false);
  };

  return (
    <section
      id="cake"
      className="relative py-20 sm:py-28 px-5 sm:px-8 max-w-4xl mx-auto text-center"
    >
      <p className="text-sm font-medium text-pink-300 mb-3">
        Interactive Moment
      </p>
      <h2 className="font-display font-extrabold text-[clamp(1.85rem,4.5vw,3rem)] leading-tight text-white text-balance glow-title">
        MAKE A WISH AND BLOW THE CANDLES! 🕯️
      </h2>
      <p className="mt-3 text-base text-slate-300 max-w-xl mx-auto">
        {wishMade
          ? 'Every single candle is out — your wish is officially launched!'
          : `Tap each candle flame to blow it out (${remainingCount} left).`}
      </p>

      {/* Cake Stage */}
      <div className="relative mt-14 sm:mt-16 flex flex-col items-center justify-center rounded-3xl bg-[#120d26]/85 border border-purple-400/20 px-4 pt-20 pb-10 sm:pt-24 sm:pb-12 glow-box-blue overflow-hidden">
        {/* Ambient spotlight behind cake */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-[90px] transition-all duration-700 ${
            wishMade ? 'bg-cyan-400/35 scale-125' : 'bg-pink-500/25'
          }`}
        />

        {/* Cake illustration container */}
        <div className="relative z-10 flex flex-col items-center select-none">
          {/* Candles Row */}
          <div className="flex items-end justify-center gap-4 sm:gap-7 mb-0 relative z-20">
            {litCandles.map((isLit, index) => {
              const isSmoking = smokingIndex.includes(index);
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => blowCandle(index)}
                  aria-label={isLit ? `Blow out candle ${index + 1}` : `Candle ${index + 1} is blown out`}
                  className="group relative flex flex-col items-center justify-end min-w-[44px] pt-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 rounded-xl cursor-pointer"
                >
                  {/* Flame */}
                  {isLit && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 left-1/2 animate-flame block w-5 h-7 sm:w-6 sm:h-8 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-gradient-to-t from-orange-500 via-yellow-300 to-white group-hover:scale-125 transition-transform"
                    />
                  )}

                  {/* Smoke puff after blowing */}
                  {isSmoking && (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 left-1/2 w-5 h-5 rounded-full bg-slate-200/70 blur-[3px] animate-smoke pointer-events-none"
                    />
                  )}

                  {/* Wick */}
                  <span className="block w-0.5 h-2.5 bg-slate-300 rounded-full" />

                  {/* Candle Stick */}
                  <span
                    className={`block w-3.5 sm:w-4 h-14 sm:h-16 rounded-t-md bg-gradient-to-b ${CANDLE_COLORS[index]} border border-white/25 transition-opacity ${
                      isLit
                        ? 'opacity-100 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                        : 'opacity-55'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Top Cake Tier */}
          <div className="relative w-52 sm:w-64 h-16 sm:h-20 rounded-t-2xl bg-gradient-to-b from-fuchsia-400 via-purple-600 to-indigo-800 border-t-4 border-pink-200 shadow-[0_8px_24px_rgba(168,85,247,0.4)] overflow-hidden">
            {/* Icing drips */}
            <div className="absolute inset-x-0 top-0 flex justify-around">
              {[22, 14, 26, 16, 28, 15, 22].map((h, i) => (
                <div
                  key={i}
                  className="w-6 rounded-b-full bg-gradient-to-b from-pink-100 to-pink-300"
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>
            {/* Sprinkles */}
            <div className="absolute bottom-3 inset-x-5 flex justify-between opacity-90">
              <span className="w-2.5 h-1 rounded-full bg-cyan-300 rotate-12" />
              <span className="w-2.5 h-1 rounded-full bg-yellow-300 -rotate-12" />
              <span className="w-2.5 h-1 rounded-full bg-pink-200 rotate-45" />
              <span className="w-2.5 h-1 rounded-full bg-cyan-200 -rotate-30" />
              <span className="w-2.5 h-1 rounded-full bg-yellow-200 rotate-12" />
            </div>
          </div>

          {/* Bottom Cake Tier */}
          <div className="relative w-64 max-w-full sm:w-84 h-20 sm:h-24 -mt-1 rounded-t-xl rounded-b-lg bg-gradient-to-b from-[#2f155f] via-[#1f1042] to-[#140a2e] border-t-4 border-cyan-300 border-x border-purple-400/35 shadow-[0_14px_34px_rgba(0,0,0,0.6)] overflow-hidden flex items-center justify-center">
            {/* Cyan icing wave */}
            <div className="absolute inset-x-0 top-0 flex justify-around">
              {[18, 28, 14, 24, 16, 30, 15, 26, 18].map((h, i) => (
                <div
                  key={i}
                  className="w-5 rounded-b-full bg-gradient-to-b from-cyan-200 to-cyan-400/90"
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>
            <span className="relative z-10 mt-5 font-display font-bold text-sm sm:text-base tracking-widest text-pink-100/95">
              M MUNEEB
            </span>
          </div>

          {/* Glowing Cake Stand Plate */}
          <div className="w-72 max-w-full sm:w-96 h-4 rounded-full bg-gradient-to-r from-purple-500/50 via-cyan-300/80 to-pink-500/50 shadow-[0_6px_26px_rgba(34,211,238,0.45)]" />
        </div>

        {/* Wish Confirmation Message */}
        {wishMade && (
          <div className="relative z-10 mt-8 px-5 py-4 rounded-2xl bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-cyan-500/20 border border-cyan-300/40 animate-reveal-up">
            <p className="font-display font-bold text-xl sm:text-2xl text-white glow-blue">
              YOUR WISHES ARE ON THEIR WAY! ✨
            </p>
            <p className="mt-1 text-sm text-cyan-100/90">
              Here’s to happiness, health, success, and endless laughs ahead.
            </p>
          </div>
        )}

        {/* Controls */}
        <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
          {!wishMade ? (
            <button
              type="button"
              onClick={blowAllCandles}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl font-semibold text-sm text-slate-950 bg-gradient-to-r from-cyan-300 to-pink-300 hover:brightness-110 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
            >
              <Wind className="w-4 h-4" />
              Blow Out All Candles
            </button>
          ) : (
            <button
              type="button"
              onClick={relightCandles}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl font-semibold text-sm text-white bg-purple-600/80 hover:bg-purple-500 border border-purple-300/35 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Relight Candles
            </button>
          )}
          {!wishMade && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 px-2">
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              {remainingCount} lit
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
