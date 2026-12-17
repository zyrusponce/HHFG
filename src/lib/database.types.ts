// Database types for the HHFG Supabase schema.
// Regenerate after schema changes with: supabase gen types typescript --local > src/lib/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      dance_invitations: {
        Row: {
          id: string;
          inviter_name: string;
          contact_number: string;
          email_or_social: string | null;
          location: string;
          event_date: string;
          start_time: string;
          end_time: string;
          dance_type: Database['public']['Enums']['dance_type'];
          dancer_pairs: number;
          letter_file_name: string;
          letter_storage_path: string;
          status: Database['public']['Enums']['invitation_status'];
          has_conflict: boolean;
          conflict_overridden: boolean;
          admin_note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          inviter_name: string;
          contact_number: string;
          email_or_social?: string | null;
          location: string;
          event_date: string;
          start_time: string;
          end_time: string;
          dance_type: Database['public']['Enums']['dance_type'];
          dancer_pairs: number;
          letter_file_name: string;
          letter_storage_path: string;
          status?: Database['public']['Enums']['invitation_status'];
          has_conflict?: boolean;
          conflict_overridden?: boolean;
          admin_note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['dance_invitations']['Insert']>;
        Relationships: [];
      };
      blog_activity_posts: {
        Row: {
          id: string;
          title: string;
          slug: string;
          category: Database['public']['Enums']['post_category'];
          excerpt: string;
          content: string;
          cover_image: string;
          gallery_images: string[];
          dance_suite: Database['public']['Enums']['dance_suite'] | null;
          event_date: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          category: Database['public']['Enums']['post_category'];
          excerpt: string;
          content: string;
          cover_image: string;
          gallery_images?: string[];
          dance_suite?: Database['public']['Enums']['dance_suite'] | null;
          event_date: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['blog_activity_posts']['Insert']>;
        Relationships: [];
      };
      troupe_members: {
        Row: {
          id: string;
          full_name: string;
          role: Database['public']['Enums']['member_role'];
          batch_year: number;
          photo_url: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          role: Database['public']['Enums']['member_role'];
          batch_year: number;
          photo_url: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['troupe_members']['Insert']>;
        Relationships: [];
      };
    };
    Views: {
      public_upcoming_events: {
        Row: {
          id: string;
          event_date: string;
          start_time: string;
          end_time: string;
          location: string;
          dance_type: Database['public']['Enums']['dance_type'];
        };
        Relationships: [];
      };
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      dance_type: 'CULTURAL_SHOW' | 'STREET_DANCE' | 'FIESTA_PARADE' | 'SPECIAL_EVENT';
      invitation_status: 'PENDING' | 'APPROVED' | 'DECLINED';
      post_category: 'ACTIVITY' | 'WORKSHOP' | 'COMPETITION' | 'OUTREACH';
      dance_suite: 'MARIA_CLARA' | 'RURAL' | 'CORDILLERA' | 'MINDANAO';
      member_role: 'PRESIDENT' | 'CHOREOGRAPHER' | 'SENIOR_DANCER' | 'TRAINEE' | 'PROPS_WARDROBE' | 'MUSICIAN';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
