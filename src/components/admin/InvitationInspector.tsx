import { useEffect, useState } from 'react';
import type { DanceInvitation } from '../../types/models';
import { detectScheduleConflict } from '../../utils/conflictDetector';
import { durationLabel, formatDate, formatWeekday, toTimeLabel } from '../../utils/dateUtils';
import { Modal } from '../Modal';
import { StatusBadge } from '../ArtTile';
import { AlertTriangle, Check, Clock, Download, FileIcon, MapPin, Notes, Users } from '../Icons';

interface InspectorProps {
  invitation: DanceInvitation | null;
  invitations: DanceInvitation[];
  bufferMinutes: number;
  busy?: boolean;
  actionError?: string | null;
  onClose: () => void;
  onApprove: (id: string) => void;
  onDecline: (id: string) => void;
  onOverride: (id: string, note?: string) => void;
  onSaveNote: (id: string, note: string) => void | Promise<void>;
  onGetLetterUrl?: (invitation: DanceInvitation) => Promise<string | null>;
}

function DetailRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 text-hhfg-emerald">{icon}</span>
      <div className="min-w-0">
        <dt className="text-[10px] font-semibold uppercase tracking-label text-hhfg-forest/45">{label}</dt>
        <dd className="mt-0.5 break-words text-sm leading-relaxed text-hhfg-forest">{children}</dd>
      </div>
    </div>
  );
}

function LetterPreview({ invitation }: { invitation: DanceInvitation }) {
  return (
    <div className="border border-hhfg-sage bg-white p-5 font-serif text-[13px] leading-relaxed text-hhfg-forest/85">
      <p className="text-right text-xs text-hhfg-forest/55">{formatDate(invitation.createdAt.slice(0, 10))}</p>
      <p className="mt-4 font-semibold">Hiyas ng Hagonoy Folkloric Group</p>
      <p className="text-xs text-hhfg-forest/60">Poblacion, Hagonoy, Bulacan</p>
      <p className="mt-4">Dear Officers,</p>
      <p className="mt-2">
        We, <strong>{invitation.inviterName}</strong>, respectfully invite your company to present a
        folk dance programme for our {invitation.danceType.toLowerCase()} on{' '}
        <strong>{formatWeekday(invitation.eventDate)}, {formatDate(invitation.eventDate)}</strong>,
        from <strong>{toTimeLabel(invitation.startTime)}</strong> to{' '}
        <strong>{toTimeLabel(invitation.endTime)}</strong>, at {invitation.location}. We request{' '}
        {invitation.dancerPairs} dancer pairs ({invitation.dancerPairs * 2} dancers).
      </p>
      <p className="mt-2">
        Please contact us at {invitation.contactNumber} for the programme and logistics.
      </p>
      <p className="mt-6">Sincerely,</p>
      <p className="mt-3 border-t border-hhfg-forest/20 pt-1 text-xs">{invitation.inviterName}</p>
      <p className="mt-4 border-t border-dashed border-hhfg-forest/20 pt-2 text-[10px] font-sans uppercase tracking-wider text-hhfg-forest/40">
        Generated preview from the submitted form · {invitation.letterFileName}
      </p>
    </div>
  );
}

export function InvitationInspector({
  invitation,
  invitations,
  bufferMinutes,
  busy = false,
  actionError = null,
  onClose,
  onApprove,
  onDecline,
  onOverride,
  onSaveNote,
  onGetLetterUrl,
}: InspectorProps) {
  const [note, setNote] = useState('');
  const [confirmOverride, setConfirmOverride] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [letterUrl, setLetterUrl] = useState<string | null>(null);
  const [letterLoading, setLetterLoading] = useState(false);
  const [letterChecked, setLetterChecked] = useState(false);

  useEffect(() => {
    setNote(invitation?.adminNote ?? '');
    setConfirmOverride(false);
    setShowLetter(false);
    setNoteSaved(false);
    setSavingNote(false);
    setLetterUrl(null);
    setLetterLoading(false);
    setLetterChecked(false);
  }, [invitation?.id]);

  if (!invitation) return null;

  const saveNote = () => {
    setSavingNote(true);
    setNoteSaved(false);
    Promise.resolve(onSaveNote(invitation.id, note))
      .then(() => setNoteSaved(true))
      .catch(() => setNoteSaved(false))
      .finally(() => setSavingNote(false));
  };

  const toggleLetter = () => {
    const next = !showLetter;
    setShowLetter(next);
    if (!next || letterChecked) return;

    setLetterLoading(true);
    Promise.resolve(onGetLetterUrl ? onGetLetterUrl(invitation) : null)
      .then((url) => setLetterUrl(url))
      .catch(() => setLetterUrl(null))
      .finally(() => {
        setLetterLoading(false);
        setLetterChecked(true);
      });
  };

  const conflict = detectScheduleConflict(invitation, invitations, bufferMinutes);
  const isFuture = invitation.eventDate >= new Date().toISOString().slice(0, 10);
  const sameDayTotal = conflict.totalDancerPairs;
  const overCapacity = sameDayTotal > 16;

  return (
    <Modal
      open
      onClose={onClose}
      title={invitation.inviterName}
      subtitle={`${formatDate(invitation.eventDate)} · ${toTimeLabel(invitation.startTime)} – ${toTimeLabel(invitation.endTime)}`}
      size="lg"
      footer={
        <div className="space-y-2">
          {actionError && (
            <p role="alert" className="border border-hhfg-crimson/35 bg-hhfg-crimson/5 px-3 py-2 text-xs leading-relaxed text-[#8f1d1d]">
              {actionError}
            </p>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={saveNote}
              disabled={busy || savingNote}
              className="btn-outline w-full px-4 py-2.5 text-xs disabled:opacity-50 sm:mr-auto sm:w-auto"
            >
              <Notes width={15} height={15} /> {savingNote ? 'Saving note…' : noteSaved ? 'Note saved' : 'Save admin note'}
            </button>
            {invitation.status !== 'declined' && (
              <button type="button" onClick={() => onDecline(invitation.id)} disabled={busy} className="btn-outline w-full border-hhfg-crimson/40 px-4 py-2.5 text-xs text-[#a51d1d] hover:bg-hhfg-crimson/5 disabled:opacity-50 sm:w-auto">
                Decline
              </button>
            )}
            {invitation.status === 'pending' && !invitation.hasConflict && (
              <button type="button" onClick={() => onApprove(invitation.id)} disabled={busy} className="btn-primary w-full px-4 py-2.5 text-xs disabled:opacity-50 sm:w-auto">
                <Check width={15} height={15} /> {busy ? 'Saving…' : 'Approve'}
              </button>
            )}
            {invitation.status === 'pending' && invitation.hasConflict && (
              confirmOverride ? (
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                  <button type="button" onClick={() => onOverride(invitation.id, note)} disabled={busy} className="btn w-full bg-hhfg-crimson px-4 py-2.5 text-xs text-white hover:bg-[#b91c1c] disabled:opacity-50 sm:w-auto">
                    {busy ? 'Saving…' : 'Confirm override'}
                  </button>
                  <button type="button" onClick={() => setConfirmOverride(false)} disabled={busy} className="btn-outline w-full px-3 py-2.5 text-xs disabled:opacity-50 sm:w-auto">
                    Cancel
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmOverride(true)} disabled={busy} className="btn w-full bg-hhfg-crimson px-4 py-2.5 text-xs text-white hover:bg-[#b91c1c] disabled:opacity-50 sm:w-auto">
                  Accept despite conflict
                </button>
              )
            )}
            {invitation.status === 'approved' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-hhfg-emerald">
                <Check width={15} height={15} /> {invitation.conflictOverridden ? 'Approved with override' : 'Approved'}
              </span>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={invitation.status} conflict={invitation.hasConflict} />
          {invitation.conflictOverridden && (
            <span className="rounded-full border border-hhfg-emerald/30 bg-hhfg-emerald/10 px-2.5 py-0.5 text-[11px] font-semibold text-hhfg-emerald">
              Override recorded
            </span>
          )}
          <span className="text-[11px] text-hhfg-forest/45">Ref {invitation.id}</span>
        </div>

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailRow icon={<Clock width={16} height={16} />} label="Schedule">
            {formatWeekday(invitation.eventDate)}, {formatDate(invitation.eventDate)}
            <br />
            {toTimeLabel(invitation.startTime)} – {toTimeLabel(invitation.endTime)} ({durationLabel(invitation.startTime, invitation.endTime)})
          </DetailRow>
          <DetailRow icon={<MapPin width={16} height={16} />} label="Location">{invitation.location}</DetailRow>
          <DetailRow icon={<Users width={16} height={16} />} label="Dancers requested">
            {invitation.dancerPairs} pairs · {invitation.dancerPairs * 2} dancers
          </DetailRow>
          <DetailRow icon={<FileIcon width={16} height={16} />} label="Contact">
            {invitation.contactNumber}
            {invitation.contactEmail && <><br />{invitation.contactEmail}</>}
          </DetailRow>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-3 border border-hhfg-sage bg-hhfg-mist/40 px-4 py-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-label text-hhfg-forest/45">Invitation type</p>
            <p className="text-sm font-medium text-hhfg-forest">{invitation.danceType}</p>
          </div>
          <button
            type="button"
            onClick={toggleLetter}
            className="inline-flex items-center gap-1.5 border border-hhfg-forest/25 bg-white px-3 py-1.5 text-xs font-semibold text-hhfg-forest hover:border-hhfg-emerald"
            aria-expanded={showLetter}
          >
            <FileIcon width={14} height={14} /> {showLetter ? 'Hide letter' : 'Preview / download letter'}
          </button>
        </div>

        {showLetter && (
          <div className="space-y-3">
            <LetterPreview invitation={invitation} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="truncate text-xs text-hhfg-forest/50">{invitation.letterFileName}</p>
              {letterLoading ? (
                <span role="status" className="text-xs text-hhfg-forest/55">Preparing download link…</span>
              ) : letterUrl ? (
                <a
                  href={letterUrl}
                  download={invitation.letterFileName}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline px-3 py-1.5 text-xs"
                >
                  <Download width={14} height={14} /> Download original
                </a>
              ) : (
                <span className="text-xs text-hhfg-forest/50">Original file unavailable</span>
              )}
            </div>
            {!letterLoading && letterChecked && !letterUrl && (
              <p className="text-[11px] text-hhfg-forest/45">
                The original letter file is not stored for this record. This preview shows the submitted details.
              </p>
            )}
          </div>
        )}

        {invitation.hasConflict && (
          <div className="border border-hhfg-crimson/40 bg-hhfg-crimson/5">
            <div className="flex items-center gap-2 border-b border-hhfg-crimson/20 px-4 py-2.5">
              <AlertTriangle width={17} height={17} className="text-[#b91c1c]" />
              <h4 className="text-sm font-semibold text-[#8f1d1d]">Schedule conflict detected</h4>
            </div>
            <div className="space-y-3 px-4 py-3">
              <p className="text-xs leading-relaxed text-hhfg-forest/70">
                This request overlaps another live booking on {formatDate(invitation.eventDate)}, or
                falls inside the {bufferMinutes}-minute travel and preparation buffer. Overlaps are
                listed below.
              </p>
              {conflict.conflicts.map(({ invitation: other, overlapMinutes }) => (
                <div key={other.id} className="border border-hhfg-crimson/20 bg-white p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-hhfg-forest">{other.inviterName}</p>
                      <p className="text-[11px] text-hhfg-forest/60">{other.location}</p>
                    </div>
                    <StatusBadge status={other.status} />
                  </div>
                  <dl className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-hhfg-forest/70 sm:grid-cols-3">
                    <div>
                      <dt className="text-hhfg-forest/40">Time</dt>
                      <dd>{toTimeLabel(other.startTime)} – {toTimeLabel(other.endTime)}</dd>
                    </div>
                    <div>
                      <dt className="text-hhfg-forest/40">Pairs</dt>
                      <dd>{other.dancerPairs} · {other.danceType}</dd>
                    </div>
                    <div>
                      <dt className="text-hhfg-forest/40">Overlap</dt>
                      <dd>{overlapMinutes > 0 ? `${overlapMinutes} min shared` : `Under ${bufferMinutes} min gap`}</dd>
                    </div>
                  </dl>
                </div>
              ))}
              <div className={`flex items-center justify-between gap-3 border-t border-hhfg-crimson/20 pt-2 text-xs ${overCapacity ? 'text-[#8f1d1d]' : 'text-hhfg-forest/70'}`}>
                <span className="flex items-center gap-1.5"><Users width={13} height={13} /> Same-day total</span>
                <span className="font-semibold">
                  {sameDayTotal} pairs ({sameDayTotal * 2} dancers) across {conflict.liveBookingsOnDate} live bookings
                </span>
              </div>
              {overCapacity && (
                <p className="text-[11px] leading-relaxed text-[#8f1d1d]">
                  The troupe fields 16 pairs at most. This day exceeds that ceiling — split the company
                  or move one booking before approving.
                </p>
              )}
            </div>
          </div>
        )}

        {!invitation.hasConflict && !invitation.conflictOverridden && invitation.status !== 'declined' && (
          <div className="grid grid-cols-1 gap-2 border border-hhfg-emerald/25 bg-hhfg-emerald/5 px-4 py-3 text-xs text-hhfg-forest/70 sm:grid-cols-2">
            <p className="flex items-center gap-1.5"><Check width={14} height={14} className="text-hhfg-emerald" /> No overlap on this date</p>
            <p className="flex items-center gap-1.5"><Users width={14} height={14} className="text-hhfg-emerald" /> {sameDayTotal} pairs booked that day</p>
          </div>
        )}

        <div>
          <label htmlFor="adminNote" className="field-label">Admin note</label>
          <textarea
            id="adminNote"
            rows={3}
            value={note}
            onChange={(e) => { setNote(e.target.value); setNoteSaved(false); }}
            placeholder="e.g., Split into Team A & Team B; Team A dances at 3 PM."
            className="field resize-y"
          />
          <p className="mt-1.5 text-[11px] text-hhfg-forest/45">
            Notes stay internal and are saved with the invitation record.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hhfg-forest/10 pt-3 text-[11px] text-hhfg-forest/45">
          <span>Submitted {formatDate(invitation.createdAt.slice(0, 10))}</span>
          <span>{isFuture ? 'Upcoming event' : 'Past event'}</span>
        </div>
      </div>
    </Modal>
  );
}
