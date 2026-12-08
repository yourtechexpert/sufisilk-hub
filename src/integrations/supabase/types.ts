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
      automation_jobs: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      automation_runs: {
        Row: {
          affected_records: number
          attempts: number
          created_at: string
          dedupe_key: string
          duration_ms: number | null
          error_code: string
          error_history: NonNullable<Json>
          finished_at: string | null
          id: string
          job_id: string
          started_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affected_records?: number
          attempts?: number
          created_at?: string
          dedupe_key: string
          duration_ms?: number | null
          error_code?: string
          error_history?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          job_id: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          affected_records?: number
          attempts?: number
          created_at?: string
          dedupe_key?: string
          duration_ms?: number | null
          error_code?: string
          error_history?: NonNullable<Json>
          finished_at?: string | null
          id?: string
          job_id?: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "automation_runs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "automation_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      business_notifications: {
        Row: {
          audience_permission: string
          created_at: string
          entity: string
          entity_id: string
          event_key: string | null
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience_permission: string
          created_at?: string
          entity: string
          entity_id: string
          event_key?: string | null
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          audience_permission?: string
          created_at?: string
          entity?: string
          entity_id?: string
          event_key?: string | null
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      business_profile_revisions: {
        Row: {
          actor_id: string | null
          created_at: string
          id: string
          revision: number
          snapshot: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          id?: string
          revision: number
          snapshot: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          id?: string
          revision?: number
          snapshot?: NonNullable<Json>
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
      channel_listings: {
        Row: {
          category_mapping: string
          channel: string
          channel_sku: string
          created_at: string
          description: string
          id: string
          revision: number
          status: string
          title: string
          updated_at: string
          variation_id: string
        }
        ComputedFields: never
        Insert: {
          category_mapping?: string
          channel: string
          channel_sku?: string
          created_at?: string
          description?: string
          id?: string
          revision?: number
          status?: string
          title?: string
          updated_at?: string
          variation_id: string
        }
        Update: {
          category_mapping?: string
          channel?: string
          channel_sku?: string
          created_at?: string
          description?: string
          id?: string
          revision?: number
          status?: string
          title?: string
          updated_at?: string
          variation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_listings_variation_id_fkey"
            columns: ["variation_id"]
            isOneToOne: false
            referencedRelation: "product_variations"
            referencedColumns: ["id"]
          },
        ]
      }
      cms_entries: {
        Row: {
          approval_reference: string
          body: string
          content_key: string
          content_type: string
          created_at: string
          id: string
          publish_at: string | null
          revision: number
          sort_order: number
          source_content: NonNullable<Json>
          status: string
          title: string
          updated_at: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          approval_reference?: string
          body?: string
          content_key: string
          content_type?: string
          created_at?: string
          id?: string
          publish_at?: string | null
          revision?: number
          sort_order?: number
          source_content?: NonNullable<Json>
          status?: string
          title: string
          updated_at?: string
          visible?: boolean
        }
        Update: {
          approval_reference?: string
          body?: string
          content_key?: string
          content_type?: string
          created_at?: string
          id?: string
          publish_at?: string | null
          revision?: number
          sort_order?: number
          source_content?: NonNullable<Json>
          status?: string
          title?: string
          updated_at?: string
          visible?: boolean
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
      cod_settlements: {
        Row: {
          created_at: string
          fee_minor: number
          gross_minor: number
          id: string
          net_minor: number
          order_id: string
          reference: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fee_minor: number
          gross_minor: number
          id?: string
          net_minor: number
          order_id: string
          reference: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          fee_minor?: number
          gross_minor?: number
          id?: string
          net_minor?: number
          order_id?: string
          reference?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cod_settlements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      compliance_documents: {
        Row: {
          bytes: number
          category: string
          created_at: string
          expiry_date: string | null
          id: string
          mime_type: string
          notes: string
          original_name: string
          storage_path: string
          title: string
          updated_at: string
          uploaded_by: string | null
          verification_status: string
          version: number
        }
        ComputedFields: never
        Insert: {
          bytes: number
          category: string
          created_at?: string
          expiry_date?: string | null
          id?: string
          mime_type: string
          notes?: string
          original_name: string
          storage_path: string
          title: string
          updated_at?: string
          uploaded_by?: string | null
          verification_status?: string
          version: number
        }
        Update: {
          bytes?: number
          category?: string
          created_at?: string
          expiry_date?: string | null
          id?: string
          mime_type?: string
          notes?: string
          original_name?: string
          storage_path?: string
          title?: string
          updated_at?: string
          uploaded_by?: string | null
          verification_status?: string
          version?: number
        }
        Relationships: []
      }
      customers: {
        Row: {
          active: boolean
          address: string
          created_at: string
          email: string
          gstin: string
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
          address?: string
          created_at?: string
          email?: string
          gstin?: string
          id?: string
          name: string
          notes?: string
          phone?: string
          revision?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          address?: string
          created_at?: string
          email?: string
          gstin?: string
          id?: string
          name?: string
          notes?: string
          phone?: string
          revision?: number
          updated_at?: string
        }
        Relationships: []
      }
      document_settings: {
        Row: {
          address: string
          created_at: string
          credit_prefix: string
          gstin: string
          id: number
          invoice_prefix: string
          legal_name: string
          profile: NonNullable<Json>
          revision: number
          signatory_designation: string
          signature_name: string
          state_code: string
          trade_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          created_at?: string
          credit_prefix?: string
          gstin?: string
          id?: number
          invoice_prefix?: string
          legal_name?: string
          profile?: NonNullable<Json>
          revision?: number
          signatory_designation?: string
          signature_name?: string
          state_code?: string
          trade_name?: string
          updated_at?: string
        }
        Update: {
          address?: string
          created_at?: string
          credit_prefix?: string
          gstin?: string
          id?: number
          invoice_prefix?: string
          legal_name?: string
          profile?: NonNullable<Json>
          revision?: number
          signatory_designation?: string
          signature_name?: string
          state_code?: string
          trade_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          active: boolean
          amount_minor: number
          category: string
          created_at: string
          expense_date: string
          id: string
          name: string
          notes: string
          reference: string
          revision: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          amount_minor: number
          category: string
          created_at?: string
          expense_date: string
          id?: string
          name: string
          notes?: string
          reference?: string
          revision?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          amount_minor?: number
          category?: string
          created_at?: string
          expense_date?: string
          id?: string
          name?: string
          notes?: string
          reference?: string
          revision?: number
          updated_at?: string
        }
        Relationships: []
      }
      finished_balances: {
        Row: {
          created_at: string
          id: string
          quantity: number
          reserved: number
          revision: number
          updated_at: string
          variation_id: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          quantity?: number
          reserved?: number
          revision?: number
          updated_at?: string
          variation_id: string
          warehouse_id: string
        }
        Update: {
          created_at?: string
          id?: string
          quantity?: number
          reserved?: number
          revision?: number
          updated_at?: string
          variation_id?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "finished_balances_variation_id_fkey"
            columns: ["variation_id"]
            isOneToOne: false
            referencedRelation: "product_variations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finished_balances_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      finished_movements: {
        Row: {
          actor_id: string
          created_at: string
          id: string
          quantity: number
          reason: string
          source_id: string
          updated_at: string
          variation_id: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          id?: string
          quantity: number
          reason: string
          source_id: string
          updated_at?: string
          variation_id: string
          warehouse_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          id?: string
          quantity?: number
          reason?: string
          source_id?: string
          updated_at?: string
          variation_id?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "finished_movements_variation_id_fkey"
            columns: ["variation_id"]
            isOneToOne: false
            referencedRelation: "product_variations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finished_movements_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      finished_stock_counts: {
        Row: {
          counted_quantity: number
          created_at: string
          expected_quantity: number
          expected_reserved: number
          expected_revision: number
          id: string
          reason: string
          revision: number
          status: string
          updated_at: string
          variation_id: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          counted_quantity: number
          created_at?: string
          expected_quantity: number
          expected_reserved: number
          expected_revision: number
          id?: string
          reason: string
          revision?: number
          status?: string
          updated_at?: string
          variation_id: string
          warehouse_id: string
        }
        Update: {
          counted_quantity?: number
          created_at?: string
          expected_quantity?: number
          expected_reserved?: number
          expected_revision?: number
          id?: string
          reason?: string
          revision?: number
          status?: string
          updated_at?: string
          variation_id?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "finished_stock_counts_variation_id_fkey"
            columns: ["variation_id"]
            isOneToOne: false
            referencedRelation: "product_variations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finished_stock_counts_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      formulations: {
        Row: {
          created_at: string
          id: string
          lines: NonNullable<Json>
          name: string
          notes: string
          revision: number
          updated_at: string
          variation_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lines: NonNullable<Json>
          name: string
          notes?: string
          revision?: number
          updated_at?: string
          variation_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lines?: NonNullable<Json>
          name?: string
          notes?: string
          revision?: number
          updated_at?: string
          variation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "formulations_variation_id_fkey"
            columns: ["variation_id"]
            isOneToOne: false
            referencedRelation: "product_variations"
            referencedColumns: ["id"]
          },
        ]
      }
      gst_tax_rules: {
        Row: {
          approval_reference: string
          cess_bps: number
          classification: string
          code: string
          created_at: string
          effective_from: string
          effective_until: string | null
          gst_bps: number
          id: string
          name: string
          pricing_mode: string
          revision: number
          status: string
          treatment: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_reference?: string
          cess_bps: number
          classification: string
          code: string
          created_at?: string
          effective_from: string
          effective_until?: string | null
          gst_bps: number
          id?: string
          name: string
          pricing_mode: string
          revision?: number
          status?: string
          treatment: string
          updated_at?: string
        }
        Update: {
          approval_reference?: string
          cess_bps?: number
          classification?: string
          code?: string
          created_at?: string
          effective_from?: string
          effective_until?: string | null
          gst_bps?: number
          id?: string
          name?: string
          pricing_mode?: string
          revision?: number
          status?: string
          treatment?: string
          updated_at?: string
        }
        Relationships: []
      }
      lot_balances: {
        Row: {
          created_at: string
          id: string
          lot_id: string
          quantity: number
          updated_at: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lot_id: string
          quantity?: number
          updated_at?: string
          warehouse_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lot_id?: string
          quantity?: number
          updated_at?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lot_balances_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: false
            referencedRelation: "material_lots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lot_balances_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      lot_movements: {
        Row: {
          created_at: string
          id: string
          lot_id: string
          movement_id: string
          quantity: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lot_id: string
          movement_id: string
          quantity: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          lot_id?: string
          movement_id?: string
          quantity?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lot_movements_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: false
            referencedRelation: "material_lots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lot_movements_movement_id_fkey"
            columns: ["movement_id"]
            isOneToOne: false
            referencedRelation: "stock_movements"
            referencedColumns: ["id"]
          },
        ]
      }
      material_lots: {
        Row: {
          created_at: string
          expiry_date: string | null
          id: string
          lot_code: string
          material_id: string
          purchase_order_id: string
          quality_notes: string
          quality_status: string
          revision: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expiry_date?: string | null
          id?: string
          lot_code: string
          material_id: string
          purchase_order_id: string
          quality_notes?: string
          quality_status?: string
          revision?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          expiry_date?: string | null
          id?: string
          lot_code?: string
          material_id?: string
          purchase_order_id?: string
          quality_notes?: string
          quality_status?: string
          revision?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_lots_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_lots_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      material_valuations: {
        Row: {
          cost_known: boolean
          created_at: string
          id: string
          material_id: string
          updated_at: string
          value_minor: number
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          cost_known?: boolean
          created_at?: string
          id?: string
          material_id: string
          updated_at?: string
          value_minor?: number
          warehouse_id: string
        }
        Update: {
          cost_known?: boolean
          created_at?: string
          id?: string
          material_id?: string
          updated_at?: string
          value_minor?: number
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_valuations_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "material_valuations_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      materials: {
        Row: {
          active: boolean
          category: string
          compatibility: string
          created_at: string
          id: string
          internal_code: string
          lot_tracking_enabled: boolean
          name: string
          notes: string
          perfume_product_id: string | null
          reorder_level: string
          revision: number
          supplier_reference: string
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          compatibility?: string
          created_at?: string
          id?: string
          internal_code?: string
          lot_tracking_enabled?: boolean
          name: string
          notes?: string
          perfume_product_id?: string | null
          reorder_level?: string
          revision?: number
          supplier_reference?: string
          unit: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category?: string
          compatibility?: string
          created_at?: string
          id?: string
          internal_code?: string
          lot_tracking_enabled?: boolean
          name?: string
          notes?: string
          perfume_product_id?: string | null
          reorder_level?: string
          revision?: number
          supplier_reference?: string
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "materials_perfume_product_id_fkey"
            columns: ["perfume_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      movement_costs: {
        Row: {
          cost_known: boolean
          cost_minor: number
          created_at: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cost_known: boolean
          cost_minor: number
          created_at?: string
          id: string
          updated_at?: string
        }
        Update: {
          cost_known?: boolean
          cost_minor?: number
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "movement_costs_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "stock_movements"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_reads: {
        Row: {
          created_at: string
          id: string
          notification_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notification_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notification_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_reads_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "business_notifications"
            referencedColumns: ["id"]
          },
        ]
      }
      operation_receipts: {
        Row: {
          actor_id: string
          created_at: string
          id: string
          operation_key: string
          payload: NonNullable<Json>
          result: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          id?: string
          operation_key: string
          payload: NonNullable<Json>
          result: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          id?: string
          operation_key?: string
          payload?: NonNullable<Json>
          result?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          awb: string
          channel: string
          courier: string
          created_at: string
          customer_id: string
          id: string
          lines: NonNullable<Json>
          notes: string
          number: number
          paid_minor: number
          payment_method: string
          revision: number
          status: string
          total_minor: number
          tracking_url: string
          updated_at: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          awb?: string
          channel: string
          courier?: string
          created_at?: string
          customer_id: string
          id?: string
          lines: NonNullable<Json>
          notes?: string
          number?: never
          paid_minor?: number
          payment_method: string
          revision?: number
          status?: string
          total_minor: number
          tracking_url?: string
          updated_at?: string
          warehouse_id: string
        }
        Update: {
          awb?: string
          channel?: string
          courier?: string
          created_at?: string
          customer_id?: string
          id?: string
          lines?: NonNullable<Json>
          notes?: string
          number?: never
          paid_minor?: number
          payment_method?: string
          revision?: number
          status?: string
          total_minor?: number
          tracking_url?: string
          updated_at?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_records: {
        Row: {
          actor_id: string
          amount_minor: number
          created_at: string
          id: string
          kind: string
          operation_key: string
          order_id: string
          reference: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          amount_minor: number
          created_at?: string
          id?: string
          kind: string
          operation_key: string
          order_id: string
          reference: string
          updated_at?: string
        }
        Update: {
          actor_id?: string
          amount_minor?: number
          created_at?: string
          id?: string
          kind?: string
          operation_key?: string
          order_id?: string
          reference?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_records_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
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
          revision: number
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
          revision?: number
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
          revision?: number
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
      production_batches: {
        Row: {
          batch_code: string
          created_at: string
          formulation_id: string
          id: string
          notes: string
          quantity: number
          rejected_quantity: number | null
          revision: number
          sellable_quantity: number | null
          snapshot: NonNullable<Json>
          status: string
          updated_at: string
          variation_id: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          batch_code: string
          created_at?: string
          formulation_id: string
          id?: string
          notes?: string
          quantity: number
          rejected_quantity?: number | null
          revision?: number
          sellable_quantity?: number | null
          snapshot: NonNullable<Json>
          status?: string
          updated_at?: string
          variation_id: string
          warehouse_id: string
        }
        Update: {
          batch_code?: string
          created_at?: string
          formulation_id?: string
          id?: string
          notes?: string
          quantity?: number
          rejected_quantity?: number | null
          revision?: number
          sellable_quantity?: number | null
          snapshot?: NonNullable<Json>
          status?: string
          updated_at?: string
          variation_id?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "production_batches_formulation_id_fkey"
            columns: ["formulation_id"]
            isOneToOne: false
            referencedRelation: "formulations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_variation_id_fkey"
            columns: ["variation_id"]
            isOneToOne: false
            referencedRelation: "product_variations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      production_costs: {
        Row: {
          additional_cost_minor: number
          created_at: string
          id: string
          material_cost_minor: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additional_cost_minor: number
          created_at?: string
          id: string
          material_cost_minor: number
          updated_at?: string
        }
        Update: {
          additional_cost_minor?: number
          created_at?: string
          id?: string
          material_cost_minor?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "production_costs_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "production_batches"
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
      public_catalogue: {
        Row: {
          created_at: string
          id: string
          projection: NonNullable<Json>
          slug: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          projection: NonNullable<Json>
          slug: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          projection?: NonNullable<Json>
          slug?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "public_catalogue_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          created_at: string
          id: string
          lines: NonNullable<Json>
          notes: string
          number: number
          revision: number
          status: string
          supplier_id: string
          updated_at: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lines: NonNullable<Json>
          notes?: string
          number?: never
          revision?: number
          status?: string
          supplier_id: string
          updated_at?: string
          warehouse_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lines?: NonNullable<Json>
          notes?: string
          number?: never
          revision?: number
          status?: string
          supplier_id?: string
          updated_at?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_returns: {
        Row: {
          created_at: string
          id: string
          material_id: string
          operation_key: string
          purchase_order_id: string
          quantity: number
          reason: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          material_id: string
          operation_key: string
          purchase_order_id: string
          quantity: number
          reason: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          material_id?: string
          operation_key?: string
          purchase_order_id?: string
          quantity?: number
          reason?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_returns_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      quotation_requests: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          items: NonNullable<Json>
          revision: number
          status: string
          supplier_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          items: NonNullable<Json>
          revision?: number
          status?: string
          supplier_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          items?: NonNullable<Json>
          revision?: number
          status?: string
          supplier_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotation_requests_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      quotation_responses: {
        Row: {
          created_at: string
          id: string
          lines: NonNullable<Json>
          remarks: string
          request_id: string
          review_notes: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lines: NonNullable<Json>
          remarks?: string
          request_id: string
          review_notes?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          lines?: NonNullable<Json>
          remarks?: string
          request_id?: string
          review_notes?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotation_responses_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "quotation_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      quotation_revisions: {
        Row: {
          created_at: string
          id: string
          quotation_id: string
          revision: number
          snapshot: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          quotation_id: string
          revision: number
          snapshot: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          quotation_id?: string
          revision?: number
          snapshot?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotation_revisions_quotation_id_fkey"
            columns: ["quotation_id"]
            isOneToOne: false
            referencedRelation: "supplier_quotations"
            referencedColumns: ["id"]
          },
        ]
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
      sales_credit_notes: {
        Row: {
          amount_minor: number
          created_at: string
          credit_number: string
          id: string
          invoice_id: string
          issue_date: string
          reason: string
          snapshot: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          created_at?: string
          credit_number: string
          id?: string
          invoice_id: string
          issue_date: string
          reason: string
          snapshot: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          amount_minor?: number
          created_at?: string
          credit_number?: string
          id?: string
          invoice_id?: string
          issue_date?: string
          reason?: string
          snapshot?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_credit_notes_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "sales_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_invoices: {
        Row: {
          created_at: string
          credited_minor: number
          financial_year: string
          id: string
          invoice_date: string
          invoice_number: string
          order_id: string
          revision: number
          snapshot: NonNullable<Json>
          total_minor: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credited_minor?: number
          financial_year: string
          id?: string
          invoice_date: string
          invoice_number: string
          order_id: string
          revision?: number
          snapshot: NonNullable<Json>
          total_minor: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          credited_minor?: number
          financial_year?: string
          id?: string
          invoice_date?: string
          invoice_number?: string
          order_id?: string
          revision?: number
          snapshot?: NonNullable<Json>
          total_minor?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_returns: {
        Row: {
          created_at: string
          id: string
          kind: string
          lines: NonNullable<Json>
          order_id: string
          quality_notes: string
          reason: string
          refund_limit_minor: number
          revision: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          lines: NonNullable<Json>
          order_id: string
          quality_notes?: string
          reason: string
          refund_limit_minor: number
          revision?: number
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          lines?: NonNullable<Json>
          order_id?: string
          quality_notes?: string
          reason?: string
          refund_limit_minor?: number
          revision?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_returns_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_balances: {
        Row: {
          created_at: string
          id: string
          material_id: string
          quantity: number
          updated_at: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          material_id: string
          quantity?: number
          updated_at?: string
          warehouse_id: string
        }
        Update: {
          created_at?: string
          id?: string
          material_id?: string
          quantity?: number
          updated_at?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_balances_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_balances_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_counts: {
        Row: {
          counted_quantity: number
          created_at: string
          id: string
          lot_id: string | null
          material_id: string
          reason: string
          revision: number
          snapshot_quantity: number
          snapshot_total: number
          snapshot_updated_at: string | null
          status: string
          updated_at: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          counted_quantity: number
          created_at?: string
          id?: string
          lot_id?: string | null
          material_id: string
          reason: string
          revision?: number
          snapshot_quantity: number
          snapshot_total: number
          snapshot_updated_at?: string | null
          status?: string
          updated_at?: string
          warehouse_id: string
        }
        Update: {
          counted_quantity?: number
          created_at?: string
          id?: string
          lot_id?: string | null
          material_id?: string
          reason?: string
          revision?: number
          snapshot_quantity?: number
          snapshot_total?: number
          snapshot_updated_at?: string | null
          status?: string
          updated_at?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_counts_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: false
            referencedRelation: "material_lots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_counts_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_counts_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          actor_id: string
          created_at: string
          id: string
          material_id: string
          operation_key: string
          quantity: number
          reason: string
          source_id: string | null
          updated_at: string
          warehouse_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          id?: string
          material_id: string
          operation_key: string
          quantity: number
          reason: string
          source_id?: string | null
          updated_at?: string
          warehouse_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          id?: string
          material_id?: string
          operation_key?: string
          quantity?: number
          reason?: string
          source_id?: string | null
          updated_at?: string
          warehouse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_warehouse_id_fkey"
            columns: ["warehouse_id"]
            isOneToOne: false
            referencedRelation: "warehouses"
            referencedColumns: ["id"]
          },
        ]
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
      supplier_invoices: {
        Row: {
          created_at: string
          credit_minor: number
          delivery_minor: number
          discount_minor: number
          due_date: string
          id: string
          invoice_date: string
          invoice_number: string
          paid_minor: number
          purchase_order_id: string
          revision: number
          subtotal_minor: number
          supplier_id: string
          tax_minor: number
          total_minor: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credit_minor?: number
          delivery_minor: number
          discount_minor: number
          due_date: string
          id?: string
          invoice_date: string
          invoice_number: string
          paid_minor?: number
          purchase_order_id: string
          revision?: number
          subtotal_minor: number
          supplier_id: string
          tax_minor: number
          total_minor: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          credit_minor?: number
          delivery_minor?: number
          discount_minor?: number
          due_date?: string
          id?: string
          invoice_date?: string
          invoice_number?: string
          paid_minor?: number
          purchase_order_id?: string
          revision?: number
          subtotal_minor?: number
          supplier_id?: string
          tax_minor?: number
          total_minor?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_invoices_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_payments: {
        Row: {
          amount_minor: number
          created_at: string
          id: string
          invoice_id: string
          kind: string
          operation_key: string
          reference: string
          supplier_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          created_at?: string
          id?: string
          invoice_id: string
          kind: string
          operation_key: string
          reference: string
          supplier_id: string
          updated_at?: string
        }
        Update: {
          amount_minor?: number
          created_at?: string
          id?: string
          invoice_id?: string
          kind?: string
          operation_key?: string
          reference?: string
          supplier_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "supplier_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_payments_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_quotations: {
        Row: {
          active: boolean
          created_at: string
          id: string
          material_id: string
          minimum_quantity: number
          name: string
          notes: string
          revision: number
          supplier_fragrance_name: string
          supplier_id: string
          unit_price_minor: number
          updated_at: string
          valid_until: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          material_id: string
          minimum_quantity: number
          name: string
          notes?: string
          revision?: number
          supplier_fragrance_name?: string
          supplier_id: string
          unit_price_minor: number
          updated_at?: string
          valid_until: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          material_id?: string
          minimum_quantity?: number
          name?: string
          notes?: string
          revision?: number
          supplier_fragrance_name?: string
          supplier_id?: string
          unit_price_minor?: number
          updated_at?: string
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_quotations_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_quotations_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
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
      variation_channel_prices: {
        Row: {
          channel: string
          created_at: string
          id: string
          min_quantity: number
          notes: string
          price_minor: number
          revision: number
          status: string
          updated_at: string
          variation_id: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          id?: string
          min_quantity?: number
          notes?: string
          price_minor: number
          revision?: number
          status?: string
          updated_at?: string
          variation_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          id?: string
          min_quantity?: number
          notes?: string
          price_minor?: number
          revision?: number
          status?: string
          updated_at?: string
          variation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "variation_channel_prices_variation_id_fkey"
            columns: ["variation_id"]
            isOneToOne: false
            referencedRelation: "product_variations"
            referencedColumns: ["id"]
          },
        ]
      }
      warehouses: {
        Row: {
          active: boolean
          address: string
          code: string
          created_at: string
          id: string
          name: string
          notes: string
          revision: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string
          code: string
          created_at?: string
          id?: string
          name: string
          notes?: string
          revision?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          address?: string
          code?: string
          created_at?: string
          id?: string
          name?: string
          notes?: string
          revision?: number
          updated_at?: string
        }
        Relationships: []
      }
      work_record_revisions: {
        Row: {
          actor_id: string
          created_at: string
          id: string
          record_id: string
          revision: number
          snapshot: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          id?: string
          record_id: string
          revision: number
          snapshot: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          id?: string
          record_id?: string
          revision?: number
          snapshot?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_record_revisions_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "work_records"
            referencedColumns: ["id"]
          },
        ]
      }
      work_records: {
        Row: {
          actor_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          kind: string
          name: string
          revision: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          details: NonNullable<Json>
          id?: string
          kind: string
          name: string
          revision?: number
          status?: string
          updated_at?: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          kind?: string
          name?: string
          revision?: number
          status?: string
          updated_at?: string
        }
        Relationships: []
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
      automation_action: { Args: { p: Json }; Returns: string }
      business_profile_read: { Args: Record<PropertyKey, never>; Returns: Json }
      business_profile_save: { Args: { p: Json }; Returns: undefined }
      business_summary: { Args: Record<PropertyKey, never>; Returns: Json }
      catalogue_batch: { Args: { p: Json }; Returns: Json }
      catalogue_bulk_details: { Args: { p: Json }; Returns: Json }
      catalogue_export_audit: { Args: { p_ids: string[] }; Returns: undefined }
      catalogue_lifecycle: { Args: { p: Json }; Returns: string }
      channel_listing_action: { Args: { p: Json }; Returns: string }
      channel_price_action: { Args: { p: Json }; Returns: string }
      cms_action: { Args: { p: Json }; Returns: string }
      compare_supplier_quotes: {
        Args: { p_date: string; p_material: string; p_page?: number }
        Returns: Json
      }
      compliance_record: { Args: { p: Json }; Returns: string }
      connected_report: { Args: { p: Json }; Returns: Json }
      dashboard_activity: {
        Args: { p_from: string; p_to: string }
        Returns: Json
      }
      document_action: { Args: { p: Json }; Returns: string }
      finance_summary: { Args: { p_from: string; p_to: string }; Returns: Json }
      finished_inventory_page: {
        Args: { p_kind: string; p_page: number; p_q: string }
        Returns: Json
      }
      finished_stock_action: { Args: { p: Json }; Returns: string }
      finished_stock_page: {
        Args: { p_page?: number; p_q?: string }
        Returns: Json
      }
      get_my_staff: { Args: Record<PropertyKey, never>; Returns: Json }
      gst_preparation_report: { Args: { p: Json }; Returns: Json }
      gst_report_export: { Args: { p: Json }; Returns: Json }
      gst_rule_save: { Args: { p: Json }; Returns: string }
      gst_state_valid: { Args: { v: string }; Returns: boolean }
      gstin_valid: { Args: { v: string }; Returns: boolean }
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
      hub_finished_input_guard: { Args: { p: Json }; Returns: boolean }
      inventory_trace_action: { Args: { p: Json }; Returns: string }
      is_active_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      low_stock_page: { Args: { p_page: number; p_q: string }; Returns: Json }
      manufacturing_cost_page: {
        Args: { p_page: number; p_q: string }
        Returns: Json
      }
      manufacturing_estimate: { Args: { p: Json }; Returns: Json }
      manufacturing_material_page: {
        Args: { p_kind: string; p_page: number; p_q: string }
        Returns: Json
      }
      mark_notification_read: { Args: { p_id: string }; Returns: undefined }
      order_action: { Args: { p: Json }; Returns: string }
      production_action: { Args: { p: Json }; Returns: string }
      provision_initial_owner: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      publish_catalogue: { Args: { p: Json }; Returns: string }
      purchase_action: { Args: { p: Json }; Returns: string }
      purchase_reconcile: { Args: { p: Json }; Returns: string }
      quotation_request_action: { Args: { p: Json }; Returns: string }
      read_public_catalogue: {
        Args: { p_page?: number; p_slug?: string }
        Returns: Json
      }
      read_public_content: {
        Args: { p_key: string; p_page: number }
        Returns: Json
      }
      record_report_export: { Args: { p: Json }; Returns: undefined }
      reference_choices: {
        Args: { p_kind: string; p_q?: string }
        Returns: Json
      }
      register_staff_invitation: {
        Args: { p_role: string; p_user_id: string }
        Returns: undefined
      }
      sales_aftercare: { Args: { p: Json }; Returns: string }
      save_catalogue_details: { Args: { p: Json }; Returns: string }
      save_cms_draft: { Args: { p: Json }; Returns: string }
      save_formulation: { Args: { p: Json }; Returns: string }
      save_material: { Args: { p: Json }; Returns: string }
      save_product_draft: { Args: { p: Json }; Returns: string }
      save_register: { Args: { k: string; p: Json }; Returns: string }
      save_supplier: { Args: { p: Json }; Returns: string }
      save_work_record: { Args: { p: Json }; Returns: string }
      stage_catalogue: {
        Args: { p_commit: string; p_rows: Json }
        Returns: number
      }
      stage_storefront_manifest: {
        Args: { p_commit: string; p_manifest: Json }
        Returns: string
      }
      stock_action: { Args: { p: Json }; Returns: Json }
      supplier_quote_access: {
        Args: { p_hash: string; p_response?: Json }
        Returns: Json
      }
      update_business_settings: { Args: { p: Json }; Returns: undefined }
      variation_action: { Args: { p: Json }; Returns: string }
      work_permission: { Args: { k: string }; Returns: string }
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
