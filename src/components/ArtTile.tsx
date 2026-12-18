import type { DanceSuite, InvitationStatus } from '../types/models';
import { Film } from './Icons';

const suitePalette: Record<DanceSuite, { from: string; to: string; ink: string }> = {
  'Western influenced': { from: '#7FB069', to: '#2C6E49', ink: '#0E2C1D' },
  Rural: { from: '#4E9A63', to: '#153B26', ink: '#EFF5F0' },
  Cordillera: { from: '#1C6B45', to: '#0E2C1D', ink: '#A7D7B4' },
  Mindanao: { from: '#9CCB8C', to: '#3F8459', ink: '#0E2C1D' },
};

const neutralPalette = { from: '#2C6E49', to: '#0E2C1D', ink: '#A7D7B4' };

interface ArtTileProps {
  seed: string;
  /** Real photo. Falls back to the woven texture when omitted. */
  src?: string;
  label?: string;
  suite?: DanceSuite;
  caption?: string;
  className?: string;
  compact?: boolean;
  /** Texture only. Use when the surrounding card already prints the title. */
  plain?: boolean;
}

/**
 * Deterministic textile-style placeholder for photography. Uses the troupe's
 * palette so empty image slots still read as part of the brand, not as broken.
 */
export function ArtTile({ seed, src, label, suite, caption, className = '', compact = false, plain = false }: ArtTileProps) {
  const palette = suite ? suitePalette[suite] : neutralPalette;
  const hash = Array.from(seed).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const angle = 115 + (hash % 5) * 14;

  return (
    <div
      className={`relative isolate overflow-hidden ${className}`}
      role="img"
      aria-label={`${label ?? 'Archive'} image placeholder${caption ? `: ${caption}` : ''}`}
    >
      {/* Texture stays underneath so a slow photo never leaves an empty box. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(${angle}deg, ${palette.from} 0%, ${palette.to} 78%)`,
        }}
      />
      <div className="banig-field absolute inset-0 opacity-45 mix-blend-soft-light" />
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage: `repeating-linear-gradient(90deg, rgba(255,255,255,0.12) 0 2px, transparent 2px 22px)`,
        }}
      />
      <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full border border-white/25" />
      <div className="absolute -bottom-12 -left-6 h-36 w-36 rounded-full border border-black/10" />
      {src && (
        <img src={src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      )}

      {!plain && (
      <div className="relative flex h-full flex-col justify-between p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-label" style={{ color: palette.ink, opacity: 0.75 }}>
            <Film width={13} height={13} /> Archive
          </span>
          {label && !compact && (
            <span
              className="rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: palette.ink, borderColor: 'rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.16)' }}
            >
              {label}
            </span>
          )}
        </div>
        {!compact && (
          <p className="max-w-[16rem] font-serif text-lg leading-snug" style={{ color: palette.ink }}>
            {caption ?? label ?? 'Hiyas ng Hagonoy'}
          </p>
        )}
      </div>
      )}
    </div>
  );
}

const statusStyles: Record<InvitationStatus, { label: string; className: string; dot: string }> = {
  approved: { label: 'Approved', className: 'bg-hhfg-emerald/10 text-hhfg-emerald border-hhfg-emerald/30', dot: 'bg-hhfg-emerald' },
  pending: { label: 'Pending', className: 'bg-hhfg-amber/10 text-[#9a5b00] border-hhfg-amber/40', dot: 'bg-hhfg-amber' },
  declined: { label: 'Declined', className: 'bg-hhfg-slate/10 text-hhfg-slate border-hhfg-slate/30', dot: 'bg-hhfg-slate' },
};

export function StatusBadge({ status, conflict = false }: { status: InvitationStatus; conflict?: boolean }) {
  if (conflict && status !== 'declined') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-hhfg-crimson/40 bg-hhfg-crimson/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#a51d1d]">
        <span className="h-1.5 w-1.5 rounded-full bg-hhfg-crimson" />
        Conflict detected
      </span>
    );
  }
  const style = statusStyles[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

export function SuitePill({ suite }: { suite: DanceSuite }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-hhfg-emerald/25 bg-hhfg-emerald/8 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-hhfg-emerald">
      {suite}
    </span>
  );
}
