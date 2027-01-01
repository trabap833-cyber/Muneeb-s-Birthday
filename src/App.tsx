import { useCallback, useEffect, useRef, useState } from 'react';
import { PartyPopper, Volume2, VolumeX, Heart, Sparkles } from 'lucide-react';
import { ConfettiCanvas, type ConfettiHandle } from './components/ConfettiCanvas';
import { FloatingBalloons } from './components/FloatingBalloons';
import { WelcomeScreen } from './components/WelcomeScreen';
import { InteractiveCake } from './components/InteractiveCake';
import { PhotoGallery } from './components/PhotoGallery';
import { FinalSurprise } from './components/FinalSurprise';
import { FUNNY_MESSAGES, HERO_BACKDROP_SRC, MUNEEB_PHOTO_SRC } from './data/memories';
import { birthdayAudio } from './utils/birthdayAudio';

const STICKERS = ['🎂', '🥳', '😎', '🎈', '🔥', '🎁'];

const MESSAGE_ACCENT = {
  pink: 'border-pink-400/25 hover:border-pink-400/60 from-pink-500/12 to-transparent',
  purple: 'border-purple-400/25 hover:border-purple-400/60 from-purple-500/12 to-transparent',
  blue: 'border-cyan-400/25 hover:border-cyan-400/60 from-cyan-500/12 to-transparent',
};

export default function App() {
  const [opened, setOpened] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [cheeredIds, setCheeredIds] = useState<Record<string, boolean>>({});
  const confettiRef = useRef<ConfettiHandle | null>(null);

  // Ensure music stops cleanly on unmount
  useEffect(() => {
    return () => {
      birthdayAudio.stopMusic();
    };
  }, []);

  const handleSurpriseCelebrateStart = useCallback(() => {
    confettiRef.current?.surpriseCelebration();
  }, []);

  const handleOpenSurprise = useCallback(() => {
    setOpened(true);
    birthdayAudio.startMusic(false);
    setIsMuted(birthdayAudio.getMuted());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleToggleMusic = useCallback(() => {
    const mutedNow = birthdayAudio.toggleMute();
    setIsMuted(mutedNow);
  }, []);

  const handleTriggerFireworks = useCallback(() => {
    confettiRef.current?.grandFinale();
  }, []);

  const handleAllCandlesBlown = useCallback(() => {
    confettiRef.current?.grandFinale();
  }, []);

  const handleReplay = useCallback(() => {
    birthdayAudio.stopMusic(true);
    setOpened(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleCheerMessage = (id: string) => {
    setCheeredIds((prev) => ({ ...prev, [id]: true }));
    confettiRef.current?.burstConfetti(34, 0.5, 0.52);
  };

  return (
    <div className="relative min-h-screen bg-[#090714] text-slate-100 overflow-x-hidden">
      {/* Persistent celebration effects */}
      <FloatingBalloons />
      <ConfettiCanvas ref={confettiRef} continuous={opened} />

      {!opened ? (
        <main className="relative z-10">
          <WelcomeScreen
            onOpen={handleOpenSurprise}
            onCelebrateStart={handleSurpriseCelebrateStart}
          />
        </main>
      ) : (
        <div className="relative z-10">
          {/* Compact 3-zone sticky top bar (56px height keeps mobile sticky chrome < 10%) */}
          <header className="sticky top-0 z-40 h-14 px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8 bg-[#090714]/82 backdrop-blur-md border-b border-white/10">
            <a
              href="#top"
              className="font-display font-extrabold text-base sm:text-lg tracking-tight bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-300 bg-clip-text text-transparent whitespace-nowrap shrink-0"
            >
              M MUNEEB
            </a>

            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
              <a
                href="#messages"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Messages
              </a>
              <a
                href="#gallery"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Gallery
              </a>
              <a
                href="#letter"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Best Friend
              </a>
              <a
                href="#cake"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Cake
              </a>
            </nav>

            <button
              type="button"
              onClick={handleToggleMusic}
              aria-label={isMuted ? 'Unmute birthday music' : 'Mute birthday music'}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 bg-white/8 hover:bg-white/15 border-white/15 text-white"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-rose-300" />
                  <span>Unmute</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-cyan-300" />
                  <span>Music On</span>
                </>
              )}
            </button>
          </header>

          <main id="top">
            {/* Section 3: Birthday Celebration Hero */}
            <section className="relative min-h-[calc(100dvh-56px)] flex flex-col items-center justify-center px-5 py-16 sm:py-24 text-center overflow-hidden">
              <div aria-hidden="true" className="absolute inset-0 z-0">
                <img
                  src={HERO_BACKDROP_SRC}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#090714]/70 via-[#090714]/65 to-[#090714]" />
                <div className="absolute top-1/3 left-1/4 w-[380px] h-[380px] rounded-full bg-pink-600/20 blur-[110px]" />
                <div className="absolute bottom-1/3 right-1/4 w-[380px] h-[380px] rounded-full bg-cyan-500/20 blur-[110px]" />
              </div>

              <div className="relative z-10 max-w-4xl mx-auto animate-reveal-up">
                {/* Floating funny sticker strip */}
                <div
                  aria-hidden="true"
                  className="flex items-center justify-center gap-3 sm:gap-5 text-2xl sm:text-3xl mb-6"
                >
                  {STICKERS.map((sticker, i) => (
                    <span
                      key={sticker}
                      className="inline-block animate-gentle-float"
                      style={{ animationDelay: `${i * 0.25}s` }}
                    >
                      {sticker}
                    </span>
                  ))}
                </div>

                <h1 className="font-display font-extrabold text-[clamp(2.4rem,8vw,5.4rem)] leading-[1.03] tracking-tight text-white glow-title text-balance">
                  HAPPY BIRTHDAY{' '}
                  <span className="block sm:inline bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-300 bg-clip-text text-transparent animate-gradient-text">
                    M MUNEEB!
                  </span>{' '}
                  <span aria-hidden="true">🎂</span>
                </h1>

                <p className="mt-5 text-lg sm:text-xl text-slate-200 max-w-2xl mx-auto leading-relaxed">
                  Today is officially all about you — zero stress, maximum laughs, unlimited cake, and legendary vibes!
                </p>

                {/* M MUNEEB glowing portrait centerpiece */}
                <div className="mt-9 mb-8 flex justify-center">
                  <div className="relative p-1.5 rounded-full bg-gradient-to-tr from-pink-500 via-purple-400 to-cyan-300 glow-box-pink">
                    <img
                      src={MUNEEB_PHOTO_SRC}
                      alt="M MUNEEB"
                      referrerPolicy="no-referrer"
                      className="w-36 h-36 sm:w-44 sm:h-44 rounded-full object-cover object-[50%_48%] border-4 border-[#090714]"
                    />
                  </div>
                </div>

                {/* Animated Mini Birthday Cake Centerpiece */}
                <div
                  aria-hidden="true"
                  className="mt-10 mb-9 inline-flex flex-col items-center animate-gentle-float"
                >
                  <div className="flex items-end gap-3 mb-0.5">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="relative flex flex-col items-center">
                        <span className="w-3.5 h-5 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-gradient-to-t from-orange-500 via-yellow-300 to-white animate-flame absolute -top-5 left-1/2" />
                        <span className="w-2.5 h-8 rounded-t bg-gradient-to-b from-cyan-300 to-pink-500 border border-white/25" />
                      </div>
                    ))}
                  </div>
                  <div className="w-28 h-8 rounded-t-xl bg-gradient-to-b from-pink-300 to-fuchsia-600 border-t-2 border-white/60 shadow-lg" />
                  <div className="w-36 h-10 -mt-0.5 rounded-t-lg rounded-b-md bg-gradient-to-b from-purple-700 to-indigo-950 border-t-2 border-cyan-300 shadow-[0_12px_30px_rgba(168,85,247,0.45)]" />
                  <div className="w-44 h-2.5 rounded-full bg-gradient-to-r from-pink-400 via-cyan-300 to-purple-400 opacity-85" />
                </div>

                {/* Primary Hero Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
                  <button
                    type="button"
                    onClick={handleTriggerFireworks}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[52px] px-7 py-3 rounded-2xl font-display font-bold text-base text-slate-950 bg-gradient-to-r from-pink-400 via-fuchsia-300 to-cyan-300 hover:brightness-110 active:scale-[0.97] transition-all glow-box-pink cursor-pointer whitespace-nowrap"
                  >
                    <PartyPopper className="w-5 h-5" />
                    Pop Confetti & Fireworks
                  </button>
                  <a
                    href="#cake"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[52px] px-7 py-3 rounded-2xl font-semibold text-base text-white bg-white/10 hover:bg-white/18 border border-white/20 active:scale-[0.97] transition-all whitespace-nowrap"
                  >
                    <Sparkles className="w-5 h-5 text-cyan-300" />
                    Jump to Make a Wish
                  </a>
                </div>
              </div>
            </section>

            {/* Section 4: Funny Best Friend Messages */}
            <section
              id="messages"
              className="relative py-20 sm:py-28 px-5 sm:px-8 max-w-6xl mx-auto"
            >
              <div className="text-center max-w-3xl mx-auto mb-14">
                <p className="text-sm font-medium text-pink-300 mb-2">
                  Friendly Roast · 100% Love
                </p>
                <h2 className="font-display font-extrabold text-[clamp(1.85rem,4.5vw,3.1rem)] leading-tight text-white text-balance glow-title">
                  OFFICIALLY OLDER, BUT NOT WISER! 😂
                </h2>
                <p className="mt-3 text-base text-slate-300">
                  Tap any card for an instant confetti cheer.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {FUNNY_MESSAGES.map((msg, idx) => {
                  const isCheered = !!cheeredIds[msg.id];
                  return (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => handleCheerMessage(msg.id)}
                      style={{ animationDelay: `${idx * 70}ms` }}
                      className={`group text-left rounded-3xl bg-gradient-to-br bg-[#120d26]/90 border p-6 sm:p-7 flex flex-col justify-between min-h-[210px] transition-all duration-200 hover:-translate-y-1.5 active:scale-[0.98] cursor-pointer animate-reveal-up focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${MESSAGE_ACCENT[msg.accent]}`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span aria-hidden="true" className="text-4xl group-hover:scale-110 transition-transform">
                            {msg.emoji}
                          </span>
                          <span className="text-xs font-medium text-slate-400 tabular-nums">
                            0{idx + 1}
                          </span>
                        </div>
                        <p className="font-display font-bold text-lg sm:text-xl leading-snug text-white">
                          {msg.text}
                        </p>
                      </div>
                      <p className="mt-4 text-sm text-cyan-200/85">
                        {isCheered ? 'Haha, approved! 🎉' : msg.punchline}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Section 5: Photo Gallery & Memories */}
            <PhotoGallery />

            {/* Section 6: Special Emotional Best Friend Message */}
            <section
              id="letter"
              className="relative py-20 sm:py-28 px-5 sm:px-8 max-w-4xl mx-auto"
            >
              <div className="relative rounded-[2rem] bg-gradient-to-br from-[#1d113b] via-[#120d26] to-[#111936] border border-pink-400/35 p-7 sm:p-12 md:p-14 text-center glow-box-pink overflow-hidden">
                {/* Soft inner ambient glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-pink-500/20 blur-[90px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-400/18 blur-[90px]"
                />

                <div className="relative z-10">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-pink-500/20 border border-pink-400/35 mb-6">
                    <Heart className="w-7 h-7 text-pink-400 fill-pink-400" />
                  </div>

                  <p className="text-sm font-medium text-pink-300 mb-2">
                    From Your Best Friend
                  </p>
                  <h2 className="font-display font-extrabold text-[clamp(1.8rem,4.4vw,2.9rem)] leading-tight text-white text-balance glow-pink">
                    TO MY CRAZY BEST FRIEND ❤️
                  </h2>

                  <p className="mt-7 text-base sm:text-xl leading-[1.8] text-slate-100/95 max-w-2xl mx-auto">
                    Happy Birthday, M MUNEEB! You are not just a friend, you are one of the best parts of life. Thank you for all the laughter, crazy moments and unforgettable memories. May your life always be filled with happiness, success, good health and endless blessings. Stay crazy, stay happy and keep shining. Our friendship is forever! ❤️
                  </p>

                  <div className="mt-8 pt-6 border-t border-white/10 text-sm font-medium text-cyan-200">
                    Cheers to many more wild adventures together 🥂
                  </div>
                </div>
              </div>
            </section>

            {/* Section 7: Interactive Birthday Cake */}
            <InteractiveCake onAllCandlesBlown={handleAllCandlesBlown} />

            {/* Section 8: Final Surprise */}
            <FinalSurprise
              onReplay={handleReplay}
              onFireworks={handleTriggerFireworks}
            />
          </main>
        </div>
      )}
    </div>
  );
}
