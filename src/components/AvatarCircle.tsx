import { useTheme } from '../contexts/ThemeContext';
import { getAvatarHex } from '../shared/palette';

interface AvatarCircleProps {
  name: string;
  colorKey: string;
  size?: 'sm' | 'md' | 'lg';
}

export function AvatarCircle({ name, colorKey, size = 'md' }: AvatarCircleProps) {
  const { theme } = useTheme();
  const bg = getAvatarHex(colorKey, theme);
  const strokeColor = theme === 'macchiato' ? '#1f232b' : '#232634';

  const dims =
    size === 'sm'
      ? 'h-8 w-8'
      : size === 'lg'
        ? 'h-12 w-12'
        : 'h-10 w-10';

  return (
    <div
      className={`${dims} rounded-full shrink-0 flex items-center justify-center select-none overflow-hidden`}
      style={{ backgroundColor: bg }}
      role="img"
      aria-label={name ? `${name} avatar` : 'Cat avatar'}
      title={name || undefined}
    >
      <svg
        viewBox="0 0 64 64"
        className="w-[82%] h-[82%] block"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left & right ears */}
        <path
          d="M15 30 L12 12 L27 21 Z"
          fill="#fffdf9"
          stroke={strokeColor}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M49 30 L52 12 L37 21 Z"
          fill="#fffdf9"
          stroke={strokeColor}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Soft pink inner ears */}
        <path d="M17.5 26 L16 17.5 L24 22.5 Z" fill="#f5bde6" />
        <path d="M46.5 26 L48 17.5 L40 22.5 Z" fill="#f5bde6" />

        {/* Rounded cozy cat head */}
        <ellipse
          cx="32"
          cy="36"
          rx="20"
          ry="17"
          fill="#fffdf9"
          stroke={strokeColor}
          strokeWidth="2.8"
        />

        {/* Rosy cheeks */}
        <ellipse cx="20.5" cy="40" rx="3.4" ry="2" fill="#f5bde6" opacity="0.7" />
        <ellipse cx="43.5" cy="40" rx="3.4" ry="2" fill="#f5bde6" opacity="0.7" />

        {/* Eyes */}
        <circle cx="24" cy="34" r="2.7" fill={strokeColor} />
        <circle cx="40" cy="34" r="2.7" fill={strokeColor} />
        <circle cx="24.9" cy="33" r="0.9" fill="#ffffff" />
        <circle cx="40.9" cy="33" r="0.9" fill="#ffffff" />

        {/* Little nose */}
        <path
          d="M29.5 38.2 Q32 37 34.5 38.2 L32 41 Z"
          fill="#ee99a0"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Sweet 'w' smile */}
        <path
          d="M27.5 42.5 Q29.7 45.2 32 42.5 Q34.3 45.2 36.5 42.5"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Whiskers */}
        <path
          d="M15 37 L7.5 35.5 M15.5 40.5 L8 42"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M49 37 L56.5 35.5 M48.5 40.5 L56 42"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
