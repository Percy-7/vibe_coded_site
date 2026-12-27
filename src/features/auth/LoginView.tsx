import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Moon, RotateCcw, Sun } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useFestival } from '../../contexts/FestivalContext';
import { FestivalThemeSelector } from '../festivals/FestivalThemeSelector';

interface LoginViewProps {
  onReplayStory: () => void;
}

const GENDER_OPTIONS = [
  'Female',
  'Male',
  'Non-binary',
  'Prefer not to say',
  'Other',
];

function computeAgeFromBirthday(birthdayIso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthdayIso)) return null;
  const birth = new Date(`${birthdayIso}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  if (age < 1 || age > 120) return null;
  return age;
}

export function LoginView({ onReplayStory }: LoginViewProps) {
  const {
    registerAccount,
    loginWithPassword,
    loginWithGoogle,
    signingIn,
    authError,
    clearAuthError,
  } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { activeThemeId, detectedFestival, themesEnabled } = useFestival();
  const [imgFailed, setImgFailed] = useState(false);

  const [mode, setMode] = useState<'register' | 'signin'>('register');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Account & profile fields
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [location, setLocation] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [birthday, setBirthday] = useState('');
  const [bioNote, setBioNote] = useState('');

  const activeError = localError || authError;

  const switchMode = (nextMode: 'register' | 'signin') => {
    setMode(nextMode);
    setLocalError(null);
    clearAuthError();
  };

  const handleBirthdayChange = (value: string) => {
    setBirthday(value);
    if (value && !age.trim()) {
      const derived = computeAgeFromBirthday(value);
      if (derived !== null) {
        setAge(String(derived));
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearAuthError();

    const trimmedName = name.trim();
    if (!trimmedName) {
      setLocalError('Please enter your name.');
      return;
    }

    if (mode === 'signin') {
      if (!password) {
        setLocalError('Please enter your password.');
        return;
      }
      await loginWithPassword({ name: trimmedName, password });
      return;
    }

    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }

    let parsedAge: number | null = null;
    if (age.trim()) {
      const n = Number(age);
      if (!Number.isInteger(n) || n < 1 || n > 120) {
        setLocalError('Please enter a valid age between 1 and 120.');
        return;
      }
      parsedAge = n;
    }

    await registerAccount({
      name: trimmedName,
      password,
      location: location.trim(),
      gender,
      age: parsedAge,
      birthday: birthday || null,
      bioNote: bioNote.trim(),
    });
  };

  const isLightSurface =
    theme === 'macchiato' ||
    activeThemeId === 'diwali' ||
    activeThemeId === 'navratri' ||
    activeThemeId === 'holi' ||
    activeThemeId === 'spring' ||
    activeThemeId === 'durga_puja' ||
    activeThemeId === 'ganesh_chaturthi' ||
    activeThemeId === 'raksha_bandhan' ||
    activeThemeId === 'makar_sankranti' ||
    activeThemeId === 'onam';

  return (
    <div
      className="relative min-h-screen w-full flex flex-col overflow-x-hidden"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Cozy Soft Ambient Glass Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        {!imgFailed && (
          <img
            src="/src/assets/images/signin_winter_hearth_1798274305358.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-110 blur-3xl transition-opacity duration-700"
            style={{ opacity: isLightSurface ? 0.22 : 0.28 }}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: isLightSurface
              ? 'radial-gradient(ellipse 68% 58% at 14% 18%, color-mix(in srgb, var(--warm) 22%, transparent), transparent 72%), radial-gradient(ellipse 62% 55% at 88% 80%, color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%), radial-gradient(ellipse 52% 48% at 52% 10%, rgba(255, 255, 255, 0.52), transparent 68%), color-mix(in srgb, var(--bg-canvas) 62%, transparent)'
              : 'radial-gradient(ellipse 68% 58% at 14% 18%, color-mix(in srgb, var(--warm) 18%, transparent), transparent 72%), radial-gradient(ellipse 62% 55% at 88% 80%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 70%), color-mix(in srgb, var(--bg-canvas) 68%, transparent)',
          }}
        />
        {/* Soft pillowy light orbs behind glass panels */}
        <div
          className="absolute -top-24 -left-20 h-[420px] w-[420px] rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, color-mix(in srgb, var(--warm) 28%, transparent), transparent 70%)',
          }}
        />
        <div
          className="absolute -bottom-28 right-8 h-[460px] w-[460px] rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 24%, transparent), transparent 70%)',
          }}
        />
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[320px] w-[320px] rounded-full blur-3xl"
          style={{
            background: 'radial-gradient(circle, color-mix(in srgb, var(--rose) 16%, transparent), transparent 72%)',
          }}
        />
      </div>

      {/* Frosted Glass Top Bar */}
      <header className="glass-nav sticky top-0 flex items-center justify-between px-6 md:px-10 h-16 border-b z-20">
        <span
          className="font-brand text-2xl leading-none transition-colors duration-500 whitespace-nowrap shrink-0"
          style={{
            color: activeThemeId !== 'default' ? 'var(--festival-brand)' : 'var(--text-primary)',
          }}
        >
          Kinfetti
        </span>
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {themesEnabled && <FestivalThemeSelector />}
          <button
            type="button"
            onClick={onReplayStory}
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium opacity-80 hover:opacity-100 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay story</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="glass-input h-9 w-9 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === 'macchiato' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main Split Stage */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-5 sm:px-8 md:px-10 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch relative z-10">
        {/* Left: Cozy Frosted Glass Auth Card */}
        <section className="lg:col-span-6 flex">
          <div className="glass-panel w-full rounded-[28px] p-6 sm:p-9 flex flex-col justify-center animate-slide-enter">
            <p className="text-xs font-medium tracking-wide" style={{ color: 'var(--warm)' }}>
              {detectedFestival && activeThemeId !== 'default'
                ? detectedFestival.greeting
                : mode === 'register'
                  ? 'Welcome to your cozy circle'
                  : 'Welcome back'}
            </p>
            <h1
              className="mt-2 font-display font-semibold tracking-tight text-balance leading-[1.14]"
              style={{ fontSize: 'clamp(1.8rem, 2.7vw, 2.45rem)' }}
            >
              {mode === 'register'
                ? 'Tell us a little about yourself.'
                : 'Sign in to your circle.'}
            </h1>
            <p
              className="mt-2.5 text-sm leading-relaxed max-w-md"
              style={{ color: 'var(--text-secondary)' }}
            >
              {mode === 'register'
                ? 'Create your personal profile to keep loved ones close, receive gentle reminders, and craft 3D diorama gifts.'
                : 'Enter your name and password to pick up right where you left off.'}
            </p>

            {/* Recessed Frosted Mode Toggle */}
            <div
              className="glass-track mt-6 inline-flex w-fit rounded-2xl p-1 gap-1"
              role="tablist"
              aria-label="Account mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                style={
                  mode === 'register'
                    ? {
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-contrast)',
                        boxShadow:
                          '0 6px 16px -4px color-mix(in srgb, var(--accent) 42%, transparent)',
                      }
                    : { color: 'var(--text-secondary)' }
                }
              >
                Create profile
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => switchMode('signin')}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                style={
                  mode === 'signin'
                    ? {
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-contrast)',
                        boxShadow:
                          '0 6px 16px -4px color-mix(in srgb, var(--accent) 42%, transparent)',
                      }
                    : { color: 'var(--text-secondary)' }
                }
              >
                Sign in
              </button>
            </div>

            {activeError && (
              <div
                className="mt-5 rounded-2xl border px-4 py-3 text-sm flex items-start justify-between gap-3"
                style={{
                  borderColor: 'color-mix(in srgb, var(--danger) 55%, transparent)',
                  backgroundColor: 'color-mix(in srgb, var(--danger) 10%, var(--bg-elevated))',
                  color: 'var(--text-primary)',
                }}
                role="alert"
              >
                <span>{activeError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setLocalError(null);
                    clearAuthError();
                  }}
                  className="text-xs underline shrink-0 cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Dismiss
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Name *
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    autoComplete={mode === 'register' ? 'name' : 'username'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    maxLength={60}
                    className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium mb-1.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete={
                        mode === 'register' ? 'new-password' : 'current-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === 'register' ? 'At least 8 characters' : 'Your password'
                      }
                      maxLength={128}
                      className="glass-input w-full rounded-2xl pl-3.5 pr-10 py-2.5 text-sm outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 cursor-pointer opacity-70 hover:opacity-100 transition-opacity"
                      style={{ color: 'var(--text-secondary)' }}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {mode === 'register' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="auth-location"
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Location
                      </label>
                      <input
                        id="auth-location"
                        type="text"
                        autoComplete="address-level2"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="City, Country"
                        maxLength={80}
                        className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-gender"
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Gender
                      </label>
                      <select
                        id="auth-gender"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none"
                      >
                        <option
                          value=""
                          style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
                        >
                          Select gender
                        </option>
                        {GENDER_OPTIONS.map((opt) => (
                          <option
                            key={opt}
                            value={opt}
                            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
                          >
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="auth-birthday"
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Birthday
                      </label>
                      <input
                        id="auth-birthday"
                        type="date"
                        value={birthday}
                        onChange={(e) => handleBirthdayChange(e.target.value)}
                        max={new Date().toISOString().slice(0, 10)}
                        className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="auth-age"
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Age
                      </label>
                      <input
                        id="auth-age"
                        type="number"
                        min={1}
                        max={120}
                        inputMode="numeric"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="Your age"
                        className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-bio"
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Short bio or note
                    </label>
                    <textarea
                      id="auth-bio"
                      rows={2}
                      value={bioNote}
                      onChange={(e) => setBioNote(e.target.value)}
                      placeholder="A quick note about you or the people you want to stay close to"
                      maxLength={240}
                      className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none resize-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="w-full flex items-center justify-center px-6 py-3.5 rounded-2xl font-semibold text-sm transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                style={{
                  background:
                    'linear-gradient(135deg, var(--accent) 0%, color-mix(in srgb, var(--accent) 82%, var(--warm)) 100%)',
                  color: 'var(--accent-contrast)',
                  boxShadow:
                    '0 12px 26px -10px color-mix(in srgb, var(--accent) 55%, transparent), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
                }}
              >
                {signingIn
                  ? mode === 'register'
                    ? 'Creating your profile...'
                    : 'Signing in...'
                  : mode === 'register'
                    ? 'Continue to Kinfetti'
                    : 'Sign in & continue'}
              </button>

              <div className="flex items-center gap-3" aria-hidden="true">
                <div className="h-px flex-1" style={{ backgroundColor: 'var(--border-hairline)' }} />
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>or</span>
                <div className="h-px flex-1" style={{ backgroundColor: 'var(--border-hairline)' }} />
              </div>

              <button
                type="button"
                disabled={signingIn}
                onClick={() => void loginWithGoogle()}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-semibold text-sm disabled:opacity-60 cursor-pointer"
                style={{
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--text-primary)',
                  backgroundColor: 'var(--bg-surface, transparent)',
                }}
              >
                Continue with Google
              </button>

              <p className="text-xs leading-relaxed text-center" style={{ color: 'var(--text-muted)' }}>
                Your profile, circle, check-in notes, and crafted 3D gifts stay private to your account.
              </p>
            </form>
          </div>
        </section>

        {/* Right: Framed Handcrafted Diorama with Floating Glass Caption */}
        <section className="lg:col-span-6 flex">
          <div
            className="relative w-full overflow-hidden rounded-[28px] min-h-[340px] lg:min-h-[540px] flex items-end p-5 sm:p-7"
            style={{
              backgroundColor: '#1b1917',
              border: '1px solid color-mix(in srgb, #ffffff 30%, var(--border-hairline))',
              boxShadow: '0 28px 64px -24px rgba(18, 22, 34, 0.34)',
            }}
          >
            {imgFailed ? (
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(245,169,127,0.32), rgba(238,212,159,0.12) 45%, #1b1917 100%)',
                }}
              />
            ) : (
              <img
                src="/src/assets/images/signin_winter_hearth_1798274305358.jpg"
                alt="Handcrafted miniature diorama featuring a glowing campfire, evergreen tree, cozy armchair, open book, and wrapped presents"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover animate-gentle-float"
              />
            )}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(20,18,16,0.06) 0%, rgba(20,18,16,0.12) 55%, rgba(20,18,16,0.46) 100%)',
              }}
            />
            <div className="glass-caption relative z-10 w-full rounded-[20px] p-5 sm:p-6">
              <p className="font-display italic text-lg md:text-xl text-[#faf0ea] leading-snug text-balance">
                “Because sometimes, the smallest gesture means the most.”
              </p>
              <p className="mt-2 text-xs text-[#e5d8ce]">
                All-Occasion Collection
                <span aria-hidden="true"> · </span>
                3D Diorama Gift Studio
                <span aria-hidden="true"> · </span>
                Forgiving Streaks
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
