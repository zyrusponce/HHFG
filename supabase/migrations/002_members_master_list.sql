-- Replace the placeholder roster with the community-based master lists:
-- 19 regulars and 20 trainees. Batch year and photo are not recorded in the
-- master list; 0 and '' mean "not recorded" and the roster UI hides them.
DELETE FROM troupe_members
WHERE id::text LIKE '33333333-3333-4333-8333-%';

INSERT INTO troupe_members (id, full_name, role, batch_year, photo_url, is_active) VALUES
-- Regulars (boys)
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
-- Regulars (girls)
('33333333-3333-4333-8333-333333333312', 'Louella Ashley Q. Valencia', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333313', 'Jayden Mariel T. Ollon', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333314', 'Kycez Dhalia C. Carreon', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333315', 'Mhikairo Dela Cruz', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333316', 'Keshia G. Magaling', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333317', 'Aime Jyelle A. Dela Cruz', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333318', 'Jhomaeca S. Martin', 'SENIOR_DANCER', 0, '', TRUE),
('33333333-3333-4333-8333-333333333319', 'Zolen T. Abagat', 'SENIOR_DANCER', 0, '', TRUE),
-- Trainees (boys)
('33333333-3333-4333-8333-333333333320', 'Lance Mykel P. Lim', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333321', 'James Dominique P. Pangan', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333322', 'Aiden Florence F. Bundoc', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333323', 'Elijah Benriel V. Caparas', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333324', 'Eddie Boy R. Lacas', 'TRAINEE', 0, '', TRUE),
('33333333-3333-4333-8333-333333333325', 'Loui Jay N. Rosas', 'TRAINEE', 0, '', TRUE),
-- Trainees (girls)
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
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role,
  batch_year = EXCLUDED.batch_year,
  photo_url = EXCLUDED.photo_url,
  is_active = EXCLUDED.is_active;
