import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const ArrowRight = (p: IconProps) => (
  <svg {...base} {...p}><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const CalendarIcon = (p: IconProps) => (
  <svg {...base} {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></svg>
);
export const MapPin = (p: IconProps) => (
  <svg {...base} {...p}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.6" /></svg>
);
export const Clock = (p: IconProps) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const Users = (p: IconProps) => (
  <svg {...base} {...p}><path d="M16 20v-1.5A4.5 4.5 0 0 0 11.5 14h-3A4.5 4.5 0 0 0 4 18.5V20" /><circle cx="10" cy="7" r="3.2" /><path d="M17 4.2a3.2 3.2 0 0 1 0 6.1M20.5 20v-1.3a4.2 4.2 0 0 0-2.7-3.9" /></svg>
);
export const UserIcon = (p: IconProps) => (
  <svg {...base} {...p}><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></svg>
);
export const FileIcon = (p: IconProps) => (
  <svg {...base} {...p}><path d="M14 3v5h5" /><path d="M19 8.5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h8Z" /><path d="M8.5 13h7M8.5 16.5h4.5" /></svg>
);
export const SearchIcon = (p: IconProps) => (
  <svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
);
export const MenuIcon = (p: IconProps) => (
  <svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const CloseIcon = (p: IconProps) => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const Check = (p: IconProps) => (
  <svg {...base} {...p}><path d="m4.5 12.5 5 5 10-11" /></svg>
);
export const AlertTriangle = (p: IconProps) => (
  <svg {...base} {...p}><path d="M12 4 2.8 20h18.4L12 4Z" /><path d="M12 10v4.5M12 17.4v.2" /></svg>
);
export const ChevronLeft = (p: IconProps) => (
  <svg {...base} {...p}><path d="m14 6-6 6 6 6" /></svg>
);
export const ChevronRight = (p: IconProps) => (
  <svg {...base} {...p}><path d="m10 6 6 6-6 6" /></svg>
);
export const Download = (p: IconProps) => (
  <svg {...base} {...p}><path d="M12 4v10M8 10.5l4 4 4-4" /><path d="M4.5 18.5v1a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-1" /></svg>
);
export const QrIcon = (p: IconProps) => (
  <svg {...base} {...p}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v.2M20 20.8v.2M17.5 20.8v.2M14 20v-2.5" /></svg>
);
export const Mail = (p: IconProps) => (
  <svg {...base} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6 8.5-6" /></svg>
);
export const Facebook = (p: IconProps) => (
  <svg {...base} {...p}><path d="M14.5 21v-8h2.8l.4-3.2h-3.2V7.6c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.4-.2-2.6-.2-2.6 0-4.4 1.6-4.4 4.5v2.3H8v3.2h2.8V21" /></svg>
);
export const Leaf = (p: IconProps) => (
  <svg {...base} {...p}><path d="M20 4c-8 0-14 3.5-14 10a6 6 0 0 0 6 6c6.5 0 8-6 8-16Z" /><path d="M4 21c1.5-5.5 5-9 10-11" /></svg>
);
export const Film = (p: IconProps) => (
  <svg {...base} {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" /></svg>
);
export const Lock = (p: IconProps) => (
  <svg {...base} {...p}><rect x="4.5" y="10" width="15" height="11" rx="2" /><path d="M8 10V7.5a4 4 0 0 1 8 0V10" /></svg>
);
export const Notes = (p: IconProps) => (
  <svg {...base} {...p}><path d="M5 4h14v16H5z" /><path d="M8.5 9h7M8.5 13h7M8.5 17h4" /></svg>
);
