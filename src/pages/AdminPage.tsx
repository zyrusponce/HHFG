import { useMemo, useState } from 'react';
import { useInvitations } from '../store/InvitationStore';
import type { DanceInvitation } from '../types/models';
import { AdminCalendar, type CalendarView } from '../components/admin/AdminCalendar';
import { InvitationInspector } from '../components/admin/InvitationInspector';
import { QrCard } from '../components/QrCard';
import { StatusBadge } from '../components/ArtTile';
import { AlertTriangle, CalendarIcon, Check, Clock, Lock, Users, ChevronRight, ArrowRight } from '../components/Icons';
import { addDays, formatShortDate, todayIso, toTimeLabel } from '../utils/dateUtils';

const AUTH_KEY = 'hhfg-admin-session';
const ADMIN_EMAIL = 'admin@hhfg.local';
const ADMIN_PASSWORD = 'hiyas1998';

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      sessionStorage.setItem(AUTH_KEY, 'true');
      onSuccess();
      return;
    }
    setError('Those credentials do not match an officer account.');
  };

  return (
    <div className="bg-hhfg-mist">
      <div className="container-page max-w-4xl pb-20 pt-14">
        <div className="grid overflow-hidden border border-hhfg-sage bg-hhfg-surface shadow-panel sm:grid-cols-[0.9fr_1.1fr]">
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

          <form onSubmit={submit} className="p-7">
            <h2 className="font-serif text-xl text-hhfg-forest">Sign in</h2>
            <p className="mt-1 text-xs text-hhfg-forest/55">This demo dashboard uses a shared officer account.</p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="adminEmail" className="field-label">Officer email</label>
                <input
                  id="adminEmail"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="admin@hhfg.local"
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
              <button type="submit" className="btn-forest w-full">
                <Lock width={16} height={16} /> Enter dashboard
              </button>
            </div>

            <div className="mt-5 border border-dashed border-hhfg-forest/25 bg-hhfg-mist/50 px-3.5 py-3 text-xs text-hhfg-forest/60">
              <p className="font-semibold text-hhfg-forest">Demo credentials</p>
              <p className="mt-1">Email: <code className="text-hhfg-emerald">admin@hhfg.local</code></p>
              <p>Password: <code className="text-hhfg-emerald">hiyas1998</code></p>
            </div>
          </form>
        </div>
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

export function AdminPage() {
  const { invitations, bufferMinutes, setStatus, approveWithOverride, updateNote, setBufferMinutes, resetData } = useInvitations();
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(AUTH_KEY) === 'true');
  const [view, setView] = useState<CalendarView>('month');
  const [cursor, setCursor] = useState(() => new Date());
  const [filterDate, setFilterDate] = useState<string | undefined>();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const today = todayIso();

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

  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />;

  const handleSelect = (invitation: DanceInvitation) => setSelectedId(invitation.id);
  const handleShowDay = (iso: string) => {
    setFilterDate(iso || undefined);
    setView('list');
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
              {stats.pending.length} pending · {invitations.length} total records · {bufferMinutes}-minute travel buffer
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={resetData}
              className="rounded-sm border border-hhfg-mist/30 px-3 py-2 text-xs font-semibold text-hhfg-mist/80 hover:border-hhfg-mint hover:text-hhfg-mint"
            >
              Reset demo data
            </button>
            <button
              type="button"
              onClick={() => { sessionStorage.removeItem(AUTH_KEY); setAuthed(false); }}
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

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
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

            <AdminCalendar
              view={view}
              cursor={cursor}
              invitations={invitations}
              filterDate={filterDate}
              onSelect={handleSelect}
              onShowDay={handleShowDay}
              onCursorChange={setCursor}
            />
          </div>

          <aside className="min-w-0 space-y-4">
            <div className="border border-hhfg-sage bg-hhfg-surface">
              <div className="flex items-center justify-between border-b border-hhfg-forest/10 px-4 py-3">
                <h2 className="font-serif text-base text-hhfg-forest">Pending review</h2>
                <span className="rounded-full bg-hhfg-amber/15 px-2 py-0.5 text-[10px] font-semibold text-[#9a5b00]">{queue.length}</span>
              </div>
              {queue.length === 0 ? (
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
              </div>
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
            </div>
          </aside>
        </div>
      </div>

      {selected && (
        <InvitationInspector
          invitation={selected}
          invitations={invitations}
          bufferMinutes={bufferMinutes}
          onClose={() => setSelectedId(null)}
          onApprove={(id) => { setStatus(id, 'approved'); }}
          onDecline={(id) => { setStatus(id, 'declined'); }}
          onOverride={(id, note) => { approveWithOverride(id, note); }}
          onSaveNote={(id, note) => updateNote(id, note)}
        />
      )}
    </div>
  );
}
