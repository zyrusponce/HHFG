import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { BlogActivityPost, BlogCategory } from '../types/models';
import { useBlogPosts, useUpcomingEvents } from '../hooks/usePublicData';
import { Modal } from '../components/Modal';
import { EmptyNotice, ErrorNotice, LoadingNotice } from '../components/QueryNotice';
import { ArrowRight, Clock, MapPin } from '../components/Icons';
import { formatDate, todayIso, toTimeLabel } from '../utils/dateUtils';

const CATEGORIES: (BlogCategory | 'All')[] = ['All', 'Activity', 'Workshop', 'Competition', 'Outreach'];

function readingMinutes(post: BlogActivityPost) {
  return Math.max(2, Math.round(post.content.split(/\s+/).length / 180));
}

function PostCard({ post, onOpen }: { post: BlogActivityPost; onOpen: () => void }) {
  return (
    <article className="flex flex-col border border-hhfg-sage bg-hhfg-surface">
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-sm bg-hhfg-mist px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-hhfg-emerald">
            {post.category}
          </span>
          <span className="text-[11px] text-hhfg-forest/45">
            {formatDate(post.eventDate, { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
        <h3 className="mt-3 font-serif text-xl leading-snug text-hhfg-forest">{post.title}</h3>
        <p className="mt-2 text-[13px] leading-relaxed text-hhfg-forest/65">{post.excerpt}</p>
        <div className="mt-auto flex items-center justify-end gap-2 pt-4">
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-hhfg-emerald hover:text-hhfg-forest"
          >
            Read entry <ArrowRight width={14} height={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

export function EventsPage() {
  const [category, setCategory] = useState<BlogCategory | 'All'>('All');
  const [openPost, setOpenPost] = useState<BlogActivityPost | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: allPosts, loading: postsLoading, error: postsError, reload: reloadPosts } = useBlogPosts();
  const { data: allUpcomingEvents, loading: eventsLoading, error: eventsError, reload: reloadEvents } = useUpcomingEvents();

  const posts = useMemo(
    () =>
      [...allPosts]
        .filter((post) => category === 'All' || post.category === category)
        .sort((a, b) => b.eventDate.localeCompare(a.eventDate)),
    [allPosts, category],
  );

  const today = todayIso();
  const upcoming = posts.filter((post) => post.eventDate >= today);
  const past = posts.filter((post) => post.eventDate < today);
  const upcomingPerformances = allUpcomingEvents.filter((event) => event.eventDate >= today);

  useEffect(() => {
    const slug = searchParams.get('post');
    if (!slug) return;
    const match = allPosts.find((post) => post.slug === slug);
    if (match) setOpenPost(match);
  }, [searchParams, allPosts]);

  const closePost = () => {
    setOpenPost(null);
    if (searchParams.has('post')) setSearchParams({}, { replace: true });
  };

  return (
    <div className="bg-hhfg-mist">
      <section className="border-b border-hhfg-sage bg-gradient-to-b from-hhfg-sage/45 to-hhfg-surface">
        <div className="container-page py-12">
          <p className="eyebrow">Troupe events</p>
          <h1 className="mt-2 font-serif text-[2.15rem] leading-[1.1] text-hhfg-forest sm:text-[2.6rem]">Events we run</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-hhfg-forest/70">
            Activities, workshops, competitions, and outreach that the troupe organises on its
            own. Booking requests from other groups are handled through the invitation form.
          </p>

          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter events by kind">
            {CATEGORIES.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setCategory(option)}
                aria-pressed={category === option}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  category === option
                    ? 'border-hhfg-emerald bg-hhfg-emerald text-white'
                    : 'border-hhfg-forest/20 text-hhfg-forest/70 hover:border-hhfg-emerald/50'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-hhfg-sage bg-hhfg-surface">
        <div className="container-page py-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="eyebrow">Approved bookings</p>
              <h2 className="mt-1 font-serif text-2xl leading-tight text-hhfg-forest">Performances on the calendar</h2>
            </div>
            <p className="text-xs text-hhfg-forest/50">Confirmed invitations from host organizations</p>
          </div>

          {eventsLoading ? (
            <LoadingNotice className="mt-4">Loading the performance calendar…</LoadingNotice>
          ) : eventsError ? (
            <ErrorNotice className="mt-4" message={eventsError} onRetry={reloadEvents} />
          ) : upcomingPerformances.length === 0 ? (
            <EmptyNotice className="mt-4">No confirmed public performances are posted yet.</EmptyNotice>
          ) : (
            <ul className="mt-4 divide-y divide-hhfg-sage border border-hhfg-sage">
              {upcomingPerformances.map((event) => {
                const date = new Date(`${event.eventDate}T00:00:00`);
                return (
                  <li key={event.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
                    <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center bg-hhfg-pine text-hhfg-mist">
                      <span className="font-serif text-lg leading-none text-hhfg-mint">{date.getDate()}</span>
                      <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-label text-hhfg-mist/70">
                        {date.toLocaleDateString('en-PH', { month: 'short' })}
                      </span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-sm font-medium text-hhfg-forest">
                        <MapPin width={13} height={13} className="shrink-0 text-hhfg-emerald" /> {event.location}
                      </p>
                      <p className="mt-0.5 text-xs text-hhfg-forest/55">{event.danceType}</p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-hhfg-forest/70">
                      {toTimeLabel(event.startTime)} – {toTimeLabel(event.endTime)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="container-page py-10">
        {postsLoading ? (
          <LoadingNotice>Loading events…</LoadingNotice>
        ) : postsError ? (
          <ErrorNotice message={postsError} onRetry={reloadPosts} />
        ) : posts.length === 0 ? (
          <div className="border border-dashed border-hhfg-forest/25 bg-hhfg-surface px-6 py-14 text-center">
            <p className="font-serif text-xl text-hhfg-forest">Nothing filed under this kind yet</p>
            <p className="mt-2 text-sm text-hhfg-forest/60">Choose another filter to keep reading.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {upcoming.length > 0 && (
              <div>
                <div className="flex items-center gap-4">
                  <h2 className="font-serif text-xl text-hhfg-forest">Coming up</h2>
                  <span className="h-px flex-1 bg-hhfg-forest/15" />
                  <span className="text-[11px] font-semibold uppercase tracking-label text-hhfg-forest/45">
                    {upcoming.length} {upcoming.length === 1 ? 'event' : 'events'}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {upcoming.map((post) => (
                    <PostCard key={post.id} post={post} onOpen={() => setOpenPost(post)} />
                  ))}
                </div>
              </div>
            )}

            {past.length > 0 && (
              <div>
                <div className="flex items-center gap-4">
                  <h2 className="font-serif text-xl text-hhfg-forest">Past events</h2>
                  <span className="h-px flex-1 bg-hhfg-forest/15" />
                  <span className="text-[11px] font-semibold uppercase tracking-label text-hhfg-forest/45">
                    {past.length} {past.length === 1 ? 'entry' : 'entries'}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {past.map((post) => (
                    <PostCard key={post.id} post={post} onOpen={() => setOpenPost(post)} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <Modal
        open={!!openPost}
        onClose={closePost}
        title={openPost?.title ?? ''}
        size="lg"
        subtitle={openPost ? `${openPost.category} · ${formatDate(openPost.eventDate)}` : undefined}
      >
        {openPost && (
          <article>
            <div className="flex flex-wrap items-center gap-3 text-xs text-hhfg-forest/55">
              <span className="flex items-center gap-1.5"><Clock width={13} height={13} /> {readingMinutes(openPost)} min read</span>
            </div>
            <p className="mt-4 font-serif text-lg leading-relaxed text-hhfg-forest">{openPost.excerpt}</p>
            <div className="mt-4 space-y-3.5 text-[14px] leading-relaxed text-hhfg-forest/75">
              {openPost.content.split('\n\n').map((paragraph) => (
                <p key={paragraph.slice(0, 30)}>{paragraph}</p>
              ))}
            </div>
          </article>
        )}
      </Modal>
    </div>
  );
}
