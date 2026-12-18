import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DanceInvitationType } from '../types/models';
import { useUpcomingEvents } from '../hooks/usePublicData';
import {
  evaluateAgainstApprovedEvents,
  submitInvitation,
  type SubmittedInvitation,
} from '../services/invitation.service';
import { durationLabel, formatDate, todayIso, toTimeLabel } from '../utils/dateUtils';
import { AlertTriangle, ArrowRight, CalendarIcon, Check, Clock, FileIcon, MapPin, Users, CloseIcon, QrIcon } from '../components/Icons';

const DANCE_TYPES: { value: DanceInvitationType; copy: string }[] = [
  { value: 'Cultural Show', copy: 'Stage programme, school event, or cultural night.' },
  { value: 'Street Dance', copy: 'Parade route or open-air street performance.' },
  { value: 'Fiesta / Parade', copy: 'Town fiesta, procession, or barangay patronal celebration.' },
  { value: 'Special Event', copy: 'Weddings, anniversaries, and private celebrations.' },
];

const ACCEPTED_FILES = '.pdf,.docx,.jpg,.jpeg,.png';
const MAX_FILE_MB = 10;

interface FormState {
  inviterName: string;
  contactNumber: string;
  contactEmail: string;
  location: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  danceType: DanceInvitationType | '';
  dancerPairs: string;
}

type Errors = Partial<Record<keyof FormState | 'letter', string>>;

const emptyForm: FormState = {
  inviterName: '',
  contactNumber: '',
  contactEmail: '',
  location: '',
  eventDate: '',
  startTime: '',
  endTime: '',
  danceType: '',
  dancerPairs: '4',
};

function formatPhMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  const parts = [digits.slice(0, 4), digits.slice(4, 7), digits.slice(7, 11)].filter(Boolean);
  return parts.join('-');
}

function displayMobile(digits: string): string {
  return digits.length === 11 ? `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}` : digits;
}

function validate(form: FormState, letter: File | null): Errors {
  const errors: Errors = {};
  if (form.inviterName.trim().length < 3) errors.inviterName = 'Enter the name of the person or organization inviting us.';

  const digits = form.contactNumber.replace(/\D/g, '');
  if (!digits) errors.contactNumber = 'A mobile number is required.';
  else if (!/^09\d{9}$/.test(digits)) errors.contactNumber = 'Use a Philippine mobile number: 09XX-XXX-XXXX.';

  if (form.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.contactEmail.trim())) {
    errors.contactEmail = 'Check the email address, or leave it blank.';
  }

  if (form.location.trim().length < 6) errors.location = 'Include the venue and the barangay or municipality.';

  if (!form.eventDate) errors.eventDate = 'Choose the event date.';
  else if (form.eventDate < todayIso()) errors.eventDate = 'The event date cannot be in the past.';

  if (!form.startTime) errors.startTime = 'Set the start time.';
  if (!form.endTime) errors.endTime = 'Set the end time.';
  if (form.startTime && form.endTime && form.endTime <= form.startTime) {
    errors.endTime = 'The end time must be after the start time.';
  }

  if (!form.danceType) errors.danceType = 'Select the type of invitation.';

  const pairs = Number(form.dancerPairs);
  if (!Number.isInteger(pairs) || pairs < 2 || pairs > 12) {
    errors.dancerPairs = 'Enter a whole number from 2 to 12 pairs.';
  }

  if (!letter) errors.letter = 'Attach the formal invitation letter.';
  else if (!/\.(pdf|docx|jpe?g|png)$/i.test(letter.name)) errors.letter = 'Accepted formats: PDF, DOCX, JPG, PNG.';
  else if (letter.size > MAX_FILE_MB * 1024 * 1024) errors.letter = `Keep the file under ${MAX_FILE_MB} MB.`;

  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-[#b91c1c]">
      {message}
    </p>
  );
}

export function InvitePage() {
  const { data: approvedEvents } = useUpcomingEvents();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [letter, setLetter] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [reference, setReference] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedInvitation | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (reference) window.scrollTo({ top: 0, behavior: 'auto' });
  }, [reference]);

  const pairs = Number(form.dancerPairs) || 0;
  const endTimeInvalid = form.startTime && form.endTime && form.endTime <= form.startTime;

  const conflictPreview = useMemo(() => {
    if (!form.eventDate || !form.startTime || !form.endTime || endTimeInvalid) return null;
    return evaluateAgainstApprovedEvents(
      {
        eventDate: form.eventDate,
        startTime: form.startTime,
        endTime: form.endTime,
        dancerPairs: pairs,
      },
      approvedEvents,
    );
  }, [form.eventDate, form.startTime, form.endTime, pairs, approvedEvents, endTimeInvalid]);

  const update = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const pickFile = (file: File | undefined) => {
    if (!file) return;
    setLetter(file);
    setErrors((current) => ({ ...current, letter: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(form, letter);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstField = document.querySelector<HTMLElement>('[aria-invalid="true"]');
      firstField?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const created = await submitInvitation(
        {
          inviterName: form.inviterName,
          contactNumber: form.contactNumber,
          emailOrSocial: form.contactEmail || undefined,
          location: form.location,
          eventDate: form.eventDate,
          startTime: form.startTime,
          endTime: form.endTime,
          danceType: form.danceType as DanceInvitationType,
          dancerPairs: pairs,
        },
        letter!,
      );
      setSubmitted(created);
      setReference(`HHFG-${created.id.slice(0, 8).toUpperCase()}`);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Could not send the invitation request. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setLetter(null);
    setErrors({});
    setSubmitError('');
    setReference(null);
    setSubmitted(null);
  };

  if (reference) {
    return (
      <div className="bg-hhfg-mist">
        <div className="container-page max-w-3xl py-14">
          <div className="border border-hhfg-sage bg-hhfg-surface p-7 sm:p-9">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-hhfg-emerald text-white">
              <Check width={24} height={24} />
            </span>
            <p className="eyebrow mt-5">Request received</p>
            <h1 className="mt-2 font-serif text-3xl leading-tight text-hhfg-forest">Salamat. Your invitation is with the officers.</h1>
            <p className="mt-3 text-sm leading-relaxed text-hhfg-forest/70">
              Reference <strong className="text-hhfg-forest">{reference}</strong>. The troupe reviews
              requests weekly and will contact you at your provided number. The request now appears in
              the admin calendar marked as pending.
            </p>

            {submitted && (
              <dl className="mt-6 grid grid-cols-1 gap-px overflow-hidden border border-hhfg-sage bg-hhfg-forest/12 text-sm sm:grid-cols-2">
                <div className="bg-hhfg-surface p-4">
                  <dt className="text-[10px] font-semibold uppercase tracking-label text-hhfg-forest/45">Organization</dt>
                  <dd className="mt-1 font-medium text-hhfg-forest">{submitted.inviterName}</dd>
                </div>
                <div className="bg-hhfg-surface p-4">
                  <dt className="text-[10px] font-semibold uppercase tracking-label text-hhfg-forest/45">Contact</dt>
                  <dd className="mt-1 font-medium text-hhfg-forest">{displayMobile(submitted.contactNumber)}</dd>
                </div>
                <div className="bg-hhfg-surface p-4">
                  <dt className="text-[10px] font-semibold uppercase tracking-label text-hhfg-forest/45">Date &amp; time</dt>
                  <dd className="mt-1 font-medium text-hhfg-forest">
                    {formatDate(submitted.eventDate)} · {toTimeLabel(submitted.startTime)}–{toTimeLabel(submitted.endTime)}
                  </dd>
                </div>
                <div className="bg-hhfg-surface p-4">
                  <dt className="text-[10px] font-semibold uppercase tracking-label text-hhfg-forest/45">Programme</dt>
                  <dd className="mt-1 font-medium text-hhfg-forest">{submitted.danceType} · {submitted.dancerPairs} pairs</dd>
                </div>
              </dl>
            )}

            {conflictPreview?.hasConflict && (
              <div className="mt-4 flex gap-3 border border-hhfg-crimson/35 bg-hhfg-crimson/5 p-4 text-sm">
                <AlertTriangle width={18} height={18} className="mt-0.5 shrink-0 text-[#b91c1c]" />
                <p className="leading-relaxed text-hhfg-forest/75">
                  The date you picked overlaps an approved booking on the troupe's schedule. The officers
                  may offer an adjusted time or split the company into two teams. Your request is
                  still recorded.
                </p>
              </div>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={resetForm} className="btn-forest">Submit another request</button>
              <Link to="/events" className="btn-outline">See the troupe's events</Link>
            </div>
            <p className="mt-5 border-t border-hhfg-forest/10 pt-4 text-xs leading-relaxed text-hhfg-forest/50">
              Honorarium, transportation, and logistics are discussed directly with your contact
              number. No payment is collected through this site.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-hhfg-mist">
      <section className="border-b border-hhfg-sage bg-gradient-to-b from-hhfg-sage/45 to-hhfg-surface">
        <div className="container-page py-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-label text-hhfg-emerald">
                <QrIcon width={14} height={14} /> Dance invitation form
              </p>
              <h1 className="mt-3 font-serif text-[2.15rem] leading-[1.1] text-hhfg-forest sm:text-[2.6rem]">Invite us to perform</h1>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-hhfg-forest/70">
                Tell us the date, venue, and programme you have in mind. Requests go straight to the
                officers' calendar, and the troupe replies through your contact number.
              </p>
            </div>
            <div className="border-l-2 border-hhfg-leaf pl-5">
              <p className="text-[10px] font-semibold uppercase tracking-label text-hhfg-forest/45">Before you start</p>
              <ul className="mt-2 space-y-2 text-[13px] leading-relaxed text-hhfg-forest/70">
                <li className="flex gap-2"><Check width={15} height={15} className="mt-0.5 shrink-0 text-hhfg-emerald" /> A formal invitation letter (PDF, DOCX, JPG, or PNG).</li>
                <li className="flex gap-2"><Check width={15} height={15} className="mt-0.5 shrink-0 text-hhfg-emerald" /> The venue and barangay or municipality.</li>
                <li className="flex gap-2"><Check width={15} height={15} className="mt-0.5 shrink-0 text-hhfg-emerald" /> A reachable mobile number in 09XX-XXX-XXXX format.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page grid grid-cols-1 gap-8 py-10 lg:grid-cols-[1.55fr_0.85fr] lg:items-start">
        <form onSubmit={handleSubmit} noValidate className="border border-hhfg-sage bg-hhfg-surface p-5 sm:p-7">
          <fieldset className="border-b border-hhfg-forest/10 pb-6">
            <legend className="flex items-center gap-2 font-serif text-lg text-hhfg-forest">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-hhfg-forest text-[11px] font-sans text-hhfg-mint">1</span>
              Who is inviting the troupe
            </legend>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="inviterName" className="field-label">Name of inviter / organization <span className="text-hhfg-crimson">*</span></label>
                <input
                  id="inviterName"
                  type="text"
                  value={form.inviterName}
                  onChange={(e) => update('inviterName', e.target.value)}
                  aria-invalid={!!errors.inviterName}
                  aria-describedby={errors.inviterName ? 'inviterName-error' : undefined}
                  placeholder="e.g., Barangay San Juan Fiesta Committee"
                  className={`field ${errors.inviterName ? 'field-error' : ''}`}
                  autoComplete="organization"
                />
                <FieldError id="inviterName-error" message={errors.inviterName} />
              </div>

              <div>
                <label htmlFor="contactNumber" className="field-label">Contact number <span className="text-hhfg-crimson">*</span></label>
                <input
                  id="contactNumber"
                  type="tel"
                  inputMode="numeric"
                  value={form.contactNumber}
                  onChange={(e) => update('contactNumber', formatPhMobile(e.target.value))}
                  aria-invalid={!!errors.contactNumber}
                  aria-describedby={errors.contactNumber ? 'contactNumber-error' : 'contactNumber-hint'}
                  placeholder="0917-482-3391"
                  className={`field ${errors.contactNumber ? 'field-error' : ''}`}
                  autoComplete="tel"
                />
                <p id="contactNumber-hint" className="mt-1.5 text-xs text-hhfg-forest/45">Philippine mobile format, 09XX-XXX-XXXX.</p>
                <FieldError id="contactNumber-error" message={errors.contactNumber} />
              </div>

              <div>
                <label htmlFor="contactEmail" className="field-label">Email or Facebook link <span className="font-normal text-hhfg-forest/45">(optional)</span></label>
                <input
                  id="contactEmail"
                  type="text"
                  value={form.contactEmail}
                  onChange={(e) => update('contactEmail', e.target.value)}
                  aria-invalid={!!errors.contactEmail}
                  aria-describedby={errors.contactEmail ? 'contactEmail-error' : 'contactEmail-hint'}
                  placeholder="name@example.com or facebook.com/page"
                  className={`field ${errors.contactEmail ? 'field-error' : ''}`}
                />
                <p id="contactEmail-hint" className="mt-1.5 text-xs text-hhfg-forest/45">We use this only to send the confirmation letter.</p>
                <FieldError id="contactEmail-error" message={errors.contactEmail} />
              </div>
            </div>
          </fieldset>

          <fieldset className="border-b border-hhfg-forest/10 py-6">
            <legend className="flex items-center gap-2 font-serif text-lg text-hhfg-forest">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-hhfg-forest text-[11px] font-sans text-hhfg-mint">2</span>
              When and where
            </legend>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="location" className="field-label">Venue and barangay / municipality <span className="text-hhfg-crimson">*</span></label>
                <input
                  id="location"
                  type="text"
                  value={form.location}
                  onChange={(e) => update('location', e.target.value)}
                  aria-invalid={!!errors.location}
                  aria-describedby={errors.location ? 'location-error' : undefined}
                  placeholder="e.g., Barangay San Juan Covered Court, Hagonoy, Bulacan"
                  className={`field ${errors.location ? 'field-error' : ''}`}
                />
                <FieldError id="location-error" message={errors.location} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="eventDate" className="field-label">Event date <span className="text-hhfg-crimson">*</span></label>
                <input
                  id="eventDate"
                  type="date"
                  min={todayIso()}
                  value={form.eventDate}
                  onChange={(e) => update('eventDate', e.target.value)}
                  aria-invalid={!!errors.eventDate}
                  aria-describedby={errors.eventDate ? 'eventDate-error' : undefined}
                  className={`field ${errors.eventDate ? 'field-error' : ''}`}
                />
                <FieldError id="eventDate-error" message={errors.eventDate} />
              </div>

              <div>
                <label htmlFor="startTime" className="field-label">Start time <span className="text-hhfg-crimson">*</span></label>
                <input
                  id="startTime"
                  type="time"
                  value={form.startTime}
                  onChange={(e) => update('startTime', e.target.value)}
                  aria-invalid={!!errors.startTime}
                  aria-describedby={errors.startTime ? 'startTime-error' : undefined}
                  className={`field ${errors.startTime ? 'field-error' : ''}`}
                />
                <FieldError id="startTime-error" message={errors.startTime} />
              </div>

              <div>
                <label htmlFor="endTime" className="field-label">End time <span className="text-hhfg-crimson">*</span></label>
                <input
                  id="endTime"
                  type="time"
                  min={form.startTime || undefined}
                  value={form.endTime}
                  onChange={(e) => update('endTime', e.target.value)}
                  aria-invalid={!!errors.endTime}
                  aria-describedby={errors.endTime ? 'endTime-error' : 'endTime-hint'}
                  className={`field ${errors.endTime ? 'field-error' : ''}`}
                />
                <p id="endTime-hint" className="mt-1.5 text-xs text-hhfg-forest/45">
                  {form.startTime && form.endTime && !endTimeInvalid
                    ? `Programme window: ${durationLabel(form.startTime, form.endTime)} (setup and travel are separate).`
                    : 'Include ingress and egress time.'}
                </p>
                <FieldError id="endTime-error" message={errors.endTime} />
              </div>
            </div>
          </fieldset>

          <fieldset className="border-b border-hhfg-forest/10 py-6">
            <legend className="flex items-center gap-2 font-serif text-lg text-hhfg-forest">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-hhfg-forest text-[11px] font-sans text-hhfg-mint">3</span>
              Programme requested
            </legend>

            <div className="mt-4">
              <span className="field-label">Type of dance invitation <span className="text-hhfg-crimson">*</span></span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Type of dance invitation" aria-invalid={!!errors.danceType}>
                {DANCE_TYPES.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer gap-3 rounded-sm border p-3.5 transition-colors ${
                      form.danceType === option.value
                        ? 'border-hhfg-emerald bg-hhfg-mist/70 ring-1 ring-hhfg-emerald/30'
                        : 'border-hhfg-forest/20 bg-white hover:border-hhfg-forest/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="danceType"
                      value={option.value}
                      checked={form.danceType === option.value}
                      onChange={() => update('danceType', option.value)}
                      className="mt-0.5 h-4 w-4 accent-[#2D6A3E]"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-hhfg-forest">{option.value}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-hhfg-forest/60">{option.copy}</span>
                    </span>
                  </label>
                ))}
              </div>
              <FieldError id="danceType-error" message={errors.danceType} />
            </div>

            <div className="mt-5">
              <label htmlFor="dancerPairs" className="field-label">Number of dancer pairs needed <span className="text-hhfg-crimson">*</span></label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-stretch border border-hhfg-forest/20 bg-white">
                  <button
                    type="button"
                    onClick={() => update('dancerPairs', String(Math.max(2, pairs - 1)))}
                    className="w-11 text-lg text-hhfg-forest transition-colors hover:bg-hhfg-mist disabled:opacity-40"
                    disabled={pairs <= 2}
                    aria-label="Remove one dancer pair"
                  >
                    −
                  </button>
                  <input
                    id="dancerPairs"
                    type="number"
                    min={2}
                    max={12}
                    step={1}
                    value={form.dancerPairs}
                    onChange={(e) => update('dancerPairs', e.target.value)}
                    aria-invalid={!!errors.dancerPairs}
                    aria-describedby="dancerPairs-hint"
                    className="w-16 border-x border-hhfg-forest/20 py-2.5 text-center text-sm font-semibold text-hhfg-forest focus:outline-none focus:ring-2 focus:ring-inset focus:ring-hhfg-emerald/30"
                  />
                  <button
                    type="button"
                    onClick={() => update('dancerPairs', String(Math.min(12, pairs + 1)))}
                    className="w-11 text-lg text-hhfg-forest transition-colors hover:bg-hhfg-mist disabled:opacity-40"
                    disabled={pairs >= 12}
                    aria-label="Add one dancer pair"
                  >
                    +
                  </button>
                </div>
                <p id="dancerPairs-hint" className="text-xs text-hhfg-forest/55">
                  {pairs >= 2 ? `${pairs} pairs = ${pairs * 2} dancers` : 'Two pairs minimum.'} · 12 pairs maximum
                </p>
              </div>
              <FieldError id="dancerPairs-error" message={errors.dancerPairs} />
            </div>
          </fieldset>

          <fieldset className="pt-6">
            <legend className="flex items-center gap-2 font-serif text-lg text-hhfg-forest">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-hhfg-forest text-[11px] font-sans text-hhfg-mint">4</span>
              Formal invitation letter
            </legend>

            <div className="mt-4">
              <label
                htmlFor="letter"
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files?.[0]); }}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed px-4 py-8 text-center transition-colors ${
                  dragging ? 'border-hhfg-emerald bg-hhfg-mist' : errors.letter ? 'border-hhfg-crimson/60 bg-hhfg-crimson/5' : 'border-hhfg-forest/30 bg-hhfg-mist/40 hover:border-hhfg-emerald'
                }`}
              >
                <FileIcon width={26} height={26} className="text-hhfg-emerald" />
                <span className="text-sm font-semibold text-hhfg-forest">
                  {letter ? 'Replace the attached letter' : 'Drop your letter here, or choose a file'}
                </span>
                <span className="text-xs text-hhfg-forest/55">PDF, DOCX, JPG, or PNG · up to {MAX_FILE_MB} MB</span>
                <input
                  ref={fileInputRef}
                  id="letter"
                  type="file"
                  accept={ACCEPTED_FILES}
                  className="sr-only"
                  aria-describedby={errors.letter ? 'letter-error' : undefined}
                  aria-invalid={!!errors.letter}
                  onChange={(e) => pickFile(e.target.files?.[0])}
                />
              </label>

              {letter && (
                <div className="mt-3 flex items-center justify-between gap-3 border border-hhfg-sage bg-white px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileIcon width={16} height={16} className="shrink-0 text-hhfg-emerald" />
                    <p className="truncate text-xs font-medium text-hhfg-forest">{letter.name}</p>
                    <span className="shrink-0 text-[11px] text-hhfg-forest/45">{(letter.size / 1024).toFixed(0)} KB</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setLetter(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                    className="rounded-sm p-1.5 text-hhfg-forest/50 hover:bg-hhfg-mist hover:text-hhfg-forest"
                    aria-label="Remove attached letter"
                  >
                    <CloseIcon width={16} height={16} />
                  </button>
                </div>
              )}
              <FieldError id="letter-error" message={errors.letter} />
            </div>

            <div className="mt-5 border-l-2 border-hhfg-leaf bg-hhfg-mist/60 px-4 py-3">
              <p className="text-xs leading-relaxed text-hhfg-forest/70">
                <strong className="font-semibold text-hhfg-forest">Please note:</strong> Honorarium,
                transportation, and logistics are excluded from this form and will be discussed
                directly via your provided contact number upon review.
              </p>
            </div>

            {submitError && (
              <p role="alert" className="mt-5 border border-hhfg-crimson/35 bg-hhfg-crimson/5 px-4 py-3 text-xs leading-relaxed text-[#8f1d1d]">
                {submitError}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3 border-t border-hhfg-forest/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-hhfg-forest/50">Fields marked <span className="text-hhfg-crimson">*</span> are required.</p>
              <button type="submit" disabled={submitting} className="btn-primary w-full px-6 py-3 sm:w-auto">
                {submitting ? 'Sending request…' : 'Submit invitation request'}
                {!submitting && <ArrowRight width={16} height={16} />}
              </button>
            </div>
          </fieldset>
        </form>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="border border-hhfg-sage bg-hhfg-surface p-5">
            <h2 className="font-serif text-lg text-hhfg-forest">Request summary</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex gap-2">
                <CalendarIcon width={15} height={15} className="mt-0.5 shrink-0 text-hhfg-emerald" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-hhfg-forest/45">Date</dt>
                  <dd className="text-hhfg-forest">{form.eventDate ? formatDate(form.eventDate) : 'Not set'}</dd>
                </div>
              </div>
              <div className="flex gap-2">
                <Clock width={15} height={15} className="mt-0.5 shrink-0 text-hhfg-emerald" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-hhfg-forest/45">Time window</dt>
                  <dd className="text-hhfg-forest">
                    {form.startTime && form.endTime && !endTimeInvalid
                      ? `${toTimeLabel(form.startTime)} – ${toTimeLabel(form.endTime)}`
                      : 'Not set'}
                  </dd>
                </div>
              </div>
              <div className="flex gap-2">
                <MapPin width={15} height={15} className="mt-0.5 shrink-0 text-hhfg-emerald" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-hhfg-forest/45">Venue</dt>
                  <dd className="text-hhfg-forest">{form.location || 'Not set'}</dd>
                </div>
              </div>
              <div className="flex gap-2">
                <Users width={15} height={15} className="mt-0.5 shrink-0 text-hhfg-emerald" />
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-hhfg-forest/45">Dancers</dt>
                  <dd className="text-hhfg-forest">{pairs >= 2 ? `${pairs} pairs · ${pairs * 2} dancers` : 'Not set'}</dd>
                </div>
              </div>
            </dl>
          </div>

          {conflictPreview?.hasConflict && (
            <div className="border border-hhfg-crimson/35 bg-hhfg-crimson/5 p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a51d1d]">
                <AlertTriangle width={16} height={16} /> Date overlaps another booking
              </p>
              <p className="mt-2 text-xs leading-relaxed text-hhfg-forest/70">
                The troupe already has an approved booking on this date within a{' '}
                {conflictPreview.bufferMinutes}-minute travel buffer. You can still submit — the officers
                will check your request against the full calendar and decide if the company can split
                into two teams.
              </p>
            </div>
          )}

          <div className="overflow-hidden border border-hhfg-sage bg-hhfg-forest p-5 text-hhfg-mist">
            <div className="banig-band -mx-5 -mt-5 mb-4 h-2" aria-hidden="true" />
            <h2 className="font-serif text-lg text-hhfg-mist">How review works</h2>
            <ol className="mt-3 space-y-3 text-[13px] leading-relaxed text-hhfg-mist/75">
              <li><span className="mr-2 font-serif text-hhfg-mint">01</span> Officers check the date against the troupe calendar.</li>
              <li><span className="mr-2 font-serif text-hhfg-mint">02</span> Conflicts are resolved by adjusting the time or splitting teams.</li>
              <li><span className="mr-2 font-serif text-hhfg-mint">03</span> You receive a call or message with the decision and the programme.</li>
            </ol>
          </div>

          <p className="text-xs leading-relaxed text-hhfg-forest/50">
            This is a community-run booking page. No fees are collected online, and no payment
            details are requested at any point.
          </p>
        </aside>
      </section>
    </div>
  );
}
