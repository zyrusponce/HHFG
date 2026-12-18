import { Link } from 'react-router-dom';
import { ORG } from '../data/mockData';
import { QrCard } from '../components/QrCard';
import { ArrowRight, CalendarIcon, Facebook, Mail, MapPin, Clock } from '../components/Icons';

export function ContactPage() {
  const inviteUrl = `${window.location.origin}/invite`;

  return (
    <div className="bg-hhfg-mist">
      <section className="border-b border-hhfg-sage bg-gradient-to-b from-hhfg-sage/45 to-hhfg-surface">
        <div className="container-page py-12">
          <p className="eyebrow">Contact</p>
          <h1 className="mt-2 font-serif text-[2.15rem] leading-[1.1] text-hhfg-forest sm:text-[2.6rem]">Reach the troupe</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-hhfg-forest/70">
            For bookings, use the invitation form so the officers get the date, venue, and programme
            details in one place. For everything else, the addresses below are monitored weekly.
          </p>
        </div>
      </section>

      <section className="container-page grid grid-cols-1 gap-8 py-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-px overflow-hidden border border-hhfg-sage bg-hhfg-forest/12 sm:grid-cols-2">
            <a href={`mailto:${ORG.email}`} className="group bg-hhfg-surface p-5 transition-colors hover:bg-white">
              <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-label text-hhfg-emerald">
                <Mail width={14} height={14} /> Email
              </span>
              <p className="mt-2 break-all text-sm font-medium text-hhfg-forest group-hover:text-hhfg-emerald">{ORG.email}</p>
              <p className="mt-1 text-xs text-hhfg-forest/55">Officers reply within 3–5 days.</p>
            </a>

            <a href={ORG.facebook} target="_blank" rel="noreferrer" className="group bg-hhfg-surface p-5 transition-colors hover:bg-white">
              <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-label text-hhfg-emerald">
                <Facebook width={14} height={14} /> Facebook page
              </span>
              <p className="mt-2 text-sm font-medium text-hhfg-forest group-hover:text-hhfg-emerald">Hiyas ng Hagonoy Folkloric Group</p>
              <p className="mt-1 text-xs text-hhfg-forest/55">Performance photos and rehearsal updates.</p>
            </a>

            <div className="bg-hhfg-surface p-5 sm:col-span-2">
              <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-label text-hhfg-emerald">
                <MapPin width={14} height={14} /> Rehearsal base
              </span>
              <p className="mt-2 text-sm leading-relaxed text-hhfg-forest">{ORG.address}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-hhfg-forest/55">
                <Clock width={13} height={13} /> {ORG.rehearsal}
              </p>
              <p className="mt-2 text-xs text-hhfg-forest/55">
                Visits are welcome during rehearsal. Call ahead before bringing a group.
              </p>
            </div>
          </div>

          <div className="border border-hhfg-emerald/25 bg-hhfg-surface p-6">
            <div className="flex items-start gap-3">
              <span className="rounded-sm bg-hhfg-emerald/10 p-2 text-hhfg-emerald">
                <CalendarIcon width={20} height={20} />
              </span>
              <div>
                <h2 className="font-serif text-xl text-hhfg-forest">Invite the troupe to perform</h2>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-hhfg-forest/70">
                  The form takes about four minutes. Prepare the event date, venue, dancer pairs
                  needed, and a copy of your formal invitation letter.
                </p>
                <Link to="/invite" className="btn-primary mt-4">
                  Open the invitation form <ArrowRight width={16} height={16} />
                </Link>
              </div>
            </div>
          </div>

          <div className="border-l-2 border-hhfg-bamboo bg-hhfg-surface px-5 py-4 text-sm leading-relaxed text-hhfg-forest/70">
            Honorarium, transportation, and logistics are not part of the online form. These are
            discussed directly with the host organization after the officers review the request.
          </div>
        </div>

        <div className="space-y-6">
          <QrCard url={inviteUrl} />

          <div className="border border-hhfg-sage bg-hhfg-surface p-5">
            <h2 className="font-serif text-lg text-hhfg-forest">Print the code</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-hhfg-forest/60">
              Download the SVG and place it on fiesta posters, barangay bulletin boards, or the
              printed programme. It stays legible at small sizes and keeps the forest-green mark.
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-hhfg-forest/10 pt-4 text-xs">
              <div>
                <dt className="text-hhfg-forest/45">Destinations</dt>
                <dd className="mt-0.5 font-medium text-hhfg-forest">/invite</dd>
              </div>
              <div>
                <dt className="text-hhfg-forest/45">Error correction</dt>
                <dd className="mt-0.5 font-medium text-hhfg-forest">Level M</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
