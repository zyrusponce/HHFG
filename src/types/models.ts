export type DanceInvitationType =
  | 'Cultural Show'
  | 'Street Dance'
  | 'Fiesta / Parade'
  | 'Special Event';

export type InvitationStatus = 'pending' | 'approved' | 'declined';

export interface DanceInvitation {
  id: string;
  inviterName: string;
  contactNumber: string;
  contactEmail?: string;
  location: string;
  eventDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  danceType: DanceInvitationType;
  dancerPairs: number;
  letterFileName: string;
  letterFileUrl: string;
  letterStoragePath?: string;
  status: InvitationStatus;
  hasConflict: boolean;
  conflictOverridden: boolean;
  adminNote?: string;
  createdAt: string;
}

export type BlogCategory = 'Activity' | 'Workshop' | 'Competition' | 'Outreach';

export type DanceSuite = 'Western influenced' | 'Rural' | 'Cordillera' | 'Mindanao';

export interface BlogActivityPost {
  id: string;
  title: string;
  slug: string;
  category: BlogCategory;
  excerpt: string;
  content: string;
  coverImage: string;
  coverPhoto?: string;
  galleryImages: string[];
  danceSuite?: DanceSuite;
  eventDate: string;
}

export type MemberRole = 'Regular' | 'Trainee';

export interface TroupeMember {
  id: string;
  fullName: string;
  role: MemberRole;
  roleLabel?: string;
  batchYear?: number;
  photoUrl: string;
  isActive: boolean;
}

export interface UpcomingEvent {
  id: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  danceType: DanceInvitationType;
}
