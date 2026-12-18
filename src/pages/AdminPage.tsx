import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { createSupabaseBrowserClient } from '../lib/supabase/client';
import {
  createLetterSignedUrl,
  decideInvitation,
  mapInvitationRow,
  saveAdminNote,
  type InvitationAction,
} from '../services/invitation.service';
import { listInvitationsWithConflicts } from '../services/conflict.service';
import type { DanceInvitation } from '../types/models';
import { AdminCalendar, type CalendarView } from '../components/admin/AdminCalendar';
import { InvitationInspector } from '../components/admin/InvitationInspector';
import { QrCard } from '../components/QrCard';
import { StatusBadge } from '../components/ArtTile';
import { ErrorNotice, LoadingNotice } from '../components/QueryNotice';
import { AlertTriangle, CalendarIcon, Check, Clock, Lock, Users, ChevronRight, ArrowRight } from '../components/Icons';
import { addDays, formatShortDate, todayIso, toTimeLabel } from '../utils/dateUtils';

function AdminLogin({ onSignIn }: { onSignIn: (email: string, password: string) => Promise<string | null> }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your officer email and password.');
      return;
    }

    setSubmitting(true);
    setError('');
    const message = await onSignIn(email.trim(), password);
    if (message) setError(message);
    setSubmitting(false);
  };

  return (
    <div className="bg-hhfg-mist">
      <div className="container-page max-w-4xl pb-20 pt-14">
        <div className="grid grid-cols-1 overflow-hidden border border-hhfg-sage bg-hhfg-surface shadow-panel sm:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-hhfg-forest p-7 text-hhfg-mist">
            <p className="text-[10px] font-semibold uppercase tracking-label text-hhfg-mint">Officer access</p>
            <h1 className="mt-3 font-serif text-3xl leading-tight">Booking &amp; calendar desk</h1>
            <p className="mt-3 text-sm leading-relaxed text-hhfg-mist/70">
              Review incoming invitations, resolve schedule conflicts, and approve programmes for the
              public calendar.
            </p>
            <ul className="mt-6 space-y-2 text-[12px] text-hhfg-mist/65">
              <li className="flex gap-2"><Check width={14} height={14} className="mt-0.5 text-hhfg-bamboo" /> Conflict detection with travel buffer</li>
              <li className="flex gap-2"><Check width={14} height={14} className="mt-0.5 text-hhfg-bamboo" /> Approve, decline, or override</li>
              <li className="flex gap-2"><Check width={14} height={14} className="mt-0.5 text-hhfg-bamboo" /> Public schedule updates instantly</li>
            </ul>
          </div>

          <form onSubmit={submit} className="p-7" noValidate>
            <h2 className="font-serif text-xl text-hhfg-forest">Sign in</h2>
            <p className="mt-1 text-xs text-hhfg-forest/55">Use the officer account set up in Supabase.</p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="adminEmail" className="field-label">Officer email</label>
                <input
                  id="adminEmail"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="officer@hhfg.local"
                  className="field"
                  autoComplete="username"
                />
              </div>
              <div>
                <label htmlFor="adminPassword" className="field-label">Password</label>
                <input
                  id="adminPassword"
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder="Enter password"
                  className={`field ${error ? 'field-error' : ''}`}
                  autoComplete="current-password"
                />
                {error && <p role="alert" className="mt-1.5 text-xs font-medium text-[#b91c1c]">{error}</p>}
              </div>
              <button type="submit" disabled={submitting} className="btn-forest w-full disabled:opacity-60">
                <Lock width={16} height={16} /> {submitting ? 'Signing in…' : 'Enter dashboard'}
              </button>
            </div>

            <p className="mt-5 text-[11px] leading-relaxed text-hhfg-forest/50">
              Access is limited to officer accounts created by the troupe in Supabase Authentication.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

function AdminPageLoading() {
  return (
    <div className="bg-hhfg-mist">
      <div className="container-page max-w-4xl py-14">
        <LoadingNotice>Checking your session…</LoadingNotice>
      </div>
    </div>
  );
}

function StatTile({ label, value, hint, tone = 'default' }: { label: string; value: string | number; hint: string; tone?: 'default' | 'alert' | 'good' }) {
  return (
    <div className="border border-hhfg-sage bg-hhfg-surface p-4">
      <p className="text-[10px] font-semibold uppercase tracking-label text-hhfg-forest/45">{label}</p>
      <p className={`mt-1 font-serif text-2xl ${tone === 'alert' ? 'text-[#b91c1c]' : tone === 'good' ? 'text-hhfg-emerald' : 'text-hhfg-forest'}`}>
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-hhfg-forest/50">{hint}</p>
    </div>
  );
}

function AdminDashboard({ session }: { session: Session }) {
  const supabase = createSupabaseBrowserClient();
  const [invitations, setInvitations] = useState<DanceInvitation[]>([]);
  const [bufferMinutes, setBufferMinutes] = useState(60);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [view, setView] = useState<CalendarView>('month');
  const [cursor, setCursor] = useState(() => new Date());
  const [filterDate, setFilterDate] = useState<string | undefined>();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const today = todayIso();

  const loadInvitations = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const rows = await listInvitationsWithConflicts(supabase, bufferMinutes);
      setInvitations(rows.map((row) => mapInvitationRow(row)));
    } catch (error) {
      console.error('Invitation load failed:', error instanceof Error ? error.message : error);
      setLoadError('Could not load invitations. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [supabase, bufferMinutes]);

  useEffect(() => {
    setActionError(null);
    setSelectedId(null);
    void loadInvitations();
  }, [loadInvitations]);

  const stats = useMemo(() => {
    const pending = invitations.filter((i) => i.status === 'pending');
    const conflicts = invitations.filter((i) => i.hasConflict && i.status !== 'declined');
    const monthPrefix = today.slice(0, 7);
    const approvedThisMonth = invitations.filter((i) => i.status === 'approved' && i.eventDate.startsWith(monthPrefix));
    const horizon = addDays(today, 30);
    const pairsNext30 = invitations
      .filter((i) => i.status === 'approved' && i.eventDate >= today && i.eventDate <= horizon)
      .reduce((sum, i) => sum + i.dancerPairs, 0);
    return { pending, conflicts, approvedThisMonth, pairsNext30 };
  }, [invitations, today]);

  const queue = useMemo(
    () =>
      [...invitations]
        .filter((i) => i.status === 'pending')
        .sort((a, b) => Number(b.hasConflict) - Number(a.hasConflict) || a.eventDate.localeCompare(b.eventDate)),
    [invitations],
  );

  const selected = invitations.find((i) => i.id === selectedId) ?? null;

  const handleSelect = (invitation: DanceInvitation) => {
    setActionError(null);
    setSelectedId(invitation.id);
  };
  const handleShowDay = (iso: string) => {
    setFilterDate(iso || undefined);
    setView('list');
  };

  const runDecision = async (id: string, action: InvitationAction, note?: string) => {
    setActionBusy(true);
    setActionError(null);
    try {
      await decideInvitation(supabase, id, action, note, bufferMinutes);
      await loadInvitations();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not save the decision. Please try again.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleSaveNote = async (id: string, note: string) => {
    setActionError(null);
    try {
      await saveAdminNote(supabase, id, note);
      await loadInvitations();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not save the admin note. Please try again.';
      setActionError(message);
      throw error;
    }
  };

  const signOut = () => {
    void supabase.auth.signOut();
  };

  return (
    <div className="bg-hhfg-mist">
      <section className="border-b border-hhfg-forest/10 bg-hhfg-forest text-hhfg-mist">
        <div className="container-page flex flex-col gap-4 py-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-label text-hhfg-mint">
              <CalendarIcon width={13} height={13} /> Admin dashboard
            </p>
            <h1 className="mt-2 font-serif text-3xl leading-tight">Invitation &amp; schedule desk</h1>
            <p className="mt-1.5 text-sm text-hhfg-mist/65">
              {session.user.email ?? 'Officer'} · {stats.pending.length} pending · {invitations.length} total records · {bufferMinutes}-minute travel buffer
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { void loadInvitations(); }}
              disabled={loading}
              className="rounded-sm border border-hhfg-mist/30 px-3 py-2 text-xs font-semibold text-hhfg-mist/80 hover:border-hhfg-mint hover:text-hhfg-mint disabled:opacity-50"
            >
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={signOut}
              className="rounded-sm border border-hhfg-mist/30 px-3 py-2 text-xs font-semibold text-hhfg-mist/80 hover:border-hhfg-mint hover:text-hhfg-mint"
            >
              Sign out
            </button>
          </div>
        </div>
      </section>

      <div className="container-page py-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Pending review" value={stats.pending.length} hint="Awaiting officer decision" />
          <StatTile label="Conflicts" value={stats.conflicts.length} hint="Overlapping or inside buffer" tone="alert" />
          <StatTile label="Approved this month" value={stats.approvedThisMonth.length} hint="On the public calendar" tone="good" />
          <StatTile label="Pairs next 30 days" value={stats.pairsNext30} hint={`${stats.pairsNext30 * 2} dancers committed`} />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
          <div className="min-w-0">
            <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex w-fit border border-hhfg-forest/20 bg-hhfg-surface" role="tablist" aria-label="Calendar view">
                {([['month', 'Month'], ['week', 'Week'], ['list', 'Agenda']] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={view === key}
                    onClick={() => setView(key)}
                    className={`px-3.5 py-2 text-xs font-semibold transition-colors ${
                      view === key ? 'bg-hhfg-forest text-hhfg-mist' : 'text-hhfg-forest/65 hover:bg-hhfg-mist'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="buffer" className="text-[11px] font-medium text-hhfg-forest/60">Travel buffer</label>
                <select
                  id="buffer"
                  value={bufferMinutes}
                  onChange={(e) => setBufferMinutes(Number(e.target.value))}
                  className="rounded-sm border border-hhfg-forest/20 bg-hhfg-surface px-2 py-1.5 text-xs text-hhfg-forest focus:border-hhfg-emerald focus:outline-none"
                >
                  {[0, 30, 60, 90, 120].map((minutes) => (
                    <option key={minutes} value={minutes}>{minutes} min</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-3 flex flex-wrap gap-4 text-[10px] font-medium uppercase tracking-wider text-hhfg-forest/55">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-hhfg-emerald" /> Approved</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-hhfg-amber" /> Pending</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-hhfg-crimson" /> Conflict</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-hhfg-slate" /> Declined</span>
            </div>

            {loading && invitations.length === 0 ? (
              <LoadingNotice>Loading invitations…</LoadingNotice>
            ) : loadError && invitations.length === 0 ? (
              <ErrorNotice message={loadError} onRetry={() => { void loadInvitations(); }} />
            ) : (
              <>
                {loadError && (
                  <p role="alert" className="mb-3 border border-hhfg-crimson/35 bg-hhfg-crimson/5 px-4 py-2.5 text-xs text-[#8f1d1d]">
                    {loadError}
                  </p>
                )}
                <AdminCalendar
                  view={view}
                  cursor={cursor}
                  invitations={invitations}
                  filterDate={filterDate}
                  onSelect={handleSelect}
                  onShowDay={handleShowDay}
                  onCursorChange={setCursor}
                />
              </>
            )}
          </div>

          <aside className="min-w-0 space-y-4">
            <div className="border border-hhfg-sage bg-hhfg-surface">
              <div className="flex items-center justify-between border-b border-hhfg-forest/10 px-4 py-3">
                <h2 className="font-serif text-base text-hhfg-forest">Pending review</h2>
                <span className="rounded-full bg-hhfg-amber/15 px-2 py-0.5 text-[10px] font-semibold text-[#9a5b00]">{queue.length}</span>
              </div>
              {loading && invitations.length === 0 ? (
                <p className="px-4 py-6 text-center text-xs text-hhfg-forest/55">Loading requests…</p>
              ) : queue.length === 0 ? (
                <div className="px-4 py-6 text-center">
                  <Check width={20} height={20} className="mx-auto text-hhfg-emerald" />
                  <p className="mt-2 text-xs text-hhfg-forest/55">No requests waiting. The desk is clear.</p>
                </div>
              ) : (
                <ul className="divide-y divide-hhfg-forest/8">
                  {queue.slice(0, 5).map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item)}
                        className="flex w-full items-start gap-2 px-4 py-3 text-left transition-colors hover:bg-hhfg-mist/50"
                      >
                        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.hasConflict ? 'bg-hhfg-crimson' : 'bg-hhfg-amber'}`} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-hhfg-forest">{item.inviterName}</span>
                          <span className="mt-0.5 block text-[11px] text-hhfg-forest/55">
                            {formatShortDate(item.eventDate)} · {toTimeLabel(item.startTime)} · {item.dancerPairs} pairs
                          </span>
                          {item.hasConflict && (
                            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#a51d1d]">
                              <AlertTriangle width={11} height={11} /> Conflict
                            </span>
                          )}
                        </span>
                        <ChevronRight width={14} height={14} className="mt-1 shrink-0 text-hhfg-forest/35" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {queue.length > 5 && (
                <button
                  type="button"
                  onClick={() => { setView('list'); }}
                  className="flex w-full items-center justify-center gap-1 border-t border-hhfg-forest/10 py-2 text-[11px] font-semibold text-hhfg-emerald hover:bg-hhfg-mist/60"
                >
                  Open agenda <ArrowRight width={12} height={12} />
                </button>
              )}
            </div>

            <div className="border border-hhfg-sage bg-hhfg-surface p-4">
              <h2 className="font-serif text-base text-hhfg-forest">Capacity check</h2>
              {loading && invitations.length === 0 ? (
                <p className="mt-3 text-xs text-hhfg-forest/55">Loading the schedule…</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {Array.from(new Set(invitations.filter((i) => i.status !== 'declined' && i.eventDate >= today).map((i) => i.eventDate)))
                    .sort()
                    .slice(0, 4)
                    .map((date) => {
                      const dayItems = invitations.filter((i) => i.eventDate === date && i.status !== 'declined');
                      const pairs = dayItems.reduce((sum, i) => sum + i.dancerPairs, 0);
                      return (
                        <div key={date}>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-hhfg-forest/70">{formatShortDate(date)}</span>
                            <span className={`font-semibold ${pairs > 16 ? 'text-[#b91c1c]' : 'text-hhfg-forest'}`}>{pairs} pairs</span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-hhfg-mist">
                            <div
                              className={`h-full rounded-full ${pairs > 16 ? 'bg-hhfg-crimson' : 'bg-hhfg-emerald'}`}
                              style={{ width: `${Math.min(100, (pairs / 16) * 100)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  {invitations.filter((i) => i.status !== 'declined' && i.eventDate >= today).length === 0 && (
                    <p className="text-[11px] text-hhfg-forest/50">No upcoming bookings to check yet.</p>
                  )}
                </div>
              )}
              <p className="mt-3 flex items-center gap-1.5 text-[10px] text-hhfg-forest/45">
                <Users width={11} height={11} /> 16 pairs is the full company
              </p>
            </div>

            <QrCard
              url={`${window.location.origin}/invite`}
              title="Invitation QR code"
              description="Print or share this code so organizers land on the booking form."
            />

            <div className="border border-hhfg-sage bg-hhfg-surface p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-label text-hhfg-forest/45">
                <Clock width={12} height={12} /> Recently updated
              </p>
              {invitations.length === 0 ? (
                <p className="mt-2 text-[11px] text-hhfg-forest/50">No invitations on record yet.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {[...invitations]
                    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                    .slice(0, 3)
                    .map((item) => (
                      <li key={item.id}>
                        <button type="button" onClick={() => handleSelect(item)} className="w-full text-left">
                          <span className="block truncate text-[11px] font-medium text-hhfg-forest">{item.inviterName}</span>
                          <span className="mt-0.5 block"><StatusBadge status={item.status} conflict={item.hasConflict} /></span>
                        </button>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </div>

      {selected && (
        <InvitationInspector
          invitation={selected}
          invitations={invitations}
          bufferMinutes={bufferMinutes}
          busy={actionBusy}
          actionError={actionError}
          onGetLetterUrl={(invitation) => createLetterSignedUrl(supabase, invitation.letterStoragePath)}
          onClose={() => { setSelectedId(null); setActionError(null); }}
          onApprove={(id) => { void runDecision(id, 'APPROVE'); }}
          onDecline={(id) => { void runDecision(id, 'DECLINE'); }}
          onOverride={(id, note) => { void runDecision(id, 'OVERRIDE_CONFLICT', note); }}
          onSaveNote={handleSaveNote}
        />
      )}
    </div>
  );
}

export function AdminPage() {
  const supabase = createSupabaseBrowserClient();
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  const signIn = async (email: string, password: string): Promise<string | null> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error('Officer sign-in failed:', error.message);
      return 'Those credentials do not match an officer account.';
    }
    return null;
  };

  if (!authReady) return <AdminPageLoading />;
  if (!session) return <AdminLogin onSignIn={signIn} />;
  return <AdminDashboard session={session} />;
}
