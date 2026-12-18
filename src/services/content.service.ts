import type { Database } from '../lib/database.types';
import type {
  BlogActivityPost,
  BlogCategory,
  DanceInvitationType,
  DanceSuite,
  MemberRole,
  TroupeMember,
  UpcomingEvent,
} from '../types/models';

type DanceTypeDb = Database['public']['Enums']['dance_type'];
type PostCategoryDb = Database['public']['Enums']['post_category'];
type DanceSuiteDb = Database['public']['Enums']['dance_suite'];
type MemberRoleDb = Database['public']['Enums']['member_role'];

const DANCE_TYPE_FROM_DB: Record<DanceTypeDb, DanceInvitationType> = {
  CULTURAL_SHOW: 'Cultural Show',
  STREET_DANCE: 'Street Dance',
  FIESTA_PARADE: 'Fiesta / Parade',
  SPECIAL_EVENT: 'Special Event',
};

const DANCE_TYPE_TO_DB: Record<DanceInvitationType, DanceTypeDb> = {
  'Cultural Show': 'CULTURAL_SHOW',
  'Street Dance': 'STREET_DANCE',
  'Fiesta / Parade': 'FIESTA_PARADE',
  'Special Event': 'SPECIAL_EVENT',
};

const POST_CATEGORY_FROM_DB: Record<PostCategoryDb, BlogCategory> = {
  ACTIVITY: 'Activity',
  WORKSHOP: 'Workshop',
  COMPETITION: 'Competition',
  OUTREACH: 'Outreach',
};

const DANCE_SUITE_FROM_DB: Record<DanceSuiteDb, DanceSuite> = {
  MARIA_CLARA: 'Western influenced',
  RURAL: 'Rural',
  CORDILLERA: 'Cordillera',
  MINDANAO: 'Mindanao',
};

const MEMBER_ROLE_LABEL: Record<MemberRoleDb, string> = {
  PRESIDENT: 'President',
  CHOREOGRAPHER: 'Choreographer',
  SENIOR_DANCER: 'Regular Dancer',
  TRAINEE: 'Trainee',
  PROPS_WARDROBE: 'Props & Wardrobe',
  MUSICIAN: 'Musician',
};

export function danceTypeFromDb(value: DanceTypeDb): DanceInvitationType {
  return DANCE_TYPE_FROM_DB[value];
}

export function danceTypeToDb(value: DanceInvitationType): DanceTypeDb {
  return DANCE_TYPE_TO_DB[value];
}

export function mapPostRow(row: Database['public']['Tables']['blog_activity_posts']['Row']): BlogActivityPost {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: POST_CATEGORY_FROM_DB[row.category],
    excerpt: row.excerpt,
    content: row.content,
    coverImage: row.cover_image,
    coverPhoto: row.cover_image,
    galleryImages: row.gallery_images ?? [],
    danceSuite: row.dance_suite ? DANCE_SUITE_FROM_DB[row.dance_suite] : undefined,
    eventDate: row.event_date,
  };
}

export function mapMemberRow(row: Database['public']['Tables']['troupe_members']['Row']): TroupeMember {
  const role: MemberRole = row.role === 'TRAINEE' ? 'Trainee' : 'Regular';
  return {
    id: row.id,
    fullName: row.full_name,
    role,
    roleLabel: MEMBER_ROLE_LABEL[row.role],
    batchYear: row.batch_year || undefined,
    photoUrl: row.photo_url,
    isActive: row.is_active,
  };
}

export function mapUpcomingEventRow(row: Database['public']['Views']['public_upcoming_events']['Row']): UpcomingEvent {
  return {
    id: row.id,
    eventDate: row.event_date,
    startTime: row.start_time.slice(0, 5),
    endTime: row.end_time.slice(0, 5),
    location: row.location,
    danceType: DANCE_TYPE_FROM_DB[row.dance_type],
  };
}
