-- HHFG backend schema: enums, tables, privacy-safe public view, RLS, and storage buckets.

-- Enums
CREATE TYPE dance_type AS ENUM (
  'CULTURAL_SHOW',
  'STREET_DANCE',
  'FIESTA_PARADE',
  'SPECIAL_EVENT'
);

CREATE TYPE invitation_status AS ENUM (
  'PENDING',
  'APPROVED',
  'DECLINED'
);

CREATE TYPE post_category AS ENUM (
  'ACTIVITY',
  'WORKSHOP',
  'COMPETITION',
  'OUTREACH'
);

CREATE TYPE dance_suite AS ENUM (
  'MARIA_CLARA',
  'RURAL',
  'CORDILLERA',
  'MINDANAO'
);

CREATE TYPE member_role AS ENUM (
  'PRESIDENT',
  'CHOREOGRAPHER',
  'SENIOR_DANCER',
  'TRAINEE',
  'PROPS_WARDROBE',
  'MUSICIAN'
);

-- Tables
CREATE TABLE dance_invitations (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inviter_name        TEXT NOT NULL CHECK (char_length(btrim(inviter_name)) BETWEEN 2 AND 160),
  contact_number      TEXT NOT NULL CHECK (contact_number ~ '^(09|\+639)[0-9]{9}$'),
  email_or_social     TEXT,
  location            TEXT NOT NULL CHECK (char_length(btrim(location)) BETWEEN 3 AND 300),
  event_date          DATE NOT NULL,
  start_time          TIME NOT NULL,
  end_time            TIME NOT NULL,
  dance_type          dance_type NOT NULL,
  dancer_pairs        INT NOT NULL CHECK (dancer_pairs BETWEEN 1 AND 50),
  letter_file_name    TEXT NOT NULL,
  letter_storage_path TEXT NOT NULL,
  status              invitation_status NOT NULL DEFAULT 'PENDING',
  has_conflict        BOOLEAN NOT NULL DEFAULT FALSE,
  conflict_overridden BOOLEAN NOT NULL DEFAULT FALSE,
  admin_note          TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT dance_invitations_time_window CHECK (end_time > start_time)
);

CREATE INDEX idx_invitations_date_status ON dance_invitations (event_date, status);

CREATE TABLE blog_activity_posts (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title          TEXT NOT NULL,
  slug           TEXT UNIQUE NOT NULL,
  category       post_category NOT NULL,
  excerpt        TEXT NOT NULL,
  content        TEXT NOT NULL,
  cover_image    TEXT NOT NULL,
  gallery_images TEXT[] NOT NULL DEFAULT '{}',
  dance_suite    dance_suite,
  event_date     DATE NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE troupe_members (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name  TEXT NOT NULL,
  role       member_role NOT NULL,
  batch_year INT NOT NULL,
  photo_url  TEXT NOT NULL,
  is_active  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Keep updated_at accurate on every edit.
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER dance_invitations_set_updated_at
  BEFORE UPDATE ON dance_invitations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER blog_activity_posts_set_updated_at
  BEFORE UPDATE ON blog_activity_posts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Privacy-safe view for the public Upcoming Events page.
-- The view runs with its owner's privileges, so it exposes only approved rows
-- and never the inviter's contact details.
CREATE VIEW public_upcoming_events
WITH (security_barrier = TRUE) AS
SELECT
  id,
  event_date,
  start_time,
  end_time,
  location,
  dance_type
FROM dance_invitations
WHERE status = 'APPROVED'
ORDER BY event_date ASC, start_time ASC;

-- Table and view privileges
GRANT SELECT ON public_upcoming_events TO anon, authenticated;
GRANT SELECT ON blog_activity_posts, troupe_members TO anon, authenticated;
GRANT INSERT ON dance_invitations TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON dance_invitations, blog_activity_posts, troupe_members TO authenticated;

-- Row Level Security
ALTER TABLE dance_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_activity_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE troupe_members ENABLE ROW LEVEL SECURITY;

-- Public policies
-- Direct public inserts must start as a clean PENDING request; officers cannot be spoofed.
CREATE POLICY "Public can submit invitations"
  ON dance_invitations FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'PENDING'
    AND has_conflict = FALSE
    AND conflict_overridden = FALSE
    AND admin_note IS NULL
  );

CREATE POLICY "Public can read blog posts"
  ON blog_activity_posts FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Public can read active members"
  ON troupe_members FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

-- Admin policies. Any authenticated account is an officer: keep public sign-ups
-- disabled in Supabase Auth and create officer accounts from the dashboard.
CREATE POLICY "Admins have full access to invitations"
  ON dance_invitations FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE POLICY "Admins can manage blog posts"
  ON blog_activity_posts FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE POLICY "Admins can manage troupe members"
  ON troupe_members FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

-- Storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'invitation-letters',
  'invitation-letters',
  FALSE,
  10485760,
  ARRAY[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'gallery-media',
  'gallery-media',
  TRUE,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Private invitation letters: public upload only, admin read/delete.
CREATE POLICY "Public can upload invitation letters"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'invitation-letters');

CREATE POLICY "Admins can read invitation letters"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'invitation-letters');

CREATE POLICY "Admins can delete invitation letters"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'invitation-letters');

-- Public gallery media: public read, admin writes.
CREATE POLICY "Public can read gallery media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'gallery-media');

CREATE POLICY "Admins can upload gallery media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'gallery-media');

CREATE POLICY "Admins can update gallery media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'gallery-media')
  WITH CHECK (bucket_id = 'gallery-media');

CREATE POLICY "Admins can delete gallery media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'gallery-media');
