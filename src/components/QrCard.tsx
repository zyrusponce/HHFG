import { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, QrIcon } from './Icons';

interface QrCardProps {
  url: string;
  title?: string;
  description?: string;
  className?: string;
}

export function QrCard({
  url,
  title = 'Scan to invite the troupe',
  description = 'Opens the dance invitation form. Share this code with event organizers and barangay officials.',
  className = '',
}: QrCardProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  const downloadQr = () => {
    const svg = wrapRef.current?.querySelector('svg');
    if (!svg) return;
    const source = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${source}`], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'hhfg-invitation-qr.svg';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className={`border border-hhfg-emerald/20 bg-hhfg-surface p-5 ${className}`}>
      <div className="flex items-start gap-2">
        <span className="mt-0.5 text-hhfg-emerald"><QrIcon width={18} height={18} /></span>
        <div>
          <h3 className="font-serif text-lg leading-snug text-hhfg-forest">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-hhfg-forest/60">{description}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <div ref={wrapRef} className="rounded-sm border-4 border-hhfg-sage bg-white p-2 shadow-sm">
          <QRCodeSVG value={url} size={132} level="M" bgColor="#FFFFFF" fgColor="#0E2C1D" marginSize={1} />
        </div>
        <div className="min-w-[11rem] flex-1 text-center sm:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-label text-hhfg-forest/50">Direct link</p>
          <p className="mt-1 break-all text-xs text-hhfg-forest/75">{url.replace(/^https?:\/\//, '')}</p>
          <button type="button" onClick={downloadQr} className="btn-outline mt-3 w-full px-3 py-2 text-xs sm:w-auto">
            <Download width={15} height={15} /> Download QR
          </button>
        </div>
      </div>
    </div>
  );
}
