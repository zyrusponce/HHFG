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
  suite?: DanceSuite;
  caption: string;
  location: string;
  year: number;
  seed: string;
  image?: string;
}

/** Ten hand-picked photos for each year, taken from the troupe's Facebook page albums. */
const CURATED_PHOTOS: { file: string; year: number; suite?: DanceSuite }[] = [
  // 2017
  { file: 'year-2017-011', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-014', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-016', year: 2017, suite: 'Mindanao' },
  { file: 'year-2017-019', year: 2017, suite: 'Rural' },
  { file: 'year-2017-020', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-022', year: 2017, suite: 'Rural' },
  { file: 'year-2017-038', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-062', year: 2017, suite: 'Rural' },
  { file: 'year-2017-069', year: 2017, suite: 'Western influenced' },
  { file: 'year-2017-078', year: 2017, suite: 'Rural' },
  // 2018
  { file: 'year-2018-023', year: 2018, suite: 'Rural' },
  { file: 'year-2018-025', year: 2018, suite: 'Rural' },
  { file: 'year-2018-027', year: 2018, suite: 'Rural' },
  { file: 'year-2018-042', year: 2018, suite: 'Rural' },
  { file: 'year-2018-044', year: 2018, suite: 'Rural' },
  { file: 'year-2018-048', year: 2018, suite: 'Rural' },
  { file: 'year-2018-051', year: 2018, suite: 'Rural' },
  { file: 'year-2018-054', year: 2018, suite: 'Mindanao' },
  { file: 'year-2018-058', year: 2018, suite: 'Rural' },
  { file: 'year-2018-068', year: 2018, suite: 'Rural' },
  // 2019
  { file: 'year-2019-013', year: 2019, suite: 'Rural' },
  { file: 'year-2019-018', year: 2019, suite: 'Rural' },
  { file: 'year-2019-080', year: 2019, suite: 'Rural' },
  { file: 'year-2019-107', year: 2019, suite: 'Cordillera' },
  { file: 'year-2019-110', year: 2019, suite: 'Cordillera' },
  { file: 'year-2019-161', year: 2019, suite: 'Rural' },
  { file: 'year-2019-202', year: 2019, suite: 'Rural' },
  { file: 'year-2019-270', year: 2019, suite: 'Rural' },
  { file: 'year-2019-389', year: 2019, suite: 'Cordillera' },
  { file: 'year-2019-398', year: 2019, suite: 'Rural' },
  // 2020
  { file: 'year-2020-013', year: 2020, suite: 'Rural' },
  { file: 'year-2020-023', year: 2020, suite: 'Rural' },
  { file: 'year-2020-029', year: 2020, suite: 'Cordillera' },
  { file: 'year-2020-034', year: 2020, suite: 'Western influenced' },
  { file: 'year-2020-042', year: 2020, suite: 'Western influenced' },
  { file: 'year-2020-052', year: 2020, suite: 'Rural' },
  { file: 'year-2020-059', year: 2020, suite: 'Rural' },
  { file: 'year-2020-068', year: 2020, suite: 'Rural' },
  { file: 'year-2020-074', year: 2020, suite: 'Rural' },
  { file: 'year-2020-110', year: 2020, suite: 'Rural' },
  // 2021
  { file: 'year-2021-001', year: 2021 },
  { file: 'year-2021-002', year: 2021 },
  { file: 'year-2021-003', year: 2021 },
  { file: 'year-2021-004', year: 2021 },
  { file: 'year-2021-005', year: 2021 },
  { file: 'year-2021-006', year: 2021 },
  { file: 'year-2021-007', year: 2021 },
  { file: 'year-2021-008', year: 2021 },
  { file: 'year-2021-009', year: 2021 },
  { file: 'year-2021-010', year: 2021 },
  // 2022
  { file: 'year-2022-001', year: 2022 },
  { file: 'year-2022-002', year: 2022 },
  { file: 'year-2022-003', year: 2022 },
  { file: 'year-2022-004', year: 2022 },
  { file: 'year-2022-005', year: 2022 },
  { file: 'year-2022-006', year: 2022 },
  { file: 'year-2022-007', year: 2022 },
  { file: 'year-2022-008', year: 2022 },
  { file: 'year-2022-009', year: 2022 },
  { file: 'year-2022-010', year: 2022 },
  // 2023
  { file: 'year-2023-016', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-242', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-322', year: 2023, suite: 'Rural' },
  { file: 'year-2023-437', year: 2023, suite: 'Rural' },
  { file: 'year-2023-494', year: 2023, suite: 'Rural' },
  { file: 'year-2023-530', year: 2023, suite: 'Western influenced' },
  { file: 'year-2023-748', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-852', year: 2023, suite: 'Mindanao' },
  { file: 'year-2023-954', year: 2023, suite: 'Cordillera' },
  { file: 'year-2023-1079', year: 2023, suite: 'Cordillera' },
  // 2024
  { file: 'year-2024-034', year: 2024, suite: 'Cordillera' },
  { file: 'year-2024-049', year: 2024, suite: 'Rural' },
  { file: 'year-2024-153', year: 2024, suite: 'Western influenced' },
  { file: 'year-2024-193', year: 2024, suite: 'Rural' },
  { file: 'year-2024-225', year: 2024, suite: 'Rural' },
  { file: 'year-2024-402', year: 2024, suite: 'Rural' },
  { file: 'year-2024-408', year: 2024, suite: 'Rural' },
  { file: 'year-2024-447', year: 2024, suite: 'Rural' },
  { file: 'year-2024-476', year: 2024, suite: 'Rural' },
  { file: 'year-2024-483', year: 2024, suite: 'Rural' },
  // 2025
  { file: 'year-2025-305', year: 2025, suite: 'Rural' },
  { file: 'year-2025-307', year: 2025, suite: 'Rural' },
  { file: 'year-2025-317', year: 2025, suite: 'Rural' },
  { file: 'year-2025-327', year: 2025, suite: 'Rural' },
  { file: 'year-2025-398', year: 2025, suite: 'Rural' },
  { file: 'year-2025-415', year: 2025, suite: 'Rural' },
  { file: 'year-2025-464', year: 2025, suite: 'Rural' },
  { file: 'year-2025-468', year: 2025, suite: 'Rural' },
  { file: 'year-2025-474', year: 2025, suite: 'Rural' },
  { file: 'year-2025-486', year: 2025, suite: 'Rural' },
  // 2026
  { file: 'year-2026-010', year: 2026, suite: 'Rural' },
  { file: 'year-2026-023', year: 2026, suite: 'Rural' },
  { file: 'year-2026-025', year: 2026, suite: 'Rural' },
  { file: 'year-2026-064', year: 2026, suite: 'Rural' },
  { file: 'year-2026-066', year: 2026, suite: 'Rural' },
  { file: 'year-2026-069', year: 2026, suite: 'Rural' },
  { file: 'year-2026-071', year: 2026, suite: 'Rural' },
  { file: 'year-2026-089', year: 2026, suite: 'Rural' },
  { file: 'year-2026-138', year: 2026, suite: 'Rural' },
  { file: 'year-2026-140', year: 2026, suite: 'Rural' },
];

export const GALLERY_ITEMS: GalleryItem[] = CURATED_PHOTOS.map((photo, index) => ({
  id: `gallery-${index + 1}`,
  suite: photo.suite,
  caption: '',
  location: '',
  year: photo.year,
  seed: photo.file,
  image: `/images/facebook/${photo.file}.jpg`,
}));

export const MILESTONES = [
  { year: '1998', title: 'Founded by Ferdinand Aldaba', copy: 'Hiyas ng Hagonoy Folkloric Group is established in Hagonoy, Bulacan, to keep Philippine folk dance in the town.' },
  { year: '2015', title: 'Second place, Indakan sa Kalye', copy: 'The troupe places second with the Desposorio Festival and takes Best in Street Dance and Best in Costume.' },
  { year: '2016', title: 'Bulacan street dance champion', copy: 'Hiyas ng Hagonoy wins the Indakan sa Kalye grand showdown and is named Best Street Dance. The troupe also takes first place in the KBS Rewaynd folk dance category.' },
  { year: '2018', title: 'Champion again', copy: 'The Desposorio Festival presentation wins first place among 12 groups at Indakan sa Kalye, plus Best in Costume.' },
  { year: '2019', title: 'Galing Bulakenyo champion', copy: 'The troupe tops the folk dance category of the Galing Bulakenyo competition at the Bulacan Capitol Gymnasium.' },
  { year: '2020', title: 'Bulacan Online Dance Festival', copy: 'The company joins the province\'s online dance festival during the pandemic, alongside other Bulacan dance groups.' },
  { year: '2026', title: 'Twenty-eight years on', copy: 'The group continues to perform at fiestas, cultural nights, and school programmes across Bulacan.' },
];
