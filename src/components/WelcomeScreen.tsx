import { useState } from 'react';
import { HERO_BACKDROP_SRC, MUNEEB_PHOTO_SRC } from '../data/memories';
import { birthdayAudio } from '../utils/birthdayAudio';

interface WelcomeScreenProps {
  onOpen: () => void;
  onCelebrateStart: () => void;
}

export function WelcomeScreen({ onOpen, onCelebrateStart }: WelcomeScreenProps) {
  const [opening, setOpening] = useState(false);

  const handleTriggerOpen = () => {
    if (opening) return;
    setOpening(true);
    // Start audio and explode fireworks immediately inside the tap/click gesture
    birthdayAudio.playGiftOpenSfx();
    birthdayAudio.startMusic(true);
    onCelebrateStart();
    window.setTimeout(() => {
      onOpen();
    }, 900);
  };

  return (
    <section
      className={`relative min-h-[100dvh] flex flex-col items-center justify-center px-5 py-14 overflow-hidden transition-opacity duration-500 ${
        opening ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
      style={{ transition: 'opacity 0.5s ease, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      {/* Atmospheric background glow & subtle fireworks image */}
      <div aria-hidden="true" className="absolute inset-0 z-0">
        <img
          src={HERO_BACKDROP_SRC}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-20 mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#090714]/90 via-[#120a2a]/75 to-[#090714]" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-purple-600/20 blur-[110px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[340px] h-[340px] rounded-full bg-cyan-500/15 blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto">
        <div className="mb-5 p-1 rounded-full bg-gradient-to-tr from-pink-500 via-purple-400 to-cyan-300 glow-box-pink">
          <img
            src={MUNEEB_PHOTO_SRC}
            alt="M MUNEEB"
            referrerPolicy="no-referrer"
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover object-[50%_48%] border-2 border-[#090714]"
          />
        </div>

        <p className="text-sm sm:text-base font-medium tracking-wide text-cyan-300/95 mb-3">
          Special delivery · Just for you
        </p>

        <h1 className="font-display font-extrabold text-[clamp(2.35rem,7.5vw,4.6rem)] leading-[1.05] tracking-tight text-white glow-title text-balance">
          HEY{' '}
          <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-300 bg-clip-text text-transparent animate-gradient-text">
            M MUNEEB!
          </span>{' '}
          <span aria-hidden="true">😎</span>
        </h1>

        <p className="mt-4 text-lg sm:text-xl text-slate-200/90 max-w-md leading-relaxed">
          Someone special has a birthday today!
        </p>

        {/* Large interactive animated birthday gift box */}
        <button
          type="button"
          onClick={handleTriggerOpen}
          aria-label="Tap the birthday gift box to open your surprise"
          className="group relative mt-12 mb-10 flex items-center justify-center w-52 h-52 sm:w-64 sm:h-64 focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/70 rounded-3xl cursor-pointer select-none"
        >
          {/* Ambient neon halo underneath box */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-4 bottom-2 h-12 rounded-full blur-2xl transition-all duration-500 ${
              opening
                ? 'bg-cyan-400/60 scale-125'
                : 'bg-pink-500/45 group-hover:bg-purple-500/65 group-hover:scale-110'
            }`}
          />

          {/* Surprise sparkles & celebration shockwave when opened */}
          {opening && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border-4 border-cyan-300/80 shadow-[0_0_55px_rgba(236,72,153,0.9)] animate-ping z-10"
              />
              <div
                aria-hidden="true"
                className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-display font-extrabold text-xl sm:text-2xl tracking-wider text-yellow-200 glow-pink animate-burst-out pointer-events-none z-30"
              >
                🎆 BOOM! 🎉
              </div>
              <div
                aria-hidden="true"
                className="absolute top-6 left-1/2 -translate-x-1/2 text-5xl sm:text-6xl animate-burst-out pointer-events-none z-20"
              >
                🥳
              </div>
            </>
          )}

          <div
            className={`relative w-36 h-36 sm:w-44 sm:h-44 ${
              opening ? '' : 'animate-gift-wobble group-hover:scale-105 transition-transform duration-200'
            }`}
          >
            {/* Gift Lid + Bow */}
            <div
              className={`relative z-20 ${opening ? 'animate-lid-fly' : ''}`}
              style={{ transformOrigin: 'right bottom' }}
            >
              {/* Bow loops */}
              <div className="flex justify-center items-end -mb-1">
                <div className="w-9 h-7 sm:w-11 sm:h-8 rounded-full border-[6px] border-cyan-300 -rotate-[22deg] -mr-2 bg-cyan-400/20 shadow-[0_0_16px_rgba(34,211,238,0.65)]" />
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-yellow-300 z-10 shadow-[0_0_14px_rgba(253,224,71,0.85)]" />
                <div className="w-9 h-7 sm:w-11 sm:h-8 rounded-full border-[6px] border-cyan-300 rotate-[22deg] -ml-2 bg-cyan-400/20 shadow-[0_0_16px_rgba(34,211,238,0.65)]" />
              </div>

              {/* Lid rectangle */}
              <div className="relative h-9 sm:h-11 w-[108%] -ml-[4%] rounded-xl bg-gradient-to-r from-pink-500 via-purple-500 to-fuchsia-500 border border-white/25 shadow-[0_8px_24px_rgba(236,72,153,0.45)] flex justify-center overflow-hidden">
                <div className="w-7 sm:w-8 h-full bg-gradient-to-b from-yellow-200 via-cyan-300 to-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.75)]" />
              </div>
            </div>

            {/* Gift Base */}
            <div className="relative z-10 -mt-1 h-24 sm:h-28 w-full rounded-b-2xl rounded-t-md bg-gradient-to-br from-[#2a1252] via-[#1c0f3f] to-[#12092a] border-2 border-pink-400/60 shadow-[0_18px_45px_rgba(168,85,247,0.5)] flex justify-center overflow-hidden">
              {/* Decorative neon stripe sheen */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(236,72,153,0.38),transparent_55%),radial-gradient(circle_at_80%_75%,rgba(34,211,238,0.32),transparent_55%)]" />
              {/* Vertical ribbon */}
              <div className="relative w-7 sm:w-8 h-full bg-gradient-to-b from-cyan-300 via-pink-400 to-purple-400 shadow-[0_0_18px_rgba(236,72,153,0.6)]" />
              {/* Subtle horizontal ribbon */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-4 bg-gradient-to-r from-purple-400/40 via-cyan-300/60 to-pink-400/40" />
            </div>
          </div>
        </button>

        {/* Primary interactive button */}
        <button
          type="button"
          onClick={handleTriggerOpen}
          disabled={opening}
          className="inline-flex items-center justify-center gap-2.5 min-h-[54px] px-8 py-3.5 rounded-2xl font-display font-bold text-base sm:text-lg tracking-wide text-slate-950 bg-gradient-to-r from-pink-400 via-fuchsia-300 to-cyan-300 hover:brightness-110 active:scale-[0.97] transition-all duration-150 glow-box-pink cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 disabled:opacity-75 whitespace-nowrap"
        >
          <span>OPEN YOUR SURPRISE 🎁</span>
        </button>

        <p className="mt-5 text-xs sm:text-sm text-slate-400">
          Tap the gift box or button · Turn your sound on 🔊
        </p>
        <p className="mt-3 text-xs text-slate-400/90">
          Developed by{' '}
          <span className="font-semibold bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-300 bg-clip-text text-transparent">
            Abdullah Cheema
          </span>
        </p>
      </div>
    </section>
  );
}
