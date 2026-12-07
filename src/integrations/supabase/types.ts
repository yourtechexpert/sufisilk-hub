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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          entity: string | null
          entity_id: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string | null
          entity_id?: string | null
          id?: string
          updated_at?: string
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          entity?: string | null
          entity_id?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      business_settings: {
        Row: {
          brand_display_name: string
          brand_tagline: string
          business_email: string
          business_name: string
          country: string
          created_at: string
          currency: string
          id: number
          require_mfa_for_admins: boolean
          session_timeout_minutes: number
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_display_name?: string
          brand_tagline?: string
          business_email?: string
          business_name?: string
          country?: string
          created_at?: string
          currency?: string
          id?: number
          require_mfa_for_admins?: boolean
          session_timeout_minutes?: number
          timezone?: string
          updated_at?: string
        }
        Update: {
          brand_display_name?: string
          brand_tagline?: string
          business_email?: string
          business_name?: string
          country?: string
          created_at?: string
          currency?: string
          id?: number
          require_mfa_for_admins?: boolean
          session_timeout_minutes?: number
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      catalogue_import_rows: {
        Row: {
          created_at: string
          id: string
          legacy_id: string
          product_id: string | null
          source_commit: string
          source_hash: string
          source_product: NonNullable<Json>
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          legacy_id: string
          product_id?: string | null
          source_commit: string
          source_hash: string
          source_product: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          legacy_id?: string
          product_id?: string | null
          source_commit?: string
          source_hash?: string
          source_product?: NonNullable<Json>
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalogue_import_rows_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_entries: {
        Row: {
          body: string
          content_key: string
          created_at: string
          id: string
          revision: number
          source_content: NonNullable<Json>
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          content_key: string
          created_at?: string
          id?: string
          revision?: number
          source_content?: NonNullable<Json>
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          content_key?: string
          created_at?: string
          id?: string
          revision?: number
          source_content?: NonNullable<Json>
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cms_revisions: {
        Row: {
          actor_id: string | null
          created_at: string
          entry_id: string
          id: string
          revision: number
          snapshot: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          entry_id: string
          id?: string
          revision: number
          snapshot: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          entry_id?: string
          id?: string
          revision?: number
          snapshot?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cms_revisions_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "cms_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      materials: {
        Row: {
          active: boolean
          category: string
          created_at: string
          id: string
          name: string
          notes: string
          reorder_level: string
          revision: number
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          created_at?: string
          id?: string
          name: string
          notes?: string
          reorder_level?: string
          revision?: number
          unit: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          created_at?: string
          id?: string
          name?: string
          notes?: string
          reorder_level?: string
          revision?: number
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_revisions: {
        Row: {
          actor_id: string | null
          created_at: string
          id: string
          product_id: string
          revision: number
          snapshot: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          id?: string
          product_id: string
          revision: number
          snapshot: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          id?: string
          product_id?: string
          revision?: number
          snapshot?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_revisions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_types: {
        Row: {
          allowed_sizes: string[]
          code: string
          created_at: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowed_sizes?: string[]
          code: string
          created_at?: string
          name: string
          updated_at?: string
        }
        Update: {
          allowed_sizes?: string[]
          code?: string
          created_at?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_variations: {
        Row: {
          active: boolean
          barcode: string | null
          created_at: string
          gtin: string | null
          id: string
          legacy_sku: string | null
          mrp_minor: number | null
          pricing_approved: boolean
          product_id: string
          selling_price_minor: number | null
          size: string
          sku: string
          source_content: NonNullable<Json>
          updated_at: string
          weight_g: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          barcode?: string | null
          created_at?: string
          gtin?: string | null
          id?: string
          legacy_sku?: string | null
          mrp_minor?: number | null
          pricing_approved?: boolean
          product_id: string
          selling_price_minor?: number | null
          size: string
          sku: string
          source_content?: NonNullable<Json>
          updated_at?: string
          weight_g?: number | null
        }
        Update: {
          active?: boolean
          barcode?: string | null
          created_at?: string
          gtin?: string | null
          id?: string
          legacy_sku?: string | null
          mrp_minor?: number | null
          pricing_approved?: boolean
          product_id?: string
          selling_price_minor?: number | null
          size?: string
          sku?: string
          source_content?: NonNullable<Json>
          updated_at?: string
          weight_g?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          description: string
          id: string
          legacy_id: string | null
          name: string
          product_type: string
          revision: number
          short_description: string
          slug: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          description?: string
          id?: string
          legacy_id?: string | null
          name: string
          product_type: string
          revision?: number
          short_description?: string
          slug: string
          status?: string
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          description?: string
          id?: string
          legacy_id?: string | null
          name?: string
          product_type?: string
          revision?: number
          short_description?: string
          slug?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_type_fk"
            columns: ["product_type"]
            isOneToOne: false
            referencedRelation: "product_types"
            referencedColumns: ["code"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          created_at: string
          permission: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          permission: string
          role: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          permission?: string
          role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_role_fkey"
            columns: ["role"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["code"]
          },
        ]
      }
      roles: {
        Row: {
          code: string
          created_at: string
          is_system: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          is_system?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          is_system?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      storefront_migration_sources: {
        Row: {
          created_at: string
          id: string
          manifest: NonNullable<Json>
          source_commit: string
          source_sha256: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          manifest: NonNullable<Json>
          source_commit: string
          source_sha256: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          manifest?: NonNullable<Json>
          source_commit?: string
          source_sha256?: string
          updated_at?: string
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          active: boolean
          business_name: string
          category: string
          contact_person: string
          created_at: string
          email: string
          id: string
          name: string
          notes: string
          phone: string
          revision: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          business_name?: string
          category?: string
          contact_person?: string
          created_at?: string
          email?: string
          id?: string
          name: string
          notes?: string
          phone?: string
          revision?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          business_name?: string
          category?: string
          contact_person?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string
          phone?: string
          revision?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_fkey"
            columns: ["role"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["code"]
          },
        ]
      }
    }
    Views: {
      staff_members: {
        Row: {
          email: string | null
          full_name: string | null
          role: string | null
          status: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          email?: string | null
          full_name?: string | null
          role?: never
          status?: string | null
          user_id?: string | null
        }
        Update: {
          email?: string | null
          full_name?: string | null
          role?: never
          status?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_update_staff: {
        Args: { p_role?: string; p_status?: string; p_user_id: string }
        Returns: undefined
      }
      get_my_staff: { Args: Record<PropertyKey, never>; Returns: Json }
      has_permission: { Args: { p_permission: string }; Returns: boolean }
      has_role: { Args: { _role: string; _user_id: string }; Returns: boolean }
      hub_audit: {
        Args: {
          p_action: string
          p_details?: Json
          p_entity: string
          p_id: string
        }
        Returns: undefined
      }
      is_active_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      provision_initial_owner: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      register_staff_invitation: {
        Args: { p_role: string; p_user_id: string }
        Returns: undefined
      }
      save_cms_draft: { Args: { p: Json }; Returns: string }
      save_material: { Args: { p: Json }; Returns: string }
      save_product_draft: { Args: { p: Json }; Returns: string }
      save_supplier: { Args: { p: Json }; Returns: string }
      stage_catalogue: {
        Args: { p_commit: string; p_rows: Json }
        Returns: number
      }
      stage_storefront_manifest: {
        Args: { p_commit: string; p_manifest: Json }
        Returns: string
      }
      update_business_settings: { Args: { p: Json }; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
