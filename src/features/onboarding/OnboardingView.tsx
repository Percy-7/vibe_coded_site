import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

export const ONBOARDING_STORAGE_KEY = 'cozy_connection_onboarding_done';

export function hasCompletedOnboarding(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markOnboardingCompleted(): void {
  try {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
  } catch {
    // ignore
  }
}

interface SlideDef {
  id: number;
  chapter: string;
  heading: string;
  supporting: string;
  emotionalLine?: string;
  image: string;
  alt: string;
  accent: string;
}

const SLIDES: SlideDef[] = [
  {
    id: 1,
    chapter: 'Chapter 1 · The Growing Distance',
    heading: 'Life is getting busier, and the people we love are slowly becoming distant.',
    supporting:
      'We are constantly chasing our daily responsibilities, often forgetting to make time for the people who matter.',
    image: '/src/assets/images/onboarding_distance_1798274301952.jpg',
    alt: 'Two close friends walking apart along a quiet twilight street surrounded by drifting calendar pages',
    accent: '#f5a97f',
  },
  {
    id: 2,
    chapter: 'Chapter 2 · The Forgotten Connections',
    heading: 'Days turn into weeks, and even a simple check-in becomes easy to forget.',
    supporting:
      'Sometimes, all someone needs is a simple message asking how their day went.',
    image: '/src/assets/images/onboarding_forgotten_1798274303754.jpg',
    alt: 'A quiet winter desk at dusk with a drifting calendar, teacup, and softly glowing phone',
    accent: '#b7bdf8',
  },
  {
    id: 3,
    chapter: "Chapter 3 · Distance Isn't Always Physical",
    heading: "Sometimes, the biggest distance isn't measured in miles, but in messages never sent.",
    supporting:
      'Even people living close to us can slowly become emotionally distant when communication disappears.',
    image: '/src/assets/images/onboarding_emotional_gap_1798274303750.jpg',
    alt: 'Two loved ones sitting on opposite ends of a cozy sofa separated by a gentle veil of twilight mist',
    accent: '#7dc4e4',
  },
  {
    id: 4,
    chapter: 'Chapter 4 · Small Gestures Matter',
    heading: 'A little message, a thoughtful gift, or a small moment can make someone feel remembered.',
    supporting:
      'Strong relationships are built through little things we do consistently.',
    image: '/src/assets/images/onboarding_small_gestures_1798274303766.jpg',
    alt: 'Warm hands gently holding a miniature glowing wooden diorama gift tied with peach and mauve ribbons',
    accent: '#f5a97f',
  },
  {
    id: 5,
    chapter: 'Chapter 5 · Reconnect',
    heading: 'Reconnect with the people who matter. Make every little moment count.',
    supporting:
      'Celebrate connections through thoughtful reminders, personalised digital gifts, and shared experiences.',
    emotionalLine: 'Because staying close should never feel like a task.',
    image: '/src/assets/images/onboarding_reunion_1798274305232.jpg',
    alt: 'Friends and family smiling together inside a cozy winter cottage around a glowing decorated tree',
    accent: '#a6da95',
  },
];

const SNOWFLAKES = Array.from({ length: 14 }, (_, i) => ({
  left: `${6 + ((i * 7.3) % 88)}%`,
  delay: `${(i * 1.4) % 9}s`,
  duration: `${13 + (i % 5) * 3}s`,
  size: `${3 + (i % 3)}px`,
}));

interface OnboardingViewProps {
  onFinish: () => void;
}

export function OnboardingView({ onFinish }: OnboardingViewProps) {
  const [index, setIndex] = useState(0);
  const [imageError, setImageError] = useState<Record<number, boolean>>({});
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const handleComplete = () => {
    markOnboardingCompleted();
    onFinish();
  };

  const handleContinue = () => {
    if (isLast) {
      handleComplete();
    } else {
      setIndex((prev) => Math.min(SLIDES.length - 1, prev + 1));
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleContinue();
      } else if (e.key === 'ArrowLeft' && index > 0) {
        setIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between"
      style={{ backgroundColor: '#141210', color: '#f2ebe2' }}
    >
      {/* Full-bleed cross-fading storybook illustration backdrop */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        {SLIDES.map((item, i) => {
          const active = i === index;
          const failed = imageError[item.id];
          return (
            <div
              key={item.id}
              className="absolute inset-0 transition-opacity duration-700 ease-out"
              style={{ opacity: active ? 1 : 0 }}
            >
              {failed ? (
                <div
                  className="w-full h-full"
                  style={{
                    background: `radial-gradient(circle at 65% 35%, ${item.accent}33, #221f1c 55%, #141210 100%)`,
                  }}
                />
              ) : (
                <img
                  src={item.image}
                  alt={item.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError((prev) => ({ ...prev, [item.id]: true }))}
                  className="w-full h-full object-cover animate-gentle-drift"
                />
              )}
            </div>
          );
        })}

        {/* Measured readability scrim preserving warm evening hearth mood */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(20,18,16,0.54) 0%, rgba(20,18,16,0.22) 38%, rgba(20,18,16,0.82) 78%, rgba(20,18,16,0.95) 100%)',
          }}
        />

        {/* Delicate drifting winter dust */}
        {SNOWFLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="absolute top-0 rounded-full bg-white/45 animate-snow pointer-events-none"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          />
        ))}
      </div>

      {/* Top quiet brand header */}
      <div className="relative z-10 flex items-center justify-between px-6 md:px-12 pt-7">
        <span className="font-brand text-2xl leading-none text-[#f2ebe2]">
          Kinfetti
        </span>
        <span className="text-xs text-[#d8cdc0]/85 font-mono-tabular">
          {index + 1} / {SLIDES.length}
        </span>
      </div>

      {/* Emotional storytelling copy anchored cleanly at lower third */}
      <div className="relative z-10 w-full max-w-[1160px] mx-auto px-6 md:px-12 pb-10 md:pb-14 pt-20">
        <div key={slide.id} className="max-w-3xl animate-slide-enter">
          <p className="text-sm font-medium mb-3" style={{ color: slide.accent }}>
            {slide.chapter}
          </p>
          <h1
            className="font-display font-semibold tracking-tight text-balance leading-[1.15]"
            style={{
              fontSize: 'clamp(1.95rem, 3.8vw, 3.35rem)',
              color: '#faf5ef',
            }}
          >
            {slide.heading}
          </h1>
          <p className="mt-4 text-base md:text-lg leading-relaxed max-w-2xl text-[#d8cdc0]">
            {slide.supporting}
          </p>
          {slide.emotionalLine && (
            <p
              className="mt-4 font-display italic text-lg md:text-xl"
              style={{ color: '#f4dbd6' }}
            >
              “{slide.emotionalLine}”
            </p>
          )}
        </div>

        {/* Navigation footer with 5 circular progress indicators */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
          <div
            className="flex items-center gap-3"
            role="tablist"
            aria-label="Story progress"
          >
            {SLIDES.map((s, i) => {
              const active = i === index;
              const visited = i < index;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className="rounded-full transition-all duration-300 cursor-pointer"
                  style={{
                    width: active ? '28px' : '10px',
                    height: '10px',
                    backgroundColor: active
                      ? slide.accent
                      : visited
                        ? '#f2ebe2'
                        : 'rgba(242, 235, 226, 0.35)',
                  }}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            {!isLast && (
              <button
                type="button"
                onClick={handleComplete}
                className="px-5 py-2.5 text-sm font-medium rounded-full text-[#f2ebe2]/85 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Skip
              </button>
            )}
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold rounded-full transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
              style={{
                backgroundColor: slide.accent,
                color: '#1a1613',
              }}
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
