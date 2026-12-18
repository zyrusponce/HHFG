import { useMemo, useState } from 'react';
import { useTroupeMembers } from '../hooks/usePublicData';
import type { MemberRole } from '../types/models';
import { ErrorNotice, LoadingNotice } from '../components/QueryNotice';
import { SearchIcon, UserIcon, Users } from '../components/Icons';

const MEMBER_ROLES: MemberRole[] = ['Regular', 'Trainee'];

const roleTone: Record<MemberRole, string> = {
  Regular: 'bg-hhfg-forest text-hhfg-mint',
  Trainee: 'bg-hhfg-sunlit/50 text-hhfg-forest',
};

export function MembersPage() {
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<MemberRole | 'All'>('All');
  const { data: members, loading, error, reload } = useTroupeMembers();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((member) => {
      if (role !== 'All' && member.role !== role) return false;
      if (q && !member.fullName.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [members, query, role]);

  return (
    <div className="bg-hhfg-mist">
      <section className="border-b border-hhfg-sage bg-gradient-to-b from-hhfg-sage/45 to-hhfg-surface">
        <div className="container-page py-12">
          <p className="eyebrow">The roster</p>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="font-serif text-[2.15rem] leading-[1.1] text-hhfg-forest sm:text-[2.6rem]">Regulars and trainees</h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-hhfg-forest/70">
                {loading ? 'Loading the roster…' : `${members.length} active members on the roster.`} Regulars carry
                the full repertoire; trainees join workshops and smaller numbers until they are ready for the full set.
              </p>
            </div>
            <p className="flex shrink-0 items-center gap-2 border border-hhfg-emerald/25 bg-hhfg-emerald/5 px-3 py-2 text-xs font-semibold text-hhfg-emerald">
              <Users width={15} height={15} /> {filtered.length} shown
            </p>
          </div>
        </div>
      </section>

      <section className="container-page py-10">
        <div className="border border-hhfg-sage bg-hhfg-surface p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xs">
              <label htmlFor="member-search" className="sr-only">Search members by name</label>
              <SearchIcon width={17} height={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-hhfg-forest/40" />
              <input
                id="member-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name"
                className="field pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by role">
              {(['All', ...MEMBER_ROLES] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setRole(option)}
                  aria-pressed={role === option}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    role === option
                      ? 'border-hhfg-emerald bg-hhfg-emerald text-white'
                      : 'border-hhfg-forest/20 text-hhfg-forest/70 hover:border-hhfg-forest/45'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingNotice className="mt-8">Loading the member roster…</LoadingNotice>
        ) : error ? (
          <ErrorNotice className="mt-8" message={error} onRetry={reload} />
        ) : filtered.length === 0 ? (
          <div className="mt-8 border border-dashed border-hhfg-forest/25 bg-hhfg-surface px-6 py-14 text-center">
            <p className="font-serif text-xl text-hhfg-forest">No member matches this filter</p>
            <p className="mt-2 text-sm text-hhfg-forest/60">Try another role, or clear the search field.</p>
            <button
              type="button"
              onClick={() => { setQuery(''); setRole('All'); }}
              className="btn-outline mt-5"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((member) => (
              <li key={member.id} className="flex min-w-0 items-center gap-4 border border-hhfg-sage bg-hhfg-surface p-4">
                <div
                  className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-hhfg-forest/10 bg-hhfg-sage/50 text-hhfg-forest/45"
                  aria-hidden
                >
                  {member.photoUrl ? (
                    <img src={member.photoUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center">
                      <UserIcon width={30} height={30} strokeWidth={1.4} />
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-serif text-[17px] leading-snug text-hhfg-forest">{member.fullName}</h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${roleTone[member.role]}`}>
                      {member.roleLabel ?? member.role}
                    </span>
                    {member.batchYear && (
                      <span className="text-[11px] text-hhfg-forest/50">Batch {member.batchYear}</span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
