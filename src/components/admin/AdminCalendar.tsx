import { useMemo } from 'react';
import type { DanceInvitation } from '../../types/models';
import {
  addDays,
  addMonths,
  daysInMonthGrid,
  formatShortDate,
  formatWeekday,
  isWeekend,
  monthLabel,
  startOfWeek,
  toDate,
  toIso,
  toTimeLabel,
  todayIso,
} from '../../utils/dateUtils';
import { ChevronLeft, ChevronRight, MapPin, Users } from '../Icons';

export type CalendarView = 'month' | 'week' | 'list';

const statusDot: Record<string, string> = {
  approved: 'bg-hhfg-emerald',
  pending: 'bg-hhfg-amber',
  declined: 'bg-hhfg-slate',
};

function chipClasses(invitation: DanceInvitation) {
  if (invitation.hasConflict) return 'border-l-hhfg-crimson bg-hhfg-crimson/10 text-[#8f1d1d] hover:bg-hhfg-crimson/15';
  if (invitation.status === 'approved') return 'border-l-hhfg-emerald bg-hhfg-emerald/10 text-hhfg-forest hover:bg-hhfg-emerald/15';
  if (invitation.status === 'declined') return 'border-l-hhfg-slate bg-hhfg-slate/10 text-hhfg-slate hover:bg-hhfg-slate/15';
  return 'border-l-hhfg-amber bg-hhfg-amber/10 text-[#7a4a02] hover:bg-hhfg-amber/15';
}

interface CalendarProps {
  view: CalendarView;
  cursor: Date;
  invitations: DanceInvitation[];
  filterDate?: string;
  onSelect: (invitation: DanceInvitation) => void;
  onShowDay: (iso: string) => void;
  onCursorChange: (date: Date) => void;
}

function EventChip({ invitation, onSelect, dense = false }: { invitation: DanceInvitation; onSelect: (i: DanceInvitation) => void; dense?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(invitation)}
      className={`w-full border-l-2 px-1.5 py-1 text-left text-[10px] leading-tight transition-colors ${chipClasses(invitation)}`}
      title={`${invitation.inviterName} · ${toTimeLabel(invitation.startTime)}–${toTimeLabel(invitation.endTime)}`}
    >
      <span className="block font-semibold tabular-nums">{toTimeLabel(invitation.startTime)}</span>
      {!dense && <span className="block truncate opacity-80">{invitation.inviterName}</span>}
    </button>
  );
}

export function AdminCalendar({ view, cursor, invitations, filterDate, onSelect, onShowDay, onCursorChange }: CalendarProps) {
  const today = todayIso();
  const byDate = useMemo(() => {
    const map = new Map<string, DanceInvitation[]>();
    [...invitations]
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
      .forEach((item) => {
        const list = map.get(item.eventDate) ?? [];
        list.push(item);
        map.set(item.eventDate, list);
      });
    return map;
  }, [invitations]);

  const move = (direction: -1 | 1) => {
    onCursorChange(view === 'month' ? addMonths(cursor, direction) : toDate(addDays(toIso(cursor), direction * 7)));
  };

  const rangeLabel =
    view === 'month'
      ? monthLabel(cursor)
      : view === 'week'
        ? `${formatShortDate(startOfWeek(toIso(cursor)))} – ${formatShortDate(addDays(startOfWeek(toIso(cursor)), 6))}, ${toDate(startOfWeek(toIso(cursor))).getFullYear()}`
        : 'All invitations';

  return (
    <section className="border border-hhfg-sage bg-hhfg-surface">
      <header className="flex flex-col gap-3 border-b border-hhfg-forest/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-lg text-hhfg-forest">{rangeLabel}</h2>
          <p className="text-[11px] text-hhfg-forest/50">
            {view === 'list' ? 'Agenda of every request and confirmed booking' : 'Select an entry to inspect and act on it'}
          </p>
        </div>
        {view !== 'list' && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => onCursorChange(new Date())} className="btn-outline px-3 py-1.5 text-xs">
              Today
            </button>
            <div className="flex">
              <button
                type="button"
                onClick={() => move(-1)}
                className="rounded-l-sm border border-hhfg-forest/20 p-1.5 text-hhfg-forest/70 hover:bg-hhfg-mist"
                aria-label={view === 'month' ? 'Previous month' : 'Previous week'}
              >
                <ChevronLeft width={16} height={16} />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                className="rounded-r-sm border border-l-0 border-hhfg-forest/20 p-1.5 text-hhfg-forest/70 hover:bg-hhfg-mist"
                aria-label={view === 'month' ? 'Next month' : 'Next week'}
              >
                <ChevronRight width={16} height={16} />
              </button>
            </div>
          </div>
        )}
      </header>

      {view === 'month' && (
        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-7 border-b border-hhfg-forest/10 bg-hhfg-mist/50">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <div key={day} className="px-2 py-2 text-[10px] font-semibold uppercase tracking-label text-hhfg-forest/50">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {daysInMonthGrid(cursor).map((iso) => {
                const events = byDate.get(iso) ?? [];
                const inMonth = toDate(iso).getMonth() === cursor.getMonth();
                const isToday = iso === today;
                return (
                  <div
                    key={iso}
                    className={`min-h-[116px] border-b border-r border-hhfg-forest/8 p-1.5 last:border-r-0 ${
                      inMonth ? 'bg-hhfg-surface' : 'bg-hhfg-mist/40'
                    } ${isWeekend(iso) && inMonth ? 'bg-hhfg-mist/50' : ''}`}
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ${
                          isToday ? 'bg-hhfg-forest text-hhfg-mint' : inMonth ? 'text-hhfg-forest/75' : 'text-hhfg-forest/30'
                        }`}
                      >
                        {toDate(iso).getDate()}
                      </span>
                      {events.some((e) => e.hasConflict) && <span className="h-1.5 w-1.5 rounded-full bg-hhfg-crimson" aria-label="Conflict on this day" />}
                    </div>
                    <div className="space-y-1">
                      {events.slice(0, 2).map((event) => (
                        <EventChip key={event.id} invitation={event} onSelect={onSelect} />
                      ))}
                      {events.length > 2 && (
                        <button
                          type="button"
                          onClick={() => onShowDay(iso)}
                          className="w-full px-1.5 py-0.5 text-left text-[10px] font-semibold text-hhfg-emerald hover:underline"
                        >
                          +{events.length - 2} more
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {view === 'week' && (
        <div className="overflow-x-auto">
          <div className="grid min-w-[840px] grid-cols-7">
            {Array.from({ length: 7 }, (_, i) => {
              const iso = addDays(startOfWeek(toIso(cursor)), i);
              const events = byDate.get(iso) ?? [];
              const isToday = iso === today;
              return (
                <div key={iso} className={`min-h-[380px] border-r border-hhfg-forest/8 last:border-r-0 ${isToday ? 'bg-hhfg-mist/50' : ''}`}>
                  <div className={`border-b border-hhfg-forest/10 px-2 py-2 text-center ${isToday ? 'bg-hhfg-forest text-hhfg-mist' : 'bg-hhfg-mist/40'}`}>
                    <p className={`text-[10px] font-semibold uppercase tracking-label ${isToday ? 'text-hhfg-mint' : 'text-hhfg-forest/50'}`}>
                      {formatWeekday(iso).slice(0, 3)}
                    </p>
                    <p className={`font-serif text-lg leading-tight ${isToday ? 'text-hhfg-mist' : 'text-hhfg-forest'}`}>
                      {toDate(iso).getDate()}
                    </p>
                  </div>
                  <div className="space-y-1.5 p-1.5">
                    {events.length === 0 && <p className="px-1 pt-2 text-[10px] text-hhfg-forest/25">No bookings</p>}
                    {events.map((event) => (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => onSelect(event)}
                        className={`w-full border-l-2 p-2 text-left transition-colors ${chipClasses(event)}`}
                      >
                        <span className="flex items-center gap-1 text-[10px] font-semibold">
                          {toTimeLabel(event.startTime)} – {toTimeLabel(event.endTime)}
                          {event.hasConflict && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-hhfg-crimson" />}
                        </span>
                        <span className="mt-1 block truncate text-[11px] font-medium">{event.inviterName}</span>
                        <span className="mt-0.5 block truncate text-[10px] opacity-70">{event.location.split(',')[0]}</span>
                        <span className="mt-1 inline-flex items-center gap-1 text-[10px] opacity-70">
                          <Users width={10} height={10} /> {event.dancerPairs} pairs
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === 'list' && (
        <div>
          {filterDate && (
            <div className="flex items-center justify-between border-b border-hhfg-forest/10 bg-hhfg-mist/50 px-4 py-2 text-xs">
              <span className="font-medium text-hhfg-forest">Showing {formatShortDate(filterDate)} only</span>
              <button type="button" onClick={() => onShowDay('')} className="font-semibold text-hhfg-emerald hover:underline">
                Show all dates
              </button>
            </div>
          )}
          {[...invitations]
            .filter((item) => !filterDate || item.eventDate === filterDate)
            .sort((a, b) => a.eventDate.localeCompare(b.eventDate) || a.startTime.localeCompare(b.startTime))
            .map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className="flex w-full flex-col gap-2 border-b border-hhfg-forest/8 px-4 py-3 text-left transition-colors hover:bg-hhfg-mist/50 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex w-full items-center gap-3 sm:w-44 sm:shrink-0">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${item.hasConflict ? 'bg-hhfg-crimson' : statusDot[item.status]}`} />
                  <span className="text-xs font-semibold text-hhfg-forest">
                    {formatShortDate(item.eventDate)}
                    <span className="ml-2 font-normal text-hhfg-forest/50">{toTimeLabel(item.startTime)}</span>
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-hhfg-forest">{item.inviterName}</p>
                  <p className="flex items-center gap-1 truncate text-[11px] text-hhfg-forest/55">
                    <MapPin width={11} height={11} /> {item.location}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-[11px]">
                  <span className="rounded-sm bg-hhfg-mist px-2 py-0.5 font-medium text-hhfg-emerald">{item.danceType}</span>
                  <span className="flex items-center gap-1 text-hhfg-forest/60"><Users width={11} height={11} /> {item.dancerPairs}</span>
                  <span className={`rounded-full px-2 py-0.5 font-semibold ${
                    item.hasConflict
                      ? 'bg-hhfg-crimson/10 text-[#a51d1d]'
                      : item.status === 'approved'
                        ? 'bg-hhfg-emerald/10 text-hhfg-emerald'
                        : item.status === 'declined'
                          ? 'bg-hhfg-slate/10 text-hhfg-slate'
                          : 'bg-hhfg-amber/10 text-[#9a5b00]'
                  }`}>
                    {item.hasConflict ? 'Conflict' : item.status}
                  </span>
                </div>
              </button>
            ))}
          {invitations.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-hhfg-forest/50">No invitations on record.</p>
          )}
        </div>
      )}
    </section>
  );
}
