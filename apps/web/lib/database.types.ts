export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          username: string | null;
          birthdate: string | null;
          gender: string | null;
          city: string | null;
          country: string | null;
          bio: string | null;
          education: string | null;
          profession: string | null;
          company: string | null;
          goals: string[];
          traits: string[];
          social_links: Json;
          completion: number;
          verification_status: string;
          onboarding_completed: boolean;
          is_admin: boolean;
          last_active_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & { id: string; display_name: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      profile_photos: {
        Row: {
          id: string;
          user_id: string;
          url: string;
          cloudinary_public_id: string | null;
          position: number;
          is_primary: boolean;
          moderation_status: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profile_photos"]["Row"]> & { user_id: string; url: string };
        Update: Partial<Database["public"]["Tables"]["profile_photos"]["Row"]>;
      };
      interests: {
        Row: { id: string; name: string; category: string | null; created_at: string };
        Insert: { id?: string; name: string; category?: string | null };
        Update: Partial<Database["public"]["Tables"]["interests"]["Row"]>;
      };
      user_interests: {
        Row: { user_id: string; interest_id: string; weight: number; created_at: string };
        Insert: { user_id: string; interest_id: string; weight?: number };
        Update: Partial<Database["public"]["Tables"]["user_interests"]["Row"]>;
      };
      preferences: {
        Row: {
          user_id: string;
          min_age: number;
          max_age: number;
          goals: string[];
          interest_filters: string[];
          max_distance_km: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["preferences"]["Row"]> & { user_id: string };
        Update: Partial<Database["public"]["Tables"]["preferences"]["Row"]>;
      };
      privacy_settings: {
        Row: {
          user_id: string;
          show_age: boolean;
          show_distance: boolean;
          show_online_status: boolean;
          incognito: boolean;
          screenshot_alerts: boolean;
          allow_message_images: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["privacy_settings"]["Row"]> & { user_id: string };
        Update: Partial<Database["public"]["Tables"]["privacy_settings"]["Row"]>;
      };
      swipes: {
        Row: {
          id: string;
          swiper_id: string;
          target_id: string;
          action: "like" | "pass" | "superlike";
          created_at: string;
        };
        Insert: { id?: string; swiper_id: string; target_id: string; action: "like" | "pass" | "superlike" };
        Update: Partial<Database["public"]["Tables"]["swipes"]["Row"]>;
      };
      matches: {
        Row: {
          id: string;
          user_low_id: string;
          user_high_id: string;
          compatibility_score: number;
          explanation: Json;
          status: "active" | "unmatched" | "reported";
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["matches"]["Row"]> & { user_low_id: string; user_high_id: string };
        Update: Partial<Database["public"]["Tables"]["matches"]["Row"]>;
      };
      chat_messages: {
        Row: {
          id: string;
          match_id: string;
          sender_id: string;
          body: string | null;
          image_url: string | null;
          voice_url: string | null;
          kind: "text" | "image" | "voice" | "system";
          reactions: Json;
          read_at: string | null;
          moderation_status: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["chat_messages"]["Row"]> & { match_id: string; sender_id: string };
        Update: Partial<Database["public"]["Tables"]["chat_messages"]["Row"]>;
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          target_id: string;
          reason: string;
          details: string | null;
          status: "open" | "reviewing" | "resolved" | "dismissed";
          created_at: string;
          resolved_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["reports"]["Row"]> & { reporter_id: string; target_id: string; reason: string };
        Update: Partial<Database["public"]["Tables"]["reports"]["Row"]>;
      };
      blocks: {
        Row: { blocker_id: string; blocked_id: string; created_at: string };
        Insert: { blocker_id: string; blocked_id: string };
        Update: Partial<Database["public"]["Tables"]["blocks"]["Row"]>;
      };
    };
    Views: {
      admin_platform_analytics: {
        Row: {
          total_users: number | null;
          onboarded_users: number | null;
          verified_users: number | null;
          total_swipes: number | null;
          total_matches: number | null;
          active_matches: number | null;
          total_messages: number | null;
          open_reports: number | null;
          blocked_pairs: number | null;
        };
      };
    };
    Functions: {
      create_profile_for_new_user: { Args: never; Returns: unknown };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
