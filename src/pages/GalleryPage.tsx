import { useState } from 'react';
import type { DanceSuite } from '../types/models';
import { DANCE_SUITES, GALLERY_ITEMS } from '../data/mockData';
import { ArtTile } from '../components/ArtTile';
import { Modal } from '../components/Modal';

export function GalleryPage() {
  const [suite, setSuite] = useState<DanceSuite | 'All'>('All');
  const [openPhoto, setOpenPhoto] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);
  const [visiblePhotos, setVisiblePhotos] = useState(24);

  const photos = GALLERY_ITEMS.filter((item) => suite === 'All' || item.suite === suite);
  const shownPhotos = photos.slice(0, visiblePhotos);

  return (
    <div className="bg-hhfg-mist">
      <section className="border-b border-hhfg-sage bg-gradient-to-b from-hhfg-sage/45 to-hhfg-surface">
        <div className="container-page py-12">
          <p className="eyebrow">Gallery</p>
          <h1 className="mt-2 font-serif text-[2.15rem] leading-[1.1] text-hhfg-forest sm:text-[2.6rem]">Photo gallery</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-hhfg-forest/70">
            Photos from performances, rehearsals, and workshops, grouped by dance suite. New frames
            are added after every programme.
          </p>

          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter gallery by dance suite">
            {(['All', ...DANCE_SUITES] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => { setSuite(option); setVisiblePhotos(24); }}
                aria-pressed={suite === option}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  suite === option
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

      <section className="container-page py-10">
        <p className="text-xs text-hhfg-forest/50">
          Photos from the troupe's Facebook page. Album categories there are Countryside,
          Non-Christian, Western-influenced, and Cordillera.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {shownPhotos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setOpenPhoto(photo)}
              className="group block overflow-hidden border border-hhfg-sage text-left"
              aria-label={`Open photo ${photo.suite}`}
            >
              {photo.image ? (
                <img
                  src={photo.image}
                  alt={photo.caption}
                  loading="lazy"
                  className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <ArtTile seed={photo.seed} suite={photo.suite} label={photo.suite} className="aspect-square" />
              )}
            </button>
          ))}
        </div>

        {shownPhotos.length < photos.length && (
          <div className="mt-8 flex flex-col items-center gap-3 border-t border-hhfg-sage pt-6">
            <p className="text-xs text-hhfg-forest/55">
              Showing {shownPhotos.length} of {photos.length} photos
            </p>
            <button
              type="button"
              onClick={() => setVisiblePhotos((count) => count + 24)}
              className="btn-outline"
            >
              Show more photos
            </button>
          </div>
        )}
      </section>

      <Modal
        open={!!openPhoto}
        onClose={() => setOpenPhoto(null)}
        title={openPhoto?.suite ?? ''}
        size="lg"
      >
        {openPhoto &&
          (openPhoto.image ? (
            <img src={openPhoto.image} alt={openPhoto.caption} className="w-full object-cover" />
          ) : (
            <ArtTile seed={openPhoto.seed} suite={openPhoto.suite} label={openPhoto.suite} className="aspect-[3/2]" />
          ))}
      </Modal>
    </div>
  );
}
