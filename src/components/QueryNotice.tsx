import type { ReactNode } from 'react';

interface NoticeProps {
  children: ReactNode;
  className?: string;
}

export function LoadingNotice({ children = 'Loading…', className = '' }: Partial<NoticeProps>) {
  return (
    <div
      role="status"
      className={`border border-dashed border-hhfg-sage bg-hhfg-surface px-6 py-10 text-center text-sm text-hhfg-forest/55 ${className}`}
    >
      {children}
    </div>
  );
}

export function EmptyNotice({ children, className = '' }: NoticeProps) {
  return (
    <div
      className={`border border-dashed border-hhfg-forest/25 bg-hhfg-surface px-6 py-10 text-center text-sm text-hhfg-forest/60 ${className}`}
    >
      {children}
    </div>
  );
}

export function ErrorNotice({
  message,
  onRetry,
  className = '',
}: {
  message: string;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={`border border-hhfg-crimson/35 bg-hhfg-crimson/5 px-5 py-6 text-center ${className}`}
    >
      <p className="text-sm leading-relaxed text-[#8f1d1d]">{message}</p>
      <button type="button" onClick={onRetry} className="btn-outline mt-3 px-4 py-1.5 text-xs">
        Try again
      </button>
    </div>
  );
}
