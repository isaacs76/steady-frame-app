export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      coach_notes: {
        Row: {
          audio_url: string | null
          coach_id: string
          content: string
          created_at: string
          expires_at: string | null
          id: string
          kind: string
          member_id: string
          read_at: string | null
        }
        Insert: {
          audio_url?: string | null
          coach_id: string
          content: string
          created_at?: string
          expires_at?: string | null
          id?: string
          kind?: string
          member_id: string
          read_at?: string | null
        }
        Update: {
          audio_url?: string | null
          coach_id?: string
          content?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          kind?: string
          member_id?: string
          read_at?: string | null
        }
        Relationships: []
      }
      coaching_requests: {
        Row: {
          created_at: string
          email: string
          first_name: string
          id: string
          message: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          first_name: string
          id?: string
          message?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          message?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      daily_checks: {
        Row: {
          check_date: string
          completed_actions: Json
          created_at: string
          energy: number | null
          extra: Json
          id: string
          mood: number | null
          notes: string | null
          nutrition_score: number | null
          sleep_hours: number | null
          training: boolean | null
          user_id: string
        }
        Insert: {
          check_date?: string
          completed_actions?: Json
          created_at?: string
          energy?: number | null
          extra?: Json
          id?: string
          mood?: number | null
          notes?: string | null
          nutrition_score?: number | null
          sleep_hours?: number | null
          training?: boolean | null
          user_id: string
        }
        Update: {
          check_date?: string
          completed_actions?: Json
          created_at?: string
          energy?: number | null
          extra?: Json
          id?: string
          mood?: number | null
          notes?: string | null
          nutrition_score?: number | null
          sleep_hours?: number | null
          training?: boolean | null
          user_id?: string
        }
        Relationships: []
      }
      diet_checks: {
        Row: {
          check_date: string
          created_at: string
          id: string
          status: string
          user_id: string
        }
        Insert: {
          check_date?: string
          created_at?: string
          id?: string
          status: string
          user_id: string
        }
        Update: {
          check_date?: string
          created_at?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      entitlements: {
        Row: {
          entitlement: string
          expires_at: string | null
          source: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          entitlement: string
          expires_at?: string | null
          source?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          entitlement?: string
          expires_at?: string | null
          source?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      foods: {
        Row: {
          calories_per_100g: number
          carbs_per_100g: number
          category: string
          created_at: string
          fats_per_100g: number
          id: string
          name: string
          proteins_per_100g: number
        }
        Insert: {
          calories_per_100g: number
          carbs_per_100g: number
          category: string
          created_at?: string
          fats_per_100g: number
          id?: string
          name: string
          proteins_per_100g: number
        }
        Update: {
          calories_per_100g?: number
          carbs_per_100g?: number
          category?: string
          created_at?: string
          fats_per_100g?: number
          id?: string
          name?: string
          proteins_per_100g?: number
        }
        Relationships: []
      }
      meal_items: {
        Row: {
          created_at: string
          food_id: string
          id: string
          meal_id: string
          quantity_grams: number
        }
        Insert: {
          created_at?: string
          food_id: string
          id?: string
          meal_id: string
          quantity_grams?: number
        }
        Update: {
          created_at?: string
          food_id?: string
          id?: string
          meal_id?: string
          quantity_grams?: number
        }
        Relationships: [
          {
            foreignKeyName: "meal_items_food_id_fkey"
            columns: ["food_id"]
            isOneToOne: false
            referencedRelation: "foods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meal_items_meal_id_fkey"
            columns: ["meal_id"]
            isOneToOne: false
            referencedRelation: "meals"
            referencedColumns: ["id"]
          },
        ]
      }
      meal_templates: {
        Row: {
          carbs: number
          coach_id: string | null
          created_at: string
          description: string | null
          fat: number
          id: string
          image_url: string | null
          is_premium: boolean
          items: Json
          kcal: number
          name: string
          protein: number
          slot: string
        }
        Insert: {
          carbs?: number
          coach_id?: string | null
          created_at?: string
          description?: string | null
          fat?: number
          id?: string
          image_url?: string | null
          is_premium?: boolean
          items?: Json
          kcal?: number
          name: string
          protein?: number
          slot: string
        }
        Update: {
          carbs?: number
          coach_id?: string | null
          created_at?: string
          description?: string | null
          fat?: number
          id?: string
          image_url?: string | null
          is_premium?: boolean
          items?: Json
          kcal?: number
          name?: string
          protein?: number
          slot?: string
        }
        Relationships: []
      }
      meals: {
        Row: {
          created_at: string
          id: string
          meal_date: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          meal_date?: string
          name?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          meal_date?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          activity_level: string | null
          age: number | null
          created_at: string
          cycle_last_period_date: string | null
          cycle_length: number | null
          cycle_module_enabled: boolean | null
          first_name: string
          goal: string | null
          height_cm: number | null
          id: string
          is_coaching_client: boolean
          is_premium: boolean
          last_name: string | null
          onboarding_completed: boolean
          pattern_detected: boolean
          pattern_weekday: number | null
          sex: string | null
          updated_at: string
          weight_kg: number | null
        }
        Insert: {
          activity_level?: string | null
          age?: number | null
          created_at?: string
          cycle_last_period_date?: string | null
          cycle_length?: number | null
          cycle_module_enabled?: boolean | null
          first_name?: string
          goal?: string | null
          height_cm?: number | null
          id: string
          is_coaching_client?: boolean
          is_premium?: boolean
          last_name?: string | null
          onboarding_completed?: boolean
          pattern_detected?: boolean
          pattern_weekday?: number | null
          sex?: string | null
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          activity_level?: string | null
          age?: number | null
          created_at?: string
          cycle_last_period_date?: string | null
          cycle_length?: number | null
          cycle_module_enabled?: boolean | null
          first_name?: string
          goal?: string | null
          height_cm?: number | null
          id?: string
          is_coaching_client?: boolean
          is_premium?: boolean
          last_name?: string | null
          onboarding_completed?: boolean
          pattern_detected?: boolean
          pattern_weekday?: number | null
          sex?: string | null
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: []
      }
      sos_categories: {
        Row: {
          icon: string | null
          id: string
          is_active: boolean
          slug: string
          sort_order: number
          subtitle: string | null
          title: string
        }
        Insert: {
          icon?: string | null
          id?: string
          is_active?: boolean
          slug: string
          sort_order?: number
          subtitle?: string | null
          title: string
        }
        Update: {
          icon?: string | null
          id?: string
          is_active?: boolean
          slug?: string
          sort_order?: number
          subtitle?: string | null
          title?: string
        }
        Relationships: []
      }
      sos_items: {
        Row: {
          audio_path: string | null
          body: string | null
          category_id: string
          duration_sec: number | null
          id: string
          is_free: boolean
          sort_order: number
          title: string
          type: string
        }
        Insert: {
          audio_path?: string | null
          body?: string | null
          category_id: string
          duration_sec?: number | null
          id?: string
          is_free?: boolean
          sort_order?: number
          title: string
          type: string
        }
        Update: {
          audio_path?: string | null
          body?: string | null
          category_id?: string
          duration_sec?: number | null
          id?: string
          is_free?: boolean
          sort_order?: number
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "sos_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "sos_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      sos_sessions: {
        Row: {
          category_id: string | null
          created_at: string
          id: string
          item_id: string | null
          outcome: string | null
          paywall_shown: boolean
          user_id: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          id?: string
          item_id?: string | null
          outcome?: string | null
          paywall_shown?: boolean
          user_id: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          id?: string
          item_id?: string | null
          outcome?: string | null
          paywall_shown?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sos_sessions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "sos_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sos_sessions_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "sos_items"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      weekly_reports: {
        Row: {
          avg_score: number | null
          content: string
          created_at: string
          days_held: number
          id: string
          jokers_used: number
          user_id: string
          week_start: string
        }
        Insert: {
          avg_score?: number | null
          content: string
          created_at?: string
          days_held?: number
          id?: string
          jokers_used?: number
          user_id: string
          week_start: string
        }
        Update: {
          avg_score?: number | null
          content?: string
          created_at?: string
          days_held?: number
          id?: string
          jokers_used?: number
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      sos_items_public: {
        Row: {
          category_id: string | null
          duration_sec: number | null
          id: string | null
          is_free: boolean | null
          sort_order: number | null
          title: string | null
          type: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_sos_pro: { Args: never; Returns: boolean }
      is_profile_owner: { Args: { profile_id: string }; Returns: boolean }
      list_sos_metadata: {
        Args: never
        Returns: {
          category_id: string
          duration_sec: number
          id: string
          is_free: boolean
          sort_order: number
          title: string
          type: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "coach" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "coach", "user"],
    },
  },
} as const
