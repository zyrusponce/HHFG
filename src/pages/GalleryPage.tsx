import { useState } from 'react';
import { GALLERY_ITEMS, type GalleryItem } from '../data/mockData';
import { ArtTile } from '../components/ArtTile';
import { Modal } from '../components/Modal';

const YEARS = Array.from(new Set(GALLERY_ITEMS.map((item) => item.year))).sort((a, b) => b - a);

export function GalleryPage() {
  const [year, setYear] = useState<number | 'All'>('All');
  const [openPhoto, setOpenPhoto] = useState<GalleryItem | null>(null);

  const photos = GALLERY_ITEMS.filter((item) => year === 'All' || item.year === year);
  const grouped = YEARS.filter((y) => photos.some((photo) => photo.year === y)).map((y) => ({
    year: y,
    photos: photos.filter((photo) => photo.year === y),
  }));

  return (
    <div className="bg-hhfg-mist">
      <section className="border-b border-hhfg-sage bg-gradient-to-b from-hhfg-sage/45 to-hhfg-surface">
        <div className="container-page py-12">
          <p className="eyebrow">Gallery</p>
          <h1 className="mt-2 font-serif text-[2.15rem] leading-[1.1] text-hhfg-forest sm:text-[2.6rem]">Photo gallery</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-hhfg-forest/70">
            Ten standout photos from each year of performances, rehearsals, and community work.
            New picks are added after every programme.
          </p>

          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter gallery by year">
            {(['All', ...YEARS] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setYear(option)}
                aria-pressed={year === option}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  year === option
                    ? 'border-hhfg-emerald bg-hhfg-emerald text-white'
                    : 'border-hhfg-forest/20 text-hhfg-forest/70 hover:border-hhfg-emerald/50'
                }`}
              >
                {option === 'All' ? 'All years' : option}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-10">
        <p className="text-xs text-hhfg-forest/50">
          Photos from the troupe's Facebook page. Album categories there are Countryside,
          Non-Christian, Western-influenced, and Cordillera.
        </p>

        <div className="mt-8 space-y-12">
          {grouped.map((group) => (
            <div key={group.year}>
              <div className="flex items-end justify-between gap-4 border-b border-hhfg-sage pb-3">
                <h2 className="font-serif text-2xl text-hhfg-forest sm:text-3xl">{group.year}</h2>
                <p className="text-xs text-hhfg-forest/55">
                  {group.photos.length} selected {group.photos.length === 1 ? 'photo' : 'photos'}
                </p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
                {group.photos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setOpenPhoto(photo)}
                    className="group block overflow-hidden border border-hhfg-sage text-left"
                    aria-label={`Open photo from ${photo.year}${photo.suite ? `, ${photo.suite}` : ''}`}
                  >
                    {photo.image ? (
                      <img
                        src={photo.image}
                        alt={photo.caption || (photo.suite ? `${photo.suite} dance performance, ${photo.year}` : `Hiyas ng Hagonoy photo from ${photo.year}`)}
                        loading="lazy"
                        className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <ArtTile seed={photo.seed} suite={photo.suite ?? 'Rural'} label={photo.suite ?? 'Rural'} className="aspect-square" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Modal
        open={!!openPhoto}
        onClose={() => setOpenPhoto(null)}
        title={openPhoto ? `${openPhoto.year}${openPhoto.suite ? ` · ${openPhoto.suite}` : ''}` : ''}
        size="lg"
      >
        {openPhoto &&
          (openPhoto.image ? (
            <img
              src={openPhoto.image}
              alt={openPhoto.caption || (openPhoto.suite ? `${openPhoto.suite} dance performance, ${openPhoto.year}` : `Hiyas ng Hagonoy photo from ${openPhoto.year}`)}
              className="w-full object-cover"
            />
          ) : (
            <ArtTile seed={openPhoto.seed} suite={openPhoto.suite ?? 'Rural'} label={openPhoto.suite ?? 'Rural'} className="aspect-[3/2]" />
          ))}
      </Modal>
    </div>
  );
}
