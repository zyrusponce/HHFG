import { Link } from 'react-router-dom';
import { MILESTONES, ORG, PAGE_PHOTOS } from '../data/mockData';
import { useTroupeMembers } from '../hooks/usePublicData';
import { ArrowRight, Facebook, Leaf } from '../components/Icons';

const values = [
  { title: 'Practice before performance', copy: 'Two rehearsals a week are non-negotiable. A programme is only accepted when the company can field a complete set of pairs.' },
  { title: 'The wardrobe is the archive', copy: 'Costumes are catalogued by suite, repaired after every season, and lent to barangay groups that are starting their own troupe.' },
  { title: 'Open to the barangays', copy: 'Trainees from any Hagonoy barangay can join. The first month of workshops is free, including the use of practice skirts.' },
];

export function AboutPage() {
  const { data: members, loading: membersLoading } = useTroupeMembers();
  const regulars = members.filter((m) => m.role === 'Regular').length;
  const trainees = members.filter((m) => m.role === 'Trainee').length;

  return (
    <div className="bg-hhfg-mist">
      <section className="border-b border-hhfg-forest/10 bg-hhfg-forest text-hhfg-mist">
        <div className="container-page py-12 lg:py-14">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-label text-hhfg-mint">
              <Leaf width={13} height={13} /> About the company
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.1] sm:text-5xl">
              Twenty-eight years of keeping the steps alive.
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-hhfg-mist/75">
              Hiyas ng Hagonoy Folkloric Group was founded in 1998 by Mr. Ferdinand Aldaba. Today the
              company performs at fiestas, cultural nights, competitions, and school programmes
              across Bulacan.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="eyebrow">History</p>
            <h2 className="mt-2 font-serif text-3xl leading-tight">From the plaza to the province</h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-hhfg-forest/75">
              <p>
                Hiyas ng Hagonoy Folkloric Group was established in 1998 by Mr. Ferdinand Aldaba to
                keep Philippine folk
                dance alive in the town. The company grew from a small group of dancers into one of
                the folk dance groups that regularly represent Hagonoy in provincial competitions.
              </p>
              <p>
                The group's Desposorio Festival presentation placed second at Indakan sa Kalye in
                2015, then won the grand showdown in 2016 and 2018. In 2019 the company topped the
                folk dance category of Galing Bulakenyo at the Bulacan Capitol Gymnasium.
              </p>
              <p>
                The repertoire covers the lowland suites, the Cordillera dances, and the Mindanao
                dances.
              </p>
            </div>

            <div className="mt-7 border-l-2 border-hhfg-leaf bg-hhfg-surface p-5">
              <p className="text-[10px] font-semibold uppercase tracking-label text-hhfg-emerald">Rehearsal base</p>
              <p className="mt-1.5 text-sm leading-relaxed text-hhfg-forest/75">{ORG.address}</p>
              <p className="mt-1 text-xs text-hhfg-forest/55">{ORG.rehearsal}</p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {PAGE_PHOTOS.slice(0, 3).map((photo) => (
                <img
                  key={photo.src}
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover"
                />
              ))}
            </div>
            <a
              href={ORG.facebook}
              target="_blank"
              rel="noreferrer"
              className="link-underline mt-3 inline-flex items-center gap-1.5 text-xs font-semibold"
            >
              <Facebook width={14} height={14} /> More photos on Facebook ({ORG.followers} followers)
            </a>
          </div>

          <div className="border border-hhfg-sage bg-hhfg-surface p-6 sm:p-8">
            <p className="eyebrow">Milestones</p>
            <ol className="mt-5 space-y-0">
              {MILESTONES.map((item, index) => (
                <li key={item.year} className="relative flex gap-5 pb-7 last:pb-0">
                  {index < MILESTONES.length - 1 && (
                    <span className="absolute left-[23px] top-8 bottom-0 w-px bg-hhfg-forest/15" aria-hidden />
                  )}
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-hhfg-forest/20 bg-hhfg-mist font-serif text-xs text-hhfg-forest">
                    {item.year}
                  </span>
                  <div className="pt-0.5">
                    <h3 className="font-serif text-base text-hhfg-forest">{item.title}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-hhfg-forest/65">{item.copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-y border-hhfg-forest/10 bg-hhfg-surface">
        <div className="container-page py-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">The roster</p>
              <h2 className="mt-2 font-serif text-3xl leading-tight">Regulars and trainees</h2>
            </div>
            <Link to="/members" className="link-underline text-sm font-semibold">See the full roster</Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {[
              {
                label: 'Regular members',
                count: membersLoading ? '…' : regulars,
                copy: 'Dancers who carry the full repertoire and perform at every programme.',
              },
              {
                label: 'Trainees',
                count: membersLoading ? '…' : trainees,
                copy: 'New members in training. They join workshops and smaller numbers until they are ready for the full set.',
              },
            ].map((group) => (
              <div key={group.label} className="border border-hhfg-sage bg-hhfg-mist/40 p-6">
                <p className="font-serif text-4xl leading-none text-hhfg-forest">{group.count}</p>
                <h3 className="mt-3 font-serif text-xl text-hhfg-forest">{group.label}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-hhfg-forest/65">{group.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <p className="eyebrow">How we work</p>
        <h2 className="mt-2 max-w-xl font-serif text-3xl leading-tight">Three habits the troupe keeps</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {values.map((value, i) => (
            <div key={value.title} className="border-t-2 border-hhfg-bamboo pt-5">
              <span className="font-serif text-sm text-hhfg-forest/35">0{i + 1}</span>
              <h3 className="mt-2 font-serif text-xl leading-snug text-hhfg-forest">{value.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-hhfg-forest/65">{value.copy}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start gap-4 border border-hhfg-sage bg-hhfg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-serif text-xl text-hhfg-forest">Bring the troupe to your town</h3>
            <p className="mt-1 text-sm text-hhfg-forest/65">Invitations are reviewed by the officers every week.</p>
          </div>
          <Link to="/invite" className="btn-forest shrink-0">
            Invite Us to Perform <ArrowRight width={16} height={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
