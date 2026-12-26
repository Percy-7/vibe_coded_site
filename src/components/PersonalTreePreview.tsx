/**
 * Modular Personal Tree representation (Phase 4 foundation).
 * Visual growth responds smoothly to crafted gifts count so future gift-receiving
 * mechanics can plug directly into the same ornament/branch slots.
 */
interface PersonalTreePreviewProps {
  giftCount: number;
  connectionsCount: number;
  onCraftGift: () => void;
}

const ORNAMENT_COLORS = [
  '#f5a97f',
  '#f4dbd6',
  '#ed8796',
  '#eed49f',
  '#7dc4e4',
  '#f5bde6',
  '#a6da95',
  '#ee99a0',
];

const ORNAMENT_POSITIONS: Array<[number, number]> = [
  [120, 96],
  [98, 128],
  [142, 130],
  [112, 152],
  [84, 168],
  [154, 168],
  [126, 178],
  [104, 190],
];

export function PersonalTreePreview({
  giftCount,
  connectionsCount,
  onCraftGift,
}: PersonalTreePreviewProps) {
  const ornamentsToShow = Math.min(giftCount, ORNAMENT_POSITIONS.length);
  const stage =
    giftCount >= 6
      ? 'Full of Memories'
      : giftCount >= 3
        ? 'Warmly Lit'
        : giftCount >= 1
          ? 'Taking Root'
          : 'Waiting for its first ornament';

  return (
    <div
      className="rounded-2xl border p-6 flex flex-col items-center text-center"
      style={{
        backgroundColor: 'var(--bg-mantle)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="w-full flex items-baseline justify-between gap-2 text-left">
        <h3 className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
          Personal Memory Tree
        </h3>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {stage}
        </span>
      </div>

      <svg
        viewBox="0 0 240 240"
        className="w-full max-w-[230px] h-auto my-2"
        role="img"
        aria-label={`Personal tree with ${ornamentsToShow} ornaments representing crafted gifts`}
      >
        <defs>
          <radialGradient id="treeGlow" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="var(--ctp-peach)" stopOpacity={giftCount > 0 ? 0.24 : 0.08} />
            <stop offset="100%" stopColor="var(--ctp-peach)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="120" cy="116" r="96" fill="url(#treeGlow)" />

        {/* Snow base mound */}
        <ellipse cx="120" cy="216" rx="76" ry="12" fill="var(--bg-elevated)" opacity="0.9" />
        <ellipse cx="120" cy="214" rx="58" ry="7" fill="var(--ctp-surface2)" opacity="0.22" />

        {/* Trunk */}
        <rect x="110" y="182" width="20" height="32" rx="4" fill="#8c624d" />

        {/* Evergreen tiers */}
        <path d="M120 100 L54 192 L186 192 Z" fill="var(--ctp-green)" opacity="0.68" />
        <path d="M120 68 L68 150 L172 150 Z" fill="var(--ctp-teal)" opacity="0.72" />
        <path d="M120 38 L82 108 L158 108 Z" fill="var(--ctp-green)" opacity="0.88" />

        {/* Delicate star topper */}
        <polygon
          points="120,20 124,31 136,31 126,38 130,49 120,42 110,49 114,38 104,31 116,31"
          fill={giftCount > 0 ? 'var(--ctp-yellow)' : 'var(--ctp-overlay1)'}
          opacity={giftCount > 0 ? 0.98 : 0.45}
        />

        {/* Ornaments representing crafted gifts */}
        {ORNAMENT_POSITIONS.slice(0, ornamentsToShow).map(([cx, cy], idx) => (
          <g key={idx}>
            <circle
              cx={cx}
              cy={cy}
              r="6.5"
              fill={ORNAMENT_COLORS[idx % ORNAMENT_COLORS.length]}
            />
            <circle cx={cx - 2} cy={cy - 2} r="1.8" fill="#ffffff" opacity="0.55" />
          </g>
        ))}

        {/* Small parcels beneath the tree proportional to connections */}
        {giftCount >= 1 && (
          <g>
            <rect x="74" y="198" width="20" height="16" rx="3" fill="var(--ctp-mauve)" />
            <rect x="82" y="198" width="4" height="16" fill="var(--ctp-peach)" />
          </g>
        )}
        {giftCount >= 2 && (
          <g>
            <rect x="148" y="196" width="24" height="18" rx="3" fill="var(--ctp-peach)" />
            <rect x="158" y="196" width="4" height="18" fill="var(--ctp-rosewater)" />
          </g>
        )}
        {connectionsCount >= 1 && giftCount >= 4 && (
          <g>
            <rect x="98" y="202" width="16" height="13" rx="2" fill="var(--ctp-sapphire)" />
            <rect x="104" y="202" width="3" height="13" fill="var(--ctp-yellow)" />
          </g>
        )}
      </svg>

      <p className="text-xs leading-relaxed max-w-[240px]" style={{ color: 'var(--text-secondary)' }}>
        <span className="font-mono-tabular font-medium" style={{ color: 'var(--text-primary)' }}>
          {giftCount}
        </span>{' '}
        {giftCount === 1 ? 'gift ornament' : 'gift ornaments'} placed
        <span aria-hidden="true"> · </span>
        <span className="font-mono-tabular font-medium" style={{ color: 'var(--text-primary)' }}>
          {connectionsCount}
        </span>{' '}
        {connectionsCount === 1 ? 'loved one' : 'loved ones'} in your circle
      </p>

      <button
        type="button"
        onClick={onCraftGift}
        className="mt-4 px-4 py-2 text-sm font-medium rounded-lg border transition-colors hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
        style={{
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
          backgroundColor: 'var(--bg-elevated)',
        }}
      >
        Add an Ornament Gift
      </button>
    </div>
  );
}
