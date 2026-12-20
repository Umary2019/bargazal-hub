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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      academy_applications: {
        Row: {
          applicant_id: string | null
          course_id: string
          created_at: string
          email: string
          full_name: string
          id: string
          payment_reference: string | null
          payment_status: Database["public"]["Enums"]["academy_payment_status"]
          phone: string
          status: Database["public"]["Enums"]["academy_application_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applicant_id?: string | null
          course_id: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          payment_reference?: string | null
          payment_status?: Database["public"]["Enums"]["academy_payment_status"]
          phone: string
          status?: Database["public"]["Enums"]["academy_application_status"]
          updated_at?: string
        }
        Update: {
          applicant_id?: string | null
          course_id?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          payment_reference?: string | null
          payment_status?: Database["public"]["Enums"]["academy_payment_status"]
          phone?: string
          status?: Database["public"]["Enums"]["academy_application_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_applications_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_assessment_submissions: {
        Row: {
          assessment_id: string
          id: string
          score: number | null
          student_id: string
          submission: string | null
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          id?: string
          score?: number | null
          student_id: string
          submission?: string | null
          submitted_at?: string
        }
        Update: {
          assessment_id?: string
          id?: string
          score?: number | null
          student_id?: string
          submission?: string | null
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_assessment_submissions_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "academy_assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_assessments: {
        Row: {
          course_id: string
          created_at: string
          due_at: string | null
          id: string
          instructions: string | null
          lesson_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          due_at?: string | null
          id?: string
          instructions?: string | null
          lesson_id?: string | null
          title: string
        }
        Update: {
          course_id?: string
          created_at?: string
          due_at?: string | null
          id?: string
          instructions?: string | null
          lesson_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_assessments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_assessments_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_attendance: {
        Row: {
          attended: boolean
          id: string
          lesson_id: string
          recorded_at: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          attended?: boolean
          id?: string
          lesson_id: string
          recorded_at?: string
          student_id: string
        }
        Update: {
          attended?: boolean
          id?: string
          lesson_id?: string
          recorded_at?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_attendance_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "academy_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_courses: {
        Row: {
          created_at: string
          description: string
          duration_weeks: number
          fee_minor: number
          id: string
          is_published: boolean
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          duration_weeks: number
          fee_minor?: number
          id?: string
          is_published?: boolean
          slug: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          duration_weeks?: number
          fee_minor?: number
          id?: string
          is_published?: boolean
          slug?: string
          title?: string
        }
        Relationships: []
      }
      academy_enrolments: {
        Row: {
          course_id: string
          created_at: string
          id: string
          progress_percent: number
          status: Database["public"]["Enums"]["academy_enrolment_status"]
          student_id: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          progress_percent?: number
          status?: Database["public"]["Enums"]["academy_enrolment_status"]
          student_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          progress_percent?: number
          status?: Database["public"]["Enums"]["academy_enrolment_status"]
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_enrolments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_lessons: {
        Row: {
          content: string | null
          course_id: string
          created_at: string
          id: string
          is_published: boolean
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          course_id: string
          created_at?: string
          id?: string
          is_published?: boolean
          sort_order?: number
          title: string
        }
        Update: {
          content?: string | null
          course_id?: string
          created_at?: string
          id?: string
          is_published?: boolean
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["academy_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["academy_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["academy_role"]
          updated_at?: string
        }
        Relationships: []
      }
      activity_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          detail: string | null
          entity_id: string | null
          entity_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          detail?: string | null
          entity_id?: string | null
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          detail?: string | null
          entity_id?: string | null
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      business_settings: {
        Row: {
          address: string | null
          bank_account_name: string | null
          bank_account_number: string | null
          bank_name: string | null
          business_name: string
          created_at: string
          currency: string
          email: string | null
          id: string
          invoice_prefix: string
          logo_url: string | null
          payment_instructions: string | null
          phone: string | null
          signature_url: string | null
          tax_rate: number
          updated_at: string
          website: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          business_name?: string
          created_at?: string
          currency?: string
          email?: string | null
          id?: string
          invoice_prefix?: string
          logo_url?: string | null
          payment_instructions?: string | null
          phone?: string | null
          signature_url?: string | null
          tax_rate?: number
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          business_name?: string
          created_at?: string
          currency?: string
          email?: string | null
          id?: string
          invoice_prefix?: string
          logo_url?: string | null
          payment_instructions?: string | null
          phone?: string | null
          signature_url?: string | null
          tax_rate?: number
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      clients: {
        Row: {
          address: string | null
          approval_status: string
          auth_user_id: string | null
          city: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          institution: string | null
          notes: string | null
          phone: string | null
          state: string | null
          updated_at: string
          user_id: string | null
          whatsapp: string | null
          whatsapp_e164: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          approval_status?: string
          auth_user_id?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          institution?: string | null
          notes?: string | null
          phone?: string | null
          state?: string | null
          updated_at?: string
          user_id?: string | null
          whatsapp?: string | null
          whatsapp_e164?: string | null
        }
        Update: {
          address?: string | null
          approval_status?: string
          auth_user_id?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          institution?: string | null
          notes?: string | null
          phone?: string | null
          state?: string | null
          updated_at?: string
          user_id?: string | null
          whatsapp?: string | null
          whatsapp_e164?: string | null
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string
          expense_date: string
          expense_number: string
          id: string
          notes: string | null
          payment_method: Database["public"]["Enums"]["payment_method"]
          updated_at: string
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          description: string
          expense_date?: string
          expense_number: string
          id?: string
          notes?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"]
          updated_at?: string
          vendor?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string
          expense_date?: string
          expense_number?: string
          id?: string
          notes?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"]
          updated_at?: string
          vendor?: string | null
        }
        Relationships: []
      }
      invoice_items: {
        Row: {
          created_at: string
          description: string
          id: string
          invoice_id: string
          quantity: number
          service_id: string | null
          total: number | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          invoice_id: string
          quantity?: number
          service_id?: string | null
          total?: never
          unit_price?: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          invoice_id?: string
          quantity?: number
          service_id?: string | null
          total?: never
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_public_tokens: {
        Row: {
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          invoice_id: string
          revoked_at: string | null
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          invoice_id: string
          revoked_at?: string | null
          token?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          invoice_id?: string
          revoked_at?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_public_tokens_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount_paid: number
          balance: number | null
          client_id: string
          created_at: string
          discount: number
          due_date: string | null
          id: string
          invoice_number: string
          issue_date: string
          notes: string | null
          project_id: string | null
          status: Database["public"]["Enums"]["invoice_status"]
          subtotal: number
          tax: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          balance?: never
          client_id: string
          created_at?: string
          discount?: number
          due_date?: string | null
          id?: string
          invoice_number: string
          issue_date?: string
          notes?: string | null
          project_id?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          subtotal?: number
          tax?: number
          total?: number
          updated_at?: string
        }
        Update: {
          amount_paid?: number
          balance?: never
          client_id?: string
          created_at?: string
          discount?: number
          due_date?: string | null
          id?: string
          invoice_number?: string
          issue_date?: string
          notes?: string | null
          project_id?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          subtotal?: number
          tax?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_deliveries: {
        Row: {
          channel: string
          created_at: string
          created_by: string | null
          error_message: string | null
          id: string
          invoice_id: string | null
          provider_message_id: string | null
          recipient: string
          status: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          id?: string
          invoice_id?: string | null
          provider_message_id?: string | null
          recipient: string
          status: string
        }
        Update: {
          channel?: string
          created_at?: string
          created_by?: string | null
          error_message?: string | null
          id?: string
          invoice_id?: string | null
          provider_message_id?: string | null
          recipient?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_deliveries_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message: string
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          client_id: string
          created_at: string
          id: string
          invoice_id: string | null
          notes: string | null
          payment_date: string
          payment_method: Database["public"]["Enums"]["payment_method"]
          payment_number: string
          project_id: string | null
          reference: string | null
          void_reason: string | null
          voided_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          client_id: string
          created_at?: string
          id?: string
          invoice_id?: string | null
          notes?: string | null
          payment_date?: string
          payment_method?: Database["public"]["Enums"]["payment_method"]
          payment_number: string
          project_id?: string | null
          reference?: string | null
          void_reason?: string | null
          voided_at?: string | null
        }
        Update: {
          amount?: number
          client_id?: string
          created_at?: string
          id?: string
          invoice_id?: string | null
          notes?: string | null
          payment_date?: string
          payment_method?: Database["public"]["Enums"]["payment_method"]
          payment_number?: string
          project_id?: string | null
          reference?: string | null
          void_reason?: string | null
          voided_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      paystack_transactions: {
        Row: {
          amount: number
          authorization_url: string | null
          channel: string | null
          client_id: string | null
          created_at: string
          email: string
          id: string
          invoice_id: string
          paid_at: string | null
          payment_id: string | null
          raw: Json | null
          reference: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          authorization_url?: string | null
          channel?: string | null
          client_id?: string | null
          created_at?: string
          email: string
          id?: string
          invoice_id: string
          paid_at?: string | null
          payment_id?: string | null
          raw?: Json | null
          reference: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          authorization_url?: string | null
          channel?: string | null
          client_id?: string | null
          created_at?: string
          email?: string
          id?: string
          invoice_id?: string
          paid_at?: string | null
          payment_id?: string | null
          raw?: Json | null
          reference?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "paystack_transactions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paystack_transactions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paystack_transactions_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          approval_status: string
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          is_active: boolean
          job_title: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          is_active?: boolean
          job_title?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          approval_status?: string
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean
          job_title?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      project_files: {
        Row: {
          content_type: string | null
          created_at: string
          id: string
          milestone_id: string | null
          name: string
          project_id: string
          size_bytes: number | null
          storage_path: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          content_type?: string | null
          created_at?: string
          id?: string
          milestone_id?: string | null
          name: string
          project_id: string
          size_bytes?: number | null
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          content_type?: string | null
          created_at?: string
          id?: string
          milestone_id?: string | null
          name?: string
          project_id?: string
          size_bytes?: number | null
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_files_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "project_milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_files_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          project_id: string
          sender_id: string
          sender_name: string
          sender_role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          project_id: string
          sender_id: string
          sender_name: string
          sender_role: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          project_id?: string
          sender_id?: string
          sender_name?: string
          sender_role?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_messages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_milestones: {
        Row: {
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          project_id: string
          sort_order: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          project_id: string
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          project_id?: string
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_milestones_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_revisions: {
        Row: {
          admin_notes: string | null
          client_id: string
          created_at: string
          id: string
          project_id: string
          reason: string
          requested_by: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          client_id: string
          created_at?: string
          id?: string
          project_id: string
          reason: string
          requested_by: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          client_id?: string
          created_at?: string
          id?: string
          project_id?: string
          reason?: string
          requested_by?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_revisions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_revisions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_services: {
        Row: {
          created_at: string
          id: string
          price: number
          project_id: string
          quantity: number
          service_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          price?: number
          project_id: string
          quantity?: number
          service_id: string
        }
        Update: {
          created_at?: string
          id?: string
          price?: number
          project_id?: string
          quantity?: number
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_services_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      project_tasks: {
        Row: {
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          milestone_id: string | null
          project_id: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          milestone_id?: string | null
          project_id: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          milestone_id?: string | null
          project_id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_tasks_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "project_milestones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          amount_paid: number
          assigned_staff_id: string | null
          balance: number | null
          budget: number
          client_id: string
          created_at: string
          deadline: string | null
          demo_url: string | null
          department: string | null
          description: string | null
          github_url: string | null
          id: string
          institution: string | null
          is_final_year: boolean
          notes: string | null
          priority: Database["public"]["Enums"]["project_priority"]
          programme: string | null
          progress: number
          project_number: string
          requirements: string | null
          service_id: string | null
          start_date: string | null
          status: Database["public"]["Enums"]["project_status"]
          supervisor: string | null
          tech_stack: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          assigned_staff_id?: string | null
          balance?: never
          budget?: number
          client_id: string
          created_at?: string
          deadline?: string | null
          demo_url?: string | null
          department?: string | null
          description?: string | null
          github_url?: string | null
          id?: string
          institution?: string | null
          is_final_year?: boolean
          notes?: string | null
          priority?: Database["public"]["Enums"]["project_priority"]
          programme?: string | null
          progress?: number
          project_number: string
          requirements?: string | null
          service_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          supervisor?: string | null
          tech_stack?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          amount_paid?: number
          assigned_staff_id?: string | null
          balance?: never
          budget?: number
          client_id?: string
          created_at?: string
          deadline?: string | null
          demo_url?: string | null
          department?: string | null
          description?: string | null
          github_url?: string | null
          id?: string
          institution?: string | null
          is_final_year?: boolean
          notes?: string | null
          priority?: Database["public"]["Enums"]["project_priority"]
          programme?: string | null
          progress?: number
          project_number?: string
          requirements?: string | null
          service_id?: string | null
          start_date?: string | null
          status?: Database["public"]["Enums"]["project_status"]
          supervisor?: string | null
          tech_stack?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_items: {
        Row: {
          created_at: string
          description: string
          id: string
          quantity: number
          quote_id: string
          service_id: string | null
          total: number | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          quantity?: number
          quote_id: string
          service_id?: string | null
          total?: never
          unit_price?: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          quantity?: number
          quote_id?: string
          service_id?: string | null
          total?: never
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_items_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_status_history: {
        Row: {
          changed_by: string | null
          created_at: string
          from_status: Database["public"]["Enums"]["quote_status"] | null
          id: string
          quote_id: string
          to_status: Database["public"]["Enums"]["quote_status"]
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          from_status?: Database["public"]["Enums"]["quote_status"] | null
          id?: string
          quote_id: string
          to_status: Database["public"]["Enums"]["quote_status"]
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          from_status?: Database["public"]["Enums"]["quote_status"] | null
          id?: string
          quote_id?: string
          to_status?: Database["public"]["Enums"]["quote_status"]
        }
        Relationships: [
          {
            foreignKeyName: "quote_status_history_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          client_id: string
          created_at: string
          discount: number
          expiry_date: string | null
          id: string
          issue_date: string
          notes: string | null
          project_id: string | null
          quote_number: string
          status: Database["public"]["Enums"]["quote_status"]
          subtotal: number
          tax: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          discount?: number
          expiry_date?: string | null
          id?: string
          issue_date?: string
          notes?: string | null
          project_id?: string | null
          quote_number: string
          status?: Database["public"]["Enums"]["quote_status"]
          subtotal?: number
          tax?: number
          total?: number
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          discount?: number
          expiry_date?: string | null
          id?: string
          issue_date?: string
          notes?: string | null
          project_id?: string | null
          quote_number?: string
          status?: Database["public"]["Enums"]["quote_status"]
          subtotal?: number
          tax?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      service_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      service_requests: {
        Row: {
          admin_note: string | null
          budget: number
          client_id: string
          created_at: string
          details: string | null
          id: string
          institution: string | null
          preferred_deadline: string | null
          project_id: string | null
          service_id: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          budget?: number
          client_id: string
          created_at?: string
          details?: string | null
          id?: string
          institution?: string | null
          preferred_deadline?: string | null
          project_id?: string | null
          service_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          budget?: number
          client_id?: string
          created_at?: string
          details?: string | null
          id?: string
          institution?: string | null
          preferred_deadline?: string | null
          project_id?: string | null
          service_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          category_id: string
          created_at: string
          description: string | null
          duration: string | null
          id: string
          is_chapter: boolean
          name: string
          price: number
          pricing_type: Database["public"]["Enums"]["pricing_type"]
          sort_order: number
          status: Database["public"]["Enums"]["service_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_chapter?: boolean
          name: string
          price?: number
          pricing_type?: Database["public"]["Enums"]["pricing_type"]
          sort_order?: number
          status?: Database["public"]["Enums"]["service_status"]
          updated_at?: string
        }
        Update: {
          category_id?: string
          created_at?: string
          description?: string | null
          duration?: string | null
          id?: string
          is_chapter?: boolean
          name?: string
          price?: number
          pricing_type?: Database["public"]["Enums"]["pricing_type"]
          sort_order?: number
          status?: Database["public"]["Enums"]["service_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      whatsapp_conversations: {
        Row: {
          assigned_staff_id: string | null
          client_id: string
          created_at: string
          id: string
          last_message_at: string | null
          phone_number: string
          status: string
          unread_count: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_staff_id?: string | null
          client_id: string
          created_at?: string
          id?: string
          last_message_at?: string | null
          phone_number: string
          status?: string
          unread_count?: number
          updated_at?: string
        }
        Update: {
          assigned_staff_id?: string | null
          client_id?: string
          created_at?: string
          id?: string
          last_message_at?: string | null
          phone_number?: string
          status?: string
          unread_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_conversations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_messages: {
        Row: {
          body: string | null
          client_id: string
          conversation_id: string
          created_at: string
          delivered_at: string | null
          direction: string
          error_message: string | null
          id: string
          message_type: string
          provider_message_id: string | null
          read_at: string | null
          sent_at: string | null
          sent_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          client_id: string
          conversation_id: string
          created_at?: string
          delivered_at?: string | null
          direction: string
          error_message?: string | null
          id?: string
          message_type?: string
          provider_message_id?: string | null
          read_at?: string | null
          sent_at?: string | null
          sent_by?: string | null
          status?: string
        }
        Update: {
          body?: string | null
          client_id?: string
          conversation_id?: string
          created_at?: string
          delivered_at?: string | null
          direction?: string
          error_message?: string | null
          id?: string
          message_type?: string
          provider_message_id?: string | null
          read_at?: string | null
          sent_at?: string | null
          sent_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_messages_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_opt_ins: {
        Row: {
          channel: string
          client_id: string
          consented_at: string | null
          created_at: string
          id: string
          revoked_at: string | null
          source: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          client_id: string
          consented_at?: string | null
          created_at?: string
          id?: string
          revoked_at?: string | null
          source?: string | null
          updated_at?: string
        }
        Update: {
          channel?: string
          client_id?: string
          consented_at?: string | null
          created_at?: string
          id?: string
          revoked_at?: string | null
          source?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_opt_ins_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      academy_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["academy_role"]
      }
      accept_project_delivery: {
        Args: { _feedback?: string; _project_id: string }
        Returns: undefined
      }
      approve_client: {
        Args: { _approved: boolean; _client_id: string }
        Returns: undefined
      }
      approve_staff: {
        Args: { _approved: boolean; _user_id: string }
        Returns: undefined
      }
      bargazal_health_check: { Args: Record<PropertyKey, never>; Returns: Json }
      cancel_service_request: {
        Args: { _request_id: string }
        Returns: undefined
      }
      convert_quote_to_invoice: { Args: { _quote_id: string }; Returns: string }
      create_invoice_public_token: {
        Args: { _invoice_id: string }
        Returns: string
      }
      current_client_id: { Args: Record<PropertyKey, never>; Returns: string }
      finalize_client_registration: {
        Args: {
          _address: string
          _city: string
          _full_name: string
          _phone: string
          _state: string
        }
        Returns: string
      }
      finalize_staff_registration: {
        Args: { _full_name: string; _job_title: string; _phone: string }
        Returns: string
      }
      get_my_client: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string | null
          approval_status: string
          auth_user_id: string | null
          city: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          institution: string | null
          notes: string | null
          phone: string | null
          state: string | null
          updated_at: string
          user_id: string | null
          whatsapp: string | null
          whatsapp_e164: string | null
        }
        SetofOptions: {
          from: "*"
          to: "clients"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_public_invoice: { Args: { _token: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      init_paystack_transaction: {
        Args: {
          _amount: number
          _authorization_url?: string
          _email: string
          _invoice_id: string
          _reference: string
        }
        Returns: Json
      }
      is_admin: { Args: { _user_id?: string }; Returns: boolean }
      is_approved_client: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_staff_or_admin: { Args: { _user_id?: string }; Returns: boolean }
      mark_paystack_failed: {
        Args: { _raw: Json; _reference: string; _status: string }
        Returns: undefined
      }
      post_project_message: {
        Args: { _message: string; _project_id: string }
        Returns: string
      }
      promote_client_to_staff: {
        Args: { _client_id: string; _job_title?: string }
        Returns: string
      }
      record_paystack_success: {
        Args: {
          _amount: number
          _channel: string
          _paid_at: string
          _raw: Json
          _reference: string
        }
        Returns: Json
      }
      request_project_revision: {
        Args: { _project_id: string; _reason: string }
        Returns: string
      }
      resolve_project_revision: {
        Args: { _notes?: string; _revision_id: string; _status: string }
        Returns: undefined
      }
      respond_to_quote: {
        Args: { _accept: boolean; _quote_id: string }
        Returns: undefined
      }
      save_invoice: {
        Args: {
          _client_id: string
          _discount: number
          _due_date: string
          _id: string
          _issue_date: string
          _items: Json
          _notes: string
          _project_id: string
          _status: Database["public"]["Enums"]["invoice_status"]
          _tax: number
        }
        Returns: {
          amount_paid: number
          balance: number | null
          client_id: string
          created_at: string
          discount: number
          due_date: string | null
          id: string
          invoice_number: string
          issue_date: string
          notes: string | null
          project_id: string | null
          status: Database["public"]["Enums"]["invoice_status"]
          subtotal: number
          tax: number
          total: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "invoices"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_staff_active: {
        Args: { _active: boolean; _user_id: string }
        Returns: undefined
      }
      settle_paystack_payment: {
        Args: {
          _amount: number
          _channel: string
          _paid_at: string
          _raw: Json
          _reference: string
        }
        Returns: Json
      }
    }
    Enums: {
      academy_application_status:
        | "draft"
        | "submitted"
        | "under_review"
        | "accepted"
        | "rejected"
      academy_enrolment_status: "pending" | "active" | "completed" | "withdrawn"
      academy_payment_status:
        | "not_started"
        | "pending"
        | "paid"
        | "failed"
        | "refunded"
      academy_role: "student" | "instructor" | "admin"
      app_role: "admin" | "staff" | "client"
      invoice_status:
        | "Draft"
        | "Sent"
        | "Partially Paid"
        | "Paid"
        | "Overdue"
        | "Cancelled"
      payment_method:
        | "Cash"
        | "Bank Transfer"
        | "POS"
        | "Online Payment"
        | "Other"
      pricing_type: "Fixed" | "Starting From" | "Hourly" | "Custom"
      project_priority: "Low" | "Medium" | "High" | "Urgent"
      project_status:
        | "Pending"
        | "Planning"
        | "Requirements"
        | "Design"
        | "Development"
        | "Testing"
        | "Client Review"
        | "Completed"
        | "Cancelled"
      quote_status:
        | "Draft"
        | "Sent"
        | "Accepted"
        | "Rejected"
        | "Expired"
        | "Converted"
      service_status: "Active" | "Inactive"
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
      academy_application_status: [
        "draft",
        "submitted",
        "under_review",
        "accepted",
        "rejected",
      ],
      academy_enrolment_status: ["pending", "active", "completed", "withdrawn"],
      academy_payment_status: [
        "not_started",
        "pending",
        "paid",
        "failed",
        "refunded",
      ],
      academy_role: ["student", "instructor", "admin"],
      app_role: ["admin", "staff", "client"],
      invoice_status: [
        "Draft",
        "Sent",
        "Partially Paid",
        "Paid",
        "Overdue",
        "Cancelled",
      ],
      payment_method: [
        "Cash",
        "Bank Transfer",
        "POS",
        "Online Payment",
        "Other",
      ],
      pricing_type: ["Fixed", "Starting From", "Hourly", "Custom"],
      project_priority: ["Low", "Medium", "High", "Urgent"],
      project_status: [
        "Pending",
        "Planning",
        "Requirements",
        "Design",
        "Development",
        "Testing",
        "Client Review",
        "Completed",
        "Cancelled",
      ],
      quote_status: [
        "Draft",
        "Sent",
        "Accepted",
        "Rejected",
        "Expired",
        "Converted",
      ],
      service_status: ["Active", "Inactive"],
    },
  },
} as const
