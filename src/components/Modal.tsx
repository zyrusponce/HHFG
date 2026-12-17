import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'md' | 'lg';
}

export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md' }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-hhfg-forest/45 backdrop-blur-[2px] animate-fade" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative flex max-h-[92vh] w-full flex-col overflow-hidden border border-hhfg-sage bg-hhfg-surface shadow-lift animate-rise outline-none ${
          size === 'lg' ? 'sm:max-w-3xl' : 'sm:max-w-xl'
        }`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-hhfg-forest/10 px-5 py-4 sm:px-6">
          <div>
            <p className="eyebrow mb-1">Hiyas ng Hagonoy</p>
            <h3 className="font-serif text-xl leading-snug text-hhfg-forest">{title}</h3>
            {subtitle && <p className="mt-1 text-sm text-hhfg-forest/60">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm border border-hhfg-sage p-2 text-hhfg-forest/70 transition-colors hover:bg-hhfg-mist hover:text-hhfg-forest"
            aria-label="Close dialog"
          >
            <CloseIcon width={18} height={18} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <footer className="border-t border-hhfg-forest/10 bg-white/60 px-5 py-4 sm:px-6">{footer}</footer>}
      </div>
    </div>
  );
}
