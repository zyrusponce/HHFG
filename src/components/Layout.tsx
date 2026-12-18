import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ORG } from '../data/mockData';
import { ArrowRight, Facebook, Lock, Mail, MapPin, MenuIcon, CloseIcon } from './Icons';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/members', label: 'Members' },
  { to: '/events', label: 'Events' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

function Wordmark({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <img
        src="/images/hhfg-logo.webp"
        alt="Hiyas ng Hagonoy Folkloric Group logo"
        className="h-12 w-12 rounded-sm object-cover ring-1 ring-hhfg-forest/20"
        width={48}
        height={48}
      />
      <span className="leading-none">
        <span className={`block font-serif text-xl tracking-tight ${onDark ? 'text-hhfg-mist' : 'text-hhfg-forest'}`}>
          HHFG
        </span>
        <span className={`mt-1.5 block text-[9px] font-semibold uppercase tracking-[0.2em] sm:text-[10px] ${onDark ? 'text-hhfg-mint' : 'text-hhfg-emerald'}`}>
          Hiyas ng Hagonoy · 1998
        </span>
      </span>
    </span>
  );
}

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-sm focus:bg-hhfg-mint focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-hhfg-forest"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-hhfg-forest/50 bg-hhfg-pine/97 text-hhfg-mist backdrop-blur">
        <div className="container-page flex h-[76px] items-center justify-between gap-4">
          <Link to="/" aria-label="Hiyas ng Hagonoy Folkloric Group home">
            <Wordmark onDark />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative rounded-sm px-3 py-2 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'text-white after:banig-band after:absolute after:inset-x-3 after:-bottom-[1px] after:h-[3px]'
                      : 'text-hhfg-mist/70 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link
              to="/admin"
              className="flex items-center gap-1.5 rounded-sm border border-hhfg-mist/25 px-3 py-2 text-xs font-semibold text-hhfg-mist/80 transition-colors hover:border-hhfg-mint hover:text-hhfg-mint"
            >
              <Lock width={14} height={14} /> Admin
            </Link>
            <Link to="/invite" className="btn-light px-4 py-2.5 text-[13px]">
              Invite Us to Perform <ArrowRight width={16} height={16} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-sm border border-hhfg-mist/25 p-2 text-hhfg-mist transition-colors hover:border-hhfg-mint lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="border-t border-hhfg-forest/10 bg-hhfg-surface lg:hidden">
            <nav className="container-page flex flex-col py-3" aria-label="Mobile">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between border-b border-hhfg-sage py-3 text-sm font-medium ${
                      isActive ? 'font-semibold text-hhfg-emerald' : 'text-hhfg-forest/80'
                    }`
                  }
                >
                  {item.label}
                  {item.to === location.pathname && (
                    <span className="h-1.5 w-1.5 rounded-full bg-hhfg-emerald" aria-hidden />
                  )}
                </NavLink>
              ))}
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center justify-between border-b border-hhfg-sage py-3 text-sm font-medium ${isActive ? 'font-semibold text-hhfg-emerald' : 'text-hhfg-forest/80'}`
                }
              >
                Admin Dashboard
              </NavLink>
              <Link to="/invite" className="btn-primary mt-4 w-full">
                Invite Us to Perform <ArrowRight width={16} height={16} />
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-0 bg-hhfg-forest text-hhfg-mist/80">
        <div className="banig-band h-3.5" aria-hidden="true" />
        <div className="container-page grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Wordmark onDark />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-hhfg-mist/65">
              A community folk dance company from Hagonoy, Bulacan. We keep the western-influenced,
              rural, Cordillera, and Mindanao suites in motion for the next generation.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 border border-hhfg-sage/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-label text-hhfg-mint">
              Itinatag 1998 · Bulacan
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-label text-hhfg-mint">Visit &amp; rehearse</h3>
            <p className="mt-3 flex gap-2 text-sm leading-relaxed">
              <MapPin width={16} height={16} className="mt-0.5 shrink-0 text-hhfg-bamboo" />
              {ORG.address}
            </p>
            <p className="mt-3 text-xs text-hhfg-mist/55">{ORG.rehearsal}</p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-label text-hhfg-mint">Pages</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {navItems.slice(1).map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-hhfg-mint">{item.label}</Link>
                </li>
              ))}
              <li><Link to="/invite" className="hover:text-hhfg-mint">Dance invitation form</Link></li>
              <li><Link to="/admin" className="hover:text-hhfg-mint">Admin dashboard</Link></li>
            </ul>
            <div className="mt-4 flex gap-3">
              <a href={`mailto:${ORG.email}`} aria-label="Email the troupe" className="rounded-sm border border-hhfg-mist/25 p-2 hover:border-hhfg-sage hover:text-hhfg-mint">
                <Mail width={16} height={16} />
              </a>
              <a href={ORG.facebook} target="_blank" rel="noreferrer" aria-label="Facebook page" className="rounded-sm border border-hhfg-mist/25 p-2 hover:border-hhfg-sage hover:text-hhfg-mint">
                <Facebook width={16} height={16} />
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-hhfg-mist/12">
          <div className="container-page flex flex-col gap-2 py-4 text-[11px] text-hhfg-mist/50 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Hiyas ng Hagonoy Folkloric Group. All rights reserved.</p>
            <p>Hagonoy, Bulacan · Philippines</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
