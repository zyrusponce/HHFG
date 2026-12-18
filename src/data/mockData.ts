import type { DanceSuite } from '../types/models';

export const ORG = {
  name: 'Hiyas ng Hagonoy Folkloric Group',
  shortName: 'HHFG',
  founded: 1998,
  founder: 'Ferdinand Aldaba',
  tagline: 'Itinatag 1998',
  email: 'hiyasnghagonoy98@gmail.com',
  facebook: 'https://www.facebook.com/HiyasngHagonoy1998',
  followers: '2.4K',
  address: 'Hagonoy Municipal Gymnasium, Sto. Niño St., Poblacion, Hagonoy, Bulacan 3002',
  rehearsal: 'Tuesdays and Thursdays, 6:00 PM – 9:00 PM',
  invitedBy: 'Hagonoy Municipal Tourism and Cultural Affairs Office',
};

/** Photos published on the troupe's Facebook page, cropped to the photo area. */
export const PAGE_PHOTOS = [
  { src: '/images/facebook/performance-01.jpg', alt: 'Dancers in barong and baro\'t saya in a heritage house courtyard' },
  { src: '/images/facebook/performance-02.jpg', alt: 'Folk dancers performing on a garden stage at night' },
  { src: '/images/facebook/performance-03.jpg', alt: 'Troupe performing in front of a heritage house with the audience in the foreground' },
  { src: '/images/facebook/performance-04.jpg', alt: 'Dancers in purple and white costumes with red handkerchiefs' },
  { src: '/images/facebook/performance-05.jpg', alt: 'Company finale with red handkerchiefs raised' },
  { src: '/images/facebook/performance-06.jpg', alt: 'Full company in a closing formation on an outdoor stage' },
];

export const DANCE_SUITES: DanceSuite[] = ['Western influenced', 'Rural', 'Cordillera', 'Mindanao'];

export const SUITE_NOTES: Record<DanceSuite, string> = {
  'Western influenced': 'Rigodon, Carinosa, and the formal court dances of the lowland Tagalog home.',
  Rural: 'Planting, harvest, and courtship dances from the Bulacan and Central Luzon plains.',
  Cordillera: 'Banga, Ragragsakan, and community dances of the northern highlands.',
  Mindanao: 'Singkil, Kappa Malong-Malong, and the royal dances of the south.',
};

export interface GalleryItem {
  id: string;
  suite: DanceSuite;
  caption: string;
  location: string;
  year: number;
  seed: string;
  image?: string;
}

/** Remaining dance photos from the page feed, grouped by the event they show. */
const PAGE_PHOTO_SERIES: {
  first: number;
  count: number;
  skip?: number[];
  suite: DanceSuite;
  caption: string;
  location: string;
}[] = [
  { first: 14, count: 5, suite: 'Rural', caption: '', location: '' },
  { first: 19, count: 13, suite: 'Western influenced', caption: '', location: '' },
  { first: 32, count: 10, suite: 'Rural', caption: '', location: '' },
  { first: 42, count: 11, suite: 'Western influenced', caption: '', location: '' },
  { first: 53, count: 11, suite: 'Western influenced', caption: '', location: '' },
  { first: 64, count: 7, skip: [67, 68], suite: 'Western influenced', caption: '', location: '' },
];

const pagePhotoItems: GalleryItem[] = PAGE_PHOTO_SERIES.flatMap((series) =>
  Array.from({ length: series.count }, (_, offset) => series.first + offset)
    .filter((index) => !series.skip?.includes(index))
    .map((index) => {
    const file = String(index).padStart(2, '0');
    return {
      id: `page-${file}`,
      suite: series.suite,
      caption: '',
      location: '',
      year: 2026,
      seed: `page${file}`,
      image: `/images/facebook/dance-${file}.jpg`,
    };
  }),
);

/** Photos picked from the four dance albums on the Facebook page. */
const PICKED_SERIES: { prefix: string; suite: DanceSuite; numbers: number[] }[] = [
  { prefix: 'rural', suite: 'Rural', numbers: [3, 4, 5, 6, 7, 8, 9, 10, 11] },
  { prefix: 'mindanao', suite: 'Mindanao', numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 17, 18] },
  { prefix: 'cordillera', suite: 'Cordillera', numbers: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] },
  { prefix: 'western', suite: 'Western influenced', numbers: [1, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 17, 18, 19, 20] },
];

const pickedPhotoItems: GalleryItem[] = PICKED_SERIES.flatMap((series) =>
  series.numbers.map((number) => {
    const file = `${series.prefix}-${String(number).padStart(2, '0')}`;
    return {
      id: `picked-${file}`,
      suite: series.suite,
      caption: '',
      location: '',
      year: 2026,
      seed: `picked${file}`,
      image: `/images/facebook/${file}.jpg`,
    };
  }),
);

/** Older dance photos from the troupe's Facebook albums, oldest first. */
const ALBUM_PHOTO_SERIES: {
  first: number;
  count: number;
  suite: DanceSuite;
}[] = [
  { first: 1, count: 60, suite: 'Rural' },
  { first: 61, count: 60, suite: 'Mindanao' },
  { first: 121, count: 60, suite: 'Western influenced' },
  { first: 181, count: 60, suite: 'Cordillera' },
];

const albumPhotoItems: GalleryItem[] = ALBUM_PHOTO_SERIES.flatMap((series) =>
  Array.from({ length: series.count }, (_, offset) => series.first + offset).map((index) => {
    const file = String(index).padStart(3, '0');
    return {
      id: `album-${file}`,
      suite: series.suite,
      caption: '',
      location: '',
      year: 2023,
      seed: `album${file}`,
      image: `/images/facebook/album-${file}.jpg`,
    };
  }),
);

/** Event photographs from the page feed, kept after the album photos. */
const EVENT_PHOTOS: { file: string; suite: DanceSuite }[] = [
  { file: 'event-01', suite: 'Western influenced' },
  { file: 'event-02', suite: 'Western influenced' },
  { file: 'event-03', suite: 'Western influenced' },
  { file: 'event-04', suite: 'Western influenced' },
  { file: 'event-05', suite: 'Rural' },
  { file: 'event-06', suite: 'Rural' },
  { file: 'event-07', suite: 'Western influenced' },
  { file: 'event-08', suite: 'Western influenced' },
];

const eventPhotoItems: GalleryItem[] = EVENT_PHOTOS.map((photo, index) => ({
  id: `event-${index + 1}`,
  suite: photo.suite,
  caption: '',
  location: '',
  year: 2026,
  seed: `event${index + 1}`,
  image: `/images/facebook/${photo.file}.jpg`,
}));

/** Photos from the page feed by year, 2017 to 2026, kept after the event photos. */
const YEAR_PHOTOS: { file: string; year: number; suite: DanceSuite }[] = [
  { file: 'year-2017-011', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-014', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-016', year: 2017, suite: 'Mindanao' },
  { file: 'year-2017-017', year: 2017, suite: 'Mindanao' },
  { file: 'year-2017-019', year: 2017, suite: 'Rural' },
  { file: 'year-2017-020', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-022', year: 2017, suite: 'Rural' },
  { file: 'year-2017-038', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-041', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-056', year: 2017, suite: 'Rural' },
  { file: 'year-2017-059', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-062', year: 2017, suite: 'Rural' },
  { file: 'year-2017-067', year: 2017, suite: 'Cordillera' },
  { file: 'year-2017-069', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-070', year: 2017, suite: 'Rural' },
  { file: 'year-2017-072', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-074', year: 2017, suite: 'Rural' },
  { file: 'year-2017-078', year: 2017, suite: 'Rural' },
  { file: 'year-2018-023', year: 2018, suite: 'Rural' },
  { file: 'year-2018-025', year: 2018, suite: 'Rural' },
  { file: 'year-2018-027', year: 2018, suite: 'Rural' },
  { file: 'year-2018-036', year: 2018, suite: 'Rural' },
  { file: 'year-2018-038', year: 2018, suite: 'Rural' },
  { file: 'year-2018-042', year: 2018, suite: 'Rural' },
  { file: 'year-2018-044', year: 2018, suite: 'Rural' },
  { file: 'year-2018-048', year: 2018, suite: 'Rural' },
  { file: 'year-2018-051', year: 2018, suite: 'Rural' },
  { file: 'year-2018-053', year: 2018, suite: 'Rural' },
  { file: 'year-2018-054', year: 2018, suite: 'Mindanao' },
  { file: 'year-2018-058', year: 2018, suite: 'Rural' },
  { file: 'year-2018-059', year: 2018, suite: 'Rural' },
  { file: 'year-2018-068', year: 2018, suite: 'Rural' },
  { file: 'year-2019-013', year: 2019, suite: 'Rural' },
  { file: 'year-2019-018', year: 2019, suite: 'Rural' },
  { file: 'year-2019-030', year: 2019, suite: 'Rural' },
  { file: 'year-2019-072', year: 2019, suite: 'Rural' },
  { file: 'year-2019-080', year: 2019, suite: 'Rural' },
  { file: 'year-2019-107', year: 2019, suite: 'Cordillera' },
  { file: 'year-2019-110', year: 2019, suite: 'Cordillera' },
  { file: 'year-2019-116', year: 2019, suite: 'Rural' },
  { file: 'year-2019-146', year: 2019, suite: 'Rural' },
  { file: 'year-2019-152', year: 2019, suite: 'Rural' },
  { file: 'year-2019-161', year: 2019, suite: 'Rural' },
  { file: 'year-2019-170', year: 2019, suite: 'Rural' },
  { file: 'year-2019-174', year: 2019, suite: 'Rural' },
  { file: 'year-2019-202', year: 2019, suite: 'Rural' },
  { file: 'year-2019-217', year: 2019, suite: 'Western influenced' },
  { file: 'year-2019-232', year: 2019, suite: 'Rural' },
  { file: 'year-2019-249', year: 2019, suite: 'Western influenced' },
  { file: 'year-2019-254', year: 2019, suite: 'Western influenced' },
  { file: 'year-2019-270', year: 2019, suite: 'Rural' },
  { file: 'year-2019-280', year: 2019, suite: 'Rural' },
  { file: 'year-2019-291', year: 2019, suite: 'Rural' },
  { file: 'year-2019-326', year: 2019, suite: 'Rural' },
  { file: 'year-2019-342', year: 2019, suite: 'Rural' },
  { file: 'year-2019-353', year: 2019, suite: 'Mindanao' },
  { file: 'year-2019-366', year: 2019, suite: 'Mindanao' },
  { file: 'year-2019-389', year: 2019, suite: 'Cordillera' },
  { file: 'year-2019-398', year: 2019, suite: 'Rural' },
  { file: 'year-2019-412', year: 2019, suite: 'Rural' },
  { file: 'year-2019-418', year: 2019, suite: 'Rural' },
  { file: 'year-2020-013', year: 2020, suite: 'Rural' },
  { file: 'year-2020-020', year: 2020, suite: 'Western influenced' },
  { file: 'year-2020-022', year: 2020, suite: 'Cordillera' },
  { file: 'year-2020-023', year: 2020, suite: 'Rural' },
  { file: 'year-2020-029', year: 2020, suite: 'Cordillera' },
  { file: 'year-2020-034', year: 2020, suite: 'Western influenced' },
  { file: 'year-2020-038', year: 2020, suite: 'Western influenced' },
  { file: 'year-2020-042', year: 2020, suite: 'Western influenced' },
  { file: 'year-2020-044', year: 2020, suite: 'Western influenced' },
  { file: 'year-2020-052', year: 2020, suite: 'Rural' },
  { file: 'year-2020-054', year: 2020, suite: 'Rural' },
  { file: 'year-2020-059', year: 2020, suite: 'Rural' },
  { file: 'year-2020-065', year: 2020, suite: 'Rural' },
  { file: 'year-2020-068', year: 2020, suite: 'Rural' },
  { file: 'year-2020-074', year: 2020, suite: 'Rural' },
  { file: 'year-2020-080', year: 2020, suite: 'Rural' },
  { file: 'year-2020-089', year: 2020, suite: 'Mindanao' },
  { file: 'year-2020-102', year: 2020, suite: 'Rural' },
  { file: 'year-2020-110', year: 2020, suite: 'Rural' },
  { file: 'year-2020-118', year: 2020, suite: 'Rural' },
  { file: 'year-2023-004', year: 2023, suite: 'Rural' },
  { file: 'year-2023-016', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-020', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-182', year: 2023, suite: 'Rural' },
  { file: 'year-2023-214', year: 2023, suite: 'Rural' },
  { file: 'year-2023-233', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-238', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-242', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-270', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-274', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-301', year: 2023, suite: 'Rural' },
  { file: 'year-2023-322', year: 2023, suite: 'Rural' },
  { file: 'year-2023-333', year: 2023, suite: 'Rural' },
  { file: 'year-2023-412', year: 2023, suite: 'Rural' },
  { file: 'year-2023-424', year: 2023, suite: 'Rural' },
  { file: 'year-2023-437', year: 2023, suite: 'Rural' },
  { file: 'year-2023-449', year: 2023, suite: 'Rural' },
  { file: 'year-2023-466', year: 2023, suite: 'Rural' },
  { file: 'year-2023-494', year: 2023, suite: 'Rural' },
  { file: 'year-2023-530', year: 2023, suite: 'Western influenced' },
  { file: 'year-2023-544', year: 2023, suite: 'Western influenced' },
  { file: 'year-2023-622', year: 2023, suite: 'Western influenced' },
  { file: 'year-2023-639', year: 2023, suite: 'Western influenced' },
  { file: 'year-2023-661', year: 2023, suite: 'Western influenced' },
  { file: 'year-2023-734', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-736', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-748', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-751', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-778', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-783', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-794', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-804', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-813', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-819', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-836', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-852', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-868', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-885', year: 2023, suite: 'Cordillera' },
  { file: 'year-2023-898', year: 2023, suite: 'Cordillera' },
  { file: 'year-2023-926', year: 2023, suite: 'Cordillera' },
  { file: 'year-2023-935', year: 2023, suite: 'Cordillera' },
  { file: 'year-2023-954', year: 2023, suite: 'Cordillera' },
  { file: 'year-2023-969', year: 2023, suite: 'Cordillera' },
  { file: 'year-2023-1040', year: 2023, suite: 'Cordillera' },
  { file: 'year-2023-1079', year: 2023, suite: 'Cordillera' },
  { file: 'year-2023-1170', year: 2023, suite: 'Rural' },
  { file: 'year-2023-1455', year: 2023, suite: 'Western influenced' },
  { file: 'year-2023-1457', year: 2023, suite: 'Western influenced' },
  { file: 'year-2024-004', year: 2024, suite: 'Rural' },
  { file: 'year-2024-027', year: 2024, suite: 'Rural' },
  { file: 'year-2024-034', year: 2024, suite: 'Cordillera' },
  { file: 'year-2024-049', year: 2024, suite: 'Rural' },
  { file: 'year-2024-056', year: 2024, suite: 'Rural' },
  { file: 'year-2024-100', year: 2024, suite: 'Rural' },
  { file: 'year-2024-135', year: 2024, suite: 'Rural' },
  { file: 'year-2024-144', year: 2024, suite: 'Rural' },
  { file: 'year-2024-149', year: 2024, suite: 'Rural' },
  { file: 'year-2024-153', year: 2024, suite: 'Western influenced' },
  { file: 'year-2024-193', year: 2024, suite: 'Rural' },
  { file: 'year-2024-196', year: 2024, suite: 'Rural' },
  { file: 'year-2024-225', year: 2024, suite: 'Rural' },
  { file: 'year-2024-243', year: 2024, suite: 'Rural' },
  { file: 'year-2024-248', year: 2024, suite: 'Rural' },
  { file: 'year-2024-252', year: 2024, suite: 'Rural' },
  { file: 'year-2024-254', year: 2024, suite: 'Rural' },
  { file: 'year-2024-301', year: 2024, suite: 'Rural' },
  { file: 'year-2024-304', year: 2024, suite: 'Rural' },
  { file: 'year-2024-316', year: 2024, suite: 'Rural' },
  { file: 'year-2024-324', year: 2024, suite: 'Rural' },
  { file: 'year-2024-327', year: 2024, suite: 'Rural' },
  { file: 'year-2024-331', year: 2024, suite: 'Rural' },
  { file: 'year-2024-335', year: 2024, suite: 'Rural' },
  { file: 'year-2024-385', year: 2024, suite: 'Rural' },
  { file: 'year-2024-391', year: 2024, suite: 'Rural' },
  { file: 'year-2024-402', year: 2024, suite: 'Rural' },
  { file: 'year-2024-408', year: 2024, suite: 'Rural' },
  { file: 'year-2024-433', year: 2024, suite: 'Rural' },
  { file: 'year-2024-447', year: 2024, suite: 'Rural' },
  { file: 'year-2024-462', year: 2024, suite: 'Rural' },
  { file: 'year-2024-476', year: 2024, suite: 'Rural' },
  { file: 'year-2024-483', year: 2024, suite: 'Rural' },
  { file: 'year-2024-489', year: 2024, suite: 'Western influenced' },
  { file: 'year-2024-532', year: 2024, suite: 'Western influenced' },
  { file: 'year-2024-539', year: 2024, suite: 'Rural' },
  { file: 'year-2024-580', year: 2024, suite: 'Rural' },
  { file: 'year-2024-584', year: 2024, suite: 'Rural' },
  { file: 'year-2024-594', year: 2024, suite: 'Rural' },
  { file: 'year-2024-598', year: 2024, suite: 'Rural' },
  { file: 'year-2024-613', year: 2024, suite: 'Rural' },
  { file: 'year-2025-305', year: 2025, suite: 'Rural' },
  { file: 'year-2025-307', year: 2025, suite: 'Rural' },
  { file: 'year-2025-313', year: 2025, suite: 'Western influenced' },
  { file: 'year-2025-317', year: 2025, suite: 'Rural' },
  { file: 'year-2025-320', year: 2025, suite: 'Rural' },
  { file: 'year-2025-323', year: 2025, suite: 'Rural' },
  { file: 'year-2025-324', year: 2025, suite: 'Rural' },
  { file: 'year-2025-327', year: 2025, suite: 'Rural' },
  { file: 'year-2025-328', year: 2025, suite: 'Rural' },
  { file: 'year-2025-398', year: 2025, suite: 'Rural' },
  { file: 'year-2025-399', year: 2025, suite: 'Rural' },
  { file: 'year-2025-407', year: 2025, suite: 'Rural' },
  { file: 'year-2025-415', year: 2025, suite: 'Rural' },
  { file: 'year-2025-416', year: 2025, suite: 'Rural' },
  { file: 'year-2025-464', year: 2025, suite: 'Rural' },
  { file: 'year-2025-467', year: 2025, suite: 'Rural' },
  { file: 'year-2025-468', year: 2025, suite: 'Rural' },
  { file: 'year-2025-474', year: 2025, suite: 'Rural' },
  { file: 'year-2025-477', year: 2025, suite: 'Rural' },
  { file: 'year-2025-480', year: 2025, suite: 'Rural' },
  { file: 'year-2025-484', year: 2025, suite: 'Rural' },
  { file: 'year-2025-486', year: 2025, suite: 'Rural' },
  { file: 'year-2026-010', year: 2026, suite: 'Rural' },
  { file: 'year-2026-012', year: 2026, suite: 'Rural' },
  { file: 'year-2026-023', year: 2026, suite: 'Rural' },
  { file: 'year-2026-025', year: 2026, suite: 'Rural' },
  { file: 'year-2026-064', year: 2026, suite: 'Rural' },
  { file: 'year-2026-065', year: 2026, suite: 'Rural' },
  { file: 'year-2026-066', year: 2026, suite: 'Rural' },
  { file: 'year-2026-067', year: 2026, suite: 'Rural' },
  { file: 'year-2026-069', year: 2026, suite: 'Rural' },
  { file: 'year-2026-071', year: 2026, suite: 'Rural' },
  { file: 'year-2026-072', year: 2026, suite: 'Rural' },
  { file: 'year-2026-089', year: 2026, suite: 'Rural' },
  { file: 'year-2026-090', year: 2026, suite: 'Rural' },
  { file: 'year-2026-138', year: 2026, suite: 'Rural' },
  { file: 'year-2026-139', year: 2026, suite: 'Rural' },
  { file: 'year-2026-140', year: 2026, suite: 'Rural' },
  { file: 'year-2026-199', year: 2026, suite: 'Rural' },
];

const yearPhotoItems: GalleryItem[] = YEAR_PHOTOS.map((photo, index) => ({
  id: `year-${index + 1}`,
  suite: photo.suite,
  caption: '',
  location: '',
  year: photo.year,
  seed: `year${index + 1}`,
  image: `/images/facebook/${photo.file}.jpg`,
}));

export const GALLERY_ITEMS: GalleryItem[] = [
  ...albumPhotoItems,
  ...pagePhotoItems,
  ...pickedPhotoItems,
  { id: 'g-10', suite: 'Western influenced', caption: '', location: '', year: 2026, seed: 'g10', image: '/images/facebook/dance-01.jpg' },
  { id: 'g-11', suite: 'Western influenced', caption: '', location: '', year: 2026, seed: 'g11', image: '/images/facebook/dance-02.jpg' },
  { id: 'g-12', suite: 'Western influenced', caption: '', location: '', year: 2026, seed: 'g12', image: '/images/facebook/dance-03.jpg' },
  { id: 'g-13', suite: 'Western influenced', caption: '', location: '', year: 2026, seed: 'g13', image: '/images/facebook/dance-04.jpg' },
  { id: 'g-14', suite: 'Western influenced', caption: '', location: '', year: 2026, seed: 'g14', image: '/images/facebook/dance-05.jpg' },
  { id: 'g-15', suite: 'Western influenced', caption: '', location: '', year: 2026, seed: 'g15', image: '/images/facebook/dance-06.jpg' },
  { id: 'g-16', suite: 'Western influenced', caption: '', location: '', year: 2026, seed: 'g16', image: '/images/facebook/dance-07.jpg' },
  { id: 'g-17', suite: 'Western influenced', caption: '', location: '', year: 2026, seed: 'g17', image: '/images/facebook/dance-08.jpg' },
  { id: 'g-18', suite: 'Rural', caption: '', location: '', year: 2026, seed: 'g18', image: '/images/facebook/dance-09.jpg' },
  { id: 'g-19', suite: 'Rural', caption: '', location: '', year: 2026, seed: 'g19', image: '/images/facebook/dance-10.jpg' },
  { id: 'g-20', suite: 'Rural', caption: '', location: '', year: 2026, seed: 'g20', image: '/images/facebook/dance-11.jpg' },
  { id: 'g-21', suite: 'Rural', caption: '', location: '', year: 2026, seed: 'g21', image: '/images/facebook/dance-12.jpg' },
  { id: 'g-22', suite: 'Rural', caption: '', location: '', year: 2026, seed: 'g22', image: '/images/facebook/dance-13.jpg' },
  { id: 'g-01', suite: 'Western influenced', caption: '', location: '', year: 2025, seed: 'g1', image: '/images/facebook/performance-01.jpg' },
  { id: 'g-02', suite: 'Western influenced', caption: '', location: '', year: 2025, seed: 'g2', image: '/images/facebook/performance-02.jpg' },
  { id: 'g-03', suite: 'Western influenced', caption: '', location: '', year: 2025, seed: 'g3', image: '/images/facebook/performance-03.jpg' },
  { id: 'g-04', suite: 'Rural', caption: '', location: '', year: 2025, seed: 'g4', image: '/images/facebook/performance-04.jpg' },
  { id: 'g-05', suite: 'Rural', caption: '', location: '', year: 2025, seed: 'g5', image: '/images/facebook/performance-05.jpg' },
  { id: 'g-06', suite: 'Rural', caption: '', location: '', year: 2025, seed: 'g6', image: '/images/facebook/performance-06.jpg' },
  { id: 'g-07', suite: 'Cordillera', caption: '', location: '', year: 2023, seed: 'g7' },
  { id: 'g-08', suite: 'Mindanao', caption: '', location: '', year: 2023, seed: 'g8' },
  { id: 'g-09', suite: 'Rural', caption: '', location: '', year: 2023, seed: 'g9' },
  ...eventPhotoItems,
  ...yearPhotoItems,
];

export const MILESTONES = [
  { year: '1998', title: 'Founded by Ferdinand Aldaba', copy: 'Hiyas ng Hagonoy Folkloric Group is established in Hagonoy, Bulacan, to keep Philippine folk dance in the town.' },
  { year: '2015', title: 'Second place, Indakan sa Kalye', copy: 'The troupe places second with the Desposorio Festival and takes Best in Street Dance and Best in Costume.' },
  { year: '2016', title: 'Bulacan street dance champion', copy: 'Hiyas ng Hagonoy wins the Indakan sa Kalye grand showdown and is named Best Street Dance. The troupe also takes first place in the KBS Rewaynd folk dance category.' },
  { year: '2018', title: 'Champion again', copy: 'The Desposorio Festival presentation wins first place among 12 groups at Indakan sa Kalye, plus Best in Costume.' },
  { year: '2019', title: 'Galing Bulakenyo champion', copy: 'The troupe tops the folk dance category of the Galing Bulakenyo competition at the Bulacan Capitol Gymnasium.' },
  { year: '2020', title: 'Bulacan Online Dance Festival', copy: 'The company joins the province\'s online dance festival during the pandemic, alongside other Bulacan dance groups.' },
  { year: '2026', title: 'Twenty-eight years on', copy: 'The group continues to perform at fiestas, cultural nights, and school programmes across Bulacan.' },
];
