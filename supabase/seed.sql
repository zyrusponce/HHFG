-- Sample HHFG data: activity posts, troupe members, and overlapping bookings.
-- Fixed UUIDs and ON CONFLICT DO NOTHING make this seed safe to run more than once.

-- Dance invitations: two overlapping PENDING bookings on 2027-02-14
-- (09:00-11:00 approved, then 11:30-13:30 pending; the 30-minute gap is inside
-- the 60-minute travel buffer, so the second booking is flagged as a conflict).
INSERT INTO dance_invitations (
  id, inviter_name, contact_number, email_or_social, location,
  event_date, start_time, end_time, dance_type, dancer_pairs,
  letter_file_name, letter_storage_path, status, has_conflict,
  conflict_overridden, admin_note
) VALUES
(
  '11111111-1111-4111-8111-111111111101',
  'Barangay San Juan Fiesta Committee',
  '09174823391',
  'sanjuanfiesta.hagonoy@gmail.com',
  'Barangay San Juan Covered Court, Hagonoy, Bulacan',
  DATE '2027-02-14', TIME '09:00', TIME '11:00', 'FIESTA_PARADE', 6,
  'sanjuan-fiesta-invitation-letter.pdf',
  'seed/11111111-1111-4111-8111-111111111101/sanjuan-fiesta-invitation-letter.pdf',
  'APPROVED', FALSE, FALSE,
  'Confirmed with the barangay cultural officer. Two encores approved.'
),
(
  '11111111-1111-4111-8111-111111111102',
  'Hagonoy National High School',
  '09952148860',
  'hnhs.anniversary@deped.gov.ph',
  'Hagonoy National High School Gymnasium, Hagonoy, Bulacan',
  DATE '2027-02-14', TIME '11:30', TIME '13:30', 'CULTURAL_SHOW', 5,
  'hnhs-80th-anniversary-letter.pdf',
  'seed/11111111-1111-4111-8111-111111111102/hnhs-80th-anniversary-letter.pdf',
  'PENDING', TRUE, FALSE,
  NULL
),
(
  '11111111-1111-4111-8111-111111111103',
  'Malolos City Tourism Office',
  '09183357702',
  NULL,
  'Bulacan Capitol Gymnasium, Malolos, Bulacan',
  DATE '2027-02-14', TIME '18:00', TIME '20:00', 'CULTURAL_SHOW', 8,
  'malolos-heritage-week-letter.docx',
  'seed/11111111-1111-4111-8111-111111111103/malolos-heritage-week-letter.docx',
  'PENDING', FALSE, FALSE,
  NULL
),
(
  '11111111-1111-4111-8111-111111111104',
  'Bulacan Provincial Cultural Foundation',
  '09204416633',
  'culture@bulacanfoundation.org',
  'Provincial Capitol Grounds, Malolos, Bulacan',
  DATE '2027-03-07', TIME '15:00', TIME '18:30', 'SPECIAL_EVENT', 8,
  'provincial-cultural-night-letter.pdf',
  'seed/11111111-1111-4111-8111-111111111104/provincial-cultural-night-letter.pdf',
  'APPROVED', FALSE, FALSE,
  'Capitol Cultural Night. Stage manager will confirm ingress at 12:00 NN.'
),
(
  '11111111-1111-4111-8111-111111111105',
  'Paombong Mango Festival Organizing Committee',
  '09169081145',
  NULL,
  'Paombong Municipal Plaza, Paombong, Bulacan',
  DATE '2027-03-21', TIME '09:00', TIME '12:00', 'STREET_DANCE', 10,
  'paombong-mango-festival.jpg',
  'seed/11111111-1111-4111-8111-111111111105/paombong-mango-festival.jpg',
  'PENDING', FALSE, FALSE,
  NULL
),
(
  '11111111-1111-4111-8111-111111111106',
  'Del Carmen Chapel Pastoral Council',
  '09087725519',
  NULL,
  'Del Carmen Chapel, Hagonoy, Bulacan',
  DATE '2027-02-14', TIME '13:00', TIME '15:00', 'SPECIAL_EVENT', 4,
  'del-carmen-chapel-letter.pdf',
  'seed/11111111-1111-4111-8111-111111111106/del-carmen-chapel-letter.pdf',
  'DECLINED', FALSE, FALSE,
  'Declined: the troupe is already engaged at the covered court that afternoon.'
)
ON CONFLICT (id) DO NOTHING;

-- Blog / activity posts
INSERT INTO blog_activity_posts (
  id, title, slug, category, excerpt, content, cover_image,
  gallery_images, dance_suite, event_date
) VALUES
(
  '22222222-2222-4222-8222-222222222201',
  'Dancing the Plaza to Life at the Sto. Niño Fiesta',
  'sto-nino-fiesta-2026',
  'ACTIVITY',
  'Ten pairs performed the full rural suite at the Hagonoy Municipal Plaza, closing the fiesta procession with a two-encore Singkil.',
  E'Hiyas ng Hagonoy closed the Sto. Niño de Hagonoy fiesta with a 45-minute programme built around the rural suite, followed by a shortened Singkil for the plaza crowd. The troupe fielded ten pairs, including four trainees on their first municipal performance.\n\nPreparation began at 2:00 PM at the municipal gymnasium, where wardrobe captain Eloisa Ramos checked the baro''t saya sets for the planting sequence.\n\nWe thank the parish fiesta committee for the stage, the tent, and the cold water that kept forty dancers upright through the two encores.',
  '/images/facebook/album-005.jpg',
  ARRAY['/images/facebook/album-006.jpg', '/images/facebook/album-007.jpg', '/images/facebook/album-008.jpg'],
  'RURAL',
  DATE '2026-11-22'
),
(
  '22222222-2222-4222-8222-222222222202',
  'Saturday Workshops Open to Barangay Youth',
  'barangay-youth-workshops',
  'WORKSHOP',
  'Free twice-monthly workshops now run at the municipal gymnasium, with bamboo rhythm sessions and basic Carinosa footwork for beginners.',
  E'The troupe opened its rehearsal floor to beginners from Barangays Sto. Niño, San Juan, and Tampok. Each session starts with thirty minutes of bamboo rhythm drills, then splits into two groups: a Carinosa clinic for newcomers and repertoire review for returning members.\n\nWe keep the group to 24 participants so every trainee gets a correction during the hour. Reservations are handled by the barangay youth councils, and the next intake opens in January.\n\nNo costume and no fee is required for the first month. Come in comfortable clothes and bring water.',
  '/images/facebook/album-125.jpg',
  ARRAY['/images/facebook/album-126.jpg', '/images/facebook/album-127.jpg'],
  'MARIA_CLARA',
  DATE '2026-11-07'
),
(
  '22222222-2222-4222-8222-222222222203',
  'Second Place at the Bulacan Folk Dance Competition',
  'bulacan-folk-dance-competition',
  'COMPETITION',
  'Our Cordillera suite placed second among eleven town delegations, with the judges citing the troupe''s clean Banga transitions.',
  E'Eleven delegations from across Bulacan competed at the provincial capitol grounds. Hiyas ng Hagonoy presented a seven-minute Cordillera suite: Ragragsakan, Banga, and a condensed Uyaoy finale.\n\nThe company placed second. The panel noted the discipline of the Banga transitions and the restraint of the musical arrangement by resident musician Jun Peralta. Team B, composed mainly of trainees, also performed as an exhibition number.\n\nThe trophy is displayed at the municipal gymnasium lobby, beside the troupe''s 2023 and 2019 certificates.',
  '/images/facebook/album-185.jpg',
  ARRAY['/images/facebook/album-186.jpg', '/images/facebook/album-187.jpg', '/images/facebook/album-188.jpg'],
  'CORDILLERA',
  DATE '2026-10-25'
),
(
  '22222222-2222-4222-8222-222222222204',
  'Costume Repair Drive for Flood-Affected Barangays',
  'costume-repair-drive',
  'OUTREACH',
  'Members spent two Sundays sorting, washing, and repairing 68 costume pieces for families in Barangays Palapat and San Isidro.',
  E'After the October flooding, the troupe turned its wardrobe room into a repair station. Members sorted donations of fabric, sorted reusable trim, and washed 68 costume pieces for families who lost wardrobes.\n\nWe also donated 40 sets of school supplies collected during our mini-concert at the gymnasium. The barangay health workers handled distribution.\n\nThe wardrobe room reopens for regular rehearsal use on the first Tuesday after the holidays.',
  '/images/facebook/album-030.jpg',
  ARRAY['/images/facebook/album-031.jpg', '/images/facebook/album-032.jpg'],
  NULL,
  DATE '2026-10-04'
),
(
  '22222222-2222-4222-8222-222222222205',
  'Our Mindanao Suite Returns to the Repertoire',
  'mindanao-suite-returns',
  'ACTIVITY',
  'After two seasons in storage, the Singkil and Kappa Malong-Malong set was restaged with new kulintang accompaniment.',
  E'The Mindanao suite was retired in 2024 when the brass and bamboo props needed rebuilding. This month, the company restaged both Singkil and Kappa Malong-Malong with new kulintang accompaniment recorded with the Hagonoy Youth Music Ensemble.\n\nThe restaging keeps the traditional fan formations but trims the suite to eleven minutes for municipal programmes. Choreographer Corazon Dimaculangan reworked the entrance to suit smaller covered courts.\n\nA full-length preview is planned for the provincial cultural night.',
  '/images/facebook/album-210.jpg',
  ARRAY['/images/facebook/album-211.jpg', '/images/facebook/album-212.jpg'],
  'MINDANAO',
  DATE '2026-12-06'
)
ON CONFLICT DO NOTHING;

-- Troupe members: community-based master lists (19 regulars + 20 trainees).
-- batch_year 0 and photo_url '' mean the master list does not record them.
INSERT INTO troupe_members (id, full_name, role, batch_year, photo_url, is_active) VALUES
('33333333-3333-4333-8333-333333333301', 'John Adrian S. Luarca', 'PRESIDENT', 0, '', TRUE),
('33333333-3333-4333-8333-333333333302', 'Edward G. Bautista', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333303', 'Aldwin Darren C. Ramos', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333304', 'Kyle Jebard C. Bautista', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333305', 'Johan Norel R. Samera', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333306', 'Isaarh Janzen S. Valencia', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333307', 'Von Carl C. Marasigan', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333308', 'Michael Angelo N. Faderogaya', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333309', 'Yhuan Drei Malutao', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333310', 'Ednarlyn Jay C. Santos', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333311', 'Jules Matthew B. Palma', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333312', 'Louella Ashley Q. Valencia', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333313', 'Jayden Mariel T. Ollon', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333314', 'Kycez Dhalia C. Carreon', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333315', 'Mhikairo Dela Cruz', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333316', 'Keshia G. Magaling', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333317', 'Aime Jyelle A. Dela Cruz', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333318', 'Jhomaeca S. Martin', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333319', 'Zolen T. Abagat', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333320', 'Lance Mykel P. Lim', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333321', 'James Dominique P. Pangan', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333322', 'Aiden Florence F. Bundoc', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333323', 'Elijah Benriel V. Caparas', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333324', 'Eddie Boy R. Lacas', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333325', 'Loui Jay N. Rosas', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333326', 'Nicole DG. Santos', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333327', 'Althea C. Bautista', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333328', 'Rhiane Aguinaldo', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333329', 'Stephanie A. Reyes', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333330', 'Ghave DG. De Leon', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333331', 'Kim Cyrill Dela Cruz', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333332', 'Bea Paguinto', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333333', 'Jennica Princess R. Kasil', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333334', 'Rishamae B. Leguin', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333335', 'Aleiyah Juliet DC. Santos', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333336', 'Jewelle Rhucelle D.G Valencia', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333337', 'Jamaica Lexie A. Aquino', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333338', 'Nur-Aina F. Kotoh', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333339', 'Precious Jolina M. Lopez', 'TRAINEE', 0, '', TRUE)
ON CONFLICT (id) DO NOTHING;
