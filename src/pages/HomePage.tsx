import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { DANCE_SUITES, ORG, SUITE_NOTES } from '../data/mockData';
import { useBlogPosts } from '../hooks/usePublicData';
import { formatDate, todayIso } from '../utils/dateUtils';
import { SectionHeading } from '../components/SectionHeading';
import { EmptyNotice, ErrorNotice, LoadingNotice } from '../components/QueryNotice';
import { ArtTile, SuitePill } from '../components/ArtTile';
import { ArrowRight, Check, Users } from '../components/Icons';

export function HomePage() {
  const heroRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const bg = bgRef.current;
    if (!hero || !bg) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = hero.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const shift = Math.max(-26, Math.min(26, -rect.top * 0.1));
      bg.style.transform = `translate3d(0, ${shift}px, 0) scale(1.12)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const { data: allPosts, loading: postsLoading, error: postsError, reload: reloadPosts } = useBlogPosts();
  const today = todayIso();
  const comingUp = [...allPosts]
    .filter((post) => post.eventDate >= today)
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
    .slice(0, 3);

  const posts = [...allPosts]
    .filter((post) => post.eventDate < today)
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate))
    .slice(0, 3);

  return (
    <div className="bg-hhfg-mist">
      {/* Hero */}
      <section ref={heroRef} className="relative isolate overflow-hidden border-b border-hhfg-sage bg-hhfg-forest">
        <img
          ref={bgRef}
          src="/images/facebook/cover-large.jpg"
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden h-full w-full scale-110 object-cover object-top lg:block"
        />
        <div className="absolute inset-0 hidden bg-gradient-to-t from-hhfg-forest via-hhfg-forest/80 to-hhfg-forest/10 lg:block" aria-hidden />

        <img
          src="/images/facebook/cover-large.jpg"
          alt="Hiyas ng Hagonoy dancers in western-influenced costumes on stage"
          className="relative block w-full lg:hidden"
        />

        <div className="container-page relative pb-14 pt-10 lg:pb-16 lg:pt-56">
          <div className="animate-rise max-w-2xl">
            <h1 className="sr-only">Hiyas ng Hagonoy Folkloric Group</h1>

            <p className="max-w-xl text-[15px] leading-relaxed text-hhfg-mist/80 sm:text-base">
              A community dance company founded in Hagonoy in 1998 by Mr. Ferdinand Aldaba. Four
              suites, one wardrobe room, and dancers who keep the town's folk repertoire on stage.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/invite" className="btn-light px-6 py-3.5">
                Invite Us to Perform <ArrowRight width={17} height={17} />
              </Link>
              <Link
                to="/events"
                className="btn border border-hhfg-mist/40 px-6 py-3.5 text-hhfg-mist hover:border-hhfg-mint hover:bg-hhfg-mist/10 hover:text-white"
              >
                See upcoming events
              </Link>
            </div>

            <dl className="mt-9 grid max-w-lg grid-cols-3 divide-x divide-hhfg-mist/20 border-y border-hhfg-mist/25">
              {[
                ['28', 'years of practice'],
                ['4', 'dance suites'],
                ['2.4K', 'Facebook followers'],
              ].map(([value, label], index) => (
                <div key={label} className={index === 0 ? 'py-4 pr-4' : 'px-4 py-4'}>
                  <dt className="font-serif text-[1.5rem] leading-none text-hhfg-mint sm:text-[1.65rem]">{value}</dt>
                  <dd className="mt-1.5 text-[9px] uppercase leading-tight tracking-[0.12em] text-hhfg-mist/65 sm:text-[10px] sm:tracking-label">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

        </div>
      </section>

      {/* Coming up */}
      <section className="container-page py-16">
        <SectionHeading
          eyebrow="Troupe events"
          title="Coming up at HHFG"
          intro="Activities, workshops, and competitions that the troupe organises itself."
          action={
            <Link to="/events" className="btn-outline bg-transparent">
              All events <ArrowRight width={15} height={15} />
            </Link>
          }
        />

        {postsLoading ? (
          <LoadingNotice className="mt-8">Loading upcoming events…</LoadingNotice>
        ) : postsError ? (
          <ErrorNotice className="mt-8" message={postsError} onRetry={reloadPosts} />
        ) : comingUp.length > 0 ? (
          <ul className="mt-8 divide-y divide-hhfg-sage border border-hhfg-sage bg-hhfg-surface">
            {comingUp.map((post) => {
              const date = new Date(post.eventDate + 'T00:00:00');
              return (
                <li key={post.id}>
                  <Link to={`/events?post=${post.slug}`} className="group flex items-center gap-4 px-5 py-4">
                    <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center bg-hhfg-pine text-hhfg-mist">
                      <span className="font-serif text-xl leading-none text-hhfg-mint">{date.getDate()}</span>
                      <span className="mt-1 text-[10px] font-semibold uppercase tracking-label text-hhfg-mist/70">
                        {date.toLocaleDateString('en-PH', { month: 'short' })}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-semibold uppercase tracking-label text-hhfg-emerald">{post.category}</span>
                      <span className="mt-0.5 block font-serif text-lg leading-snug text-hhfg-forest group-hover:text-hhfg-emerald">
                        {post.title}
                      </span>
                    </span>
                    <ArrowRight width={16} height={16} className="shrink-0 text-hhfg-emerald" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-8 border border-dashed border-hhfg-forest/25 bg-hhfg-surface px-6 py-10 text-center">
            <p className="font-serif text-xl text-hhfg-forest">No events on the calendar yet</p>
            <p className="mt-2 text-sm text-hhfg-forest/60">Activities and workshops are posted here as soon as the dates are set.</p>
          </div>
        )}
      </section>

      {/* Suites */}
      <section className="border-y border-hhfg-sage bg-hhfg-surface">
        <div className="container-page py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.9fr_1.4fr]">
            <div>
              <p className="eyebrow">The repertoire</p>
              <h2 className="mt-2 font-serif text-3xl leading-tight text-hhfg-forest">
                Four suites,<br />kept in repair.
              </h2>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-hhfg-forest/70">
                Each suite has its own wardrobe, music arrangement, and rehearsal block. Programmes
                are built to the venue — a plaza needs different spacing than a covered court.
              </p>
              <Link to="/gallery" className="link-underline mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
                Browse the gallery <ArrowRight width={15} height={15} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-px overflow-hidden border border-hhfg-sage bg-hhfg-sage sm:grid-cols-2">
              {DANCE_SUITES.map((suite, index) => (
                <div key={suite} className="bg-hhfg-surface p-5">
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-serif text-xl text-hhfg-forest">{suite}</h3>
                    <span className="font-serif text-sm text-hhfg-forest/30">0{index + 1}</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-hhfg-forest/65">{SUITE_NOTES[suite]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Activities */}
      <section className="container-page py-16">
        <SectionHeading
          eyebrow="Troupe events"
          title="Activities, workshops, and community work"
          intro="Events the troupe organises on its own, from workshops to competitions and outreach drives."
          action={
            <Link to="/events" className="btn-outline">
              All events <ArrowRight width={15} height={15} />
            </Link>
          }
        />

        {postsLoading ? (
          <LoadingNotice className="mt-8">Loading activities…</LoadingNotice>
        ) : postsError ? (
          <ErrorNotice className="mt-8" message={postsError} onRetry={reloadPosts} />
        ) : posts.length === 0 ? (
          <EmptyNotice className="mt-8">No activity entries yet. Past programmes and community work will appear here.</EmptyNotice>
        ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.id} to={`/events?post=${post.slug}`} className="group flex flex-col">
              <ArtTile seed={post.coverImage} src={post.coverPhoto} suite={post.danceSuite} caption={post.title} plain className="aspect-[4/3]" />
              <div className="flex flex-1 flex-col border border-t-0 border-hhfg-sage bg-hhfg-surface p-5">
                <div className="flex items-center justify-between gap-2">
                  {post.danceSuite && <SuitePill suite={post.danceSuite} />}
                  <span className="text-[11px] text-hhfg-forest/45">{formatDate(post.eventDate, { month: 'short', day: 'numeric' })}</span>
                </div>
                <h3 className="mt-3 font-serif text-lg leading-snug text-hhfg-forest group-hover:text-hhfg-emerald">{post.title}</h3>
                <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-hhfg-forest/65">{post.excerpt}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-hhfg-emerald">
                  Read the entry <ArrowRight width={14} height={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
        )}
      </section>

      {/* CTA */}
      <section className="bg-hhfg-forest">
        <div className="banig-band h-3" aria-hidden="true" />
        <div className="container-page grid grid-cols-1 items-center gap-8 py-12 sm:grid-cols-[1fr_auto]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-label text-hhfg-mint">Bookings for 2026–2027</p>
            <h2 className="mt-3 font-serif text-3xl leading-tight text-hhfg-mist sm:text-4xl">
              Planning a fiesta, parade, or cultural night?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-hhfg-mist/70">
              Send the date, venue, and programme you have in mind. The officers review every
              invitation and reply through your contact number.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-hhfg-mist/65">
              <span className="flex items-center gap-1.5"><Check width={14} height={14} className="text-hhfg-bamboo" /> No fee is collected through the site</span>
              <span className="flex items-center gap-1.5"><Users width={14} height={14} className="text-hhfg-bamboo" /> 2 to 12 dancer pairs</span>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:items-end">
            <Link to="/invite" className="btn-light px-6 py-3.5">
              Invite Us to Perform <ArrowRight width={17} height={17} />
            </Link>
            <p className="text-[11px] text-hhfg-mist/50">Questions? {ORG.email}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
