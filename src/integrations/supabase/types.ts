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
      access_grants: {
        Row: {
          purchased_access: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          purchased_access?: boolean
          user_id: string
        }
        Update: {
          purchased_access?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "access_grants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      anti_decisoes: {
        Row: {
          decisao: string
          item_key: number
          preco: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          decisao?: string
          item_key: number
          preco?: number | null
          user_id: string
        }
        Update: {
          decisao?: string
          item_key?: number
          preco?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "anti_decisoes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audio_ouvidos: {
        Row: {
          audio_id: string
          criado_em: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audio_id: string
          criado_em?: string
          user_id: string
        }
        Update: {
          audio_id?: string
          criado_em?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audio_ouvidos_audio_id_fkey"
            columns: ["audio_id"]
            isOneToOne: false
            referencedRelation: "audios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audio_ouvidos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audios: {
        Row: {
          audio_url: string | null
          duracao: string
          id: string
          ordem: number
          ouvir_quando: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          duracao?: string
          id?: string
          ordem?: number
          ouvir_quando?: string
          titulo: string
        }
        Update: {
          audio_url?: string | null
          duracao?: string
          id?: string
          ordem?: number
          ouvir_quando?: string
          titulo?: string
        }
        Relationships: []
      }
      clothing_inventory: {
        Row: {
          piece_key: string
          quantity: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          piece_key: string
          quantity?: number
          user_id: string
        }
        Update: {
          piece_key?: string
          quantity?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clothing_inventory_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      complementos: {
        Row: {
          codigo: string
          descricao: string
          id: string
          link_compra: string
          ordem: number
          pdf_path: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          codigo: string
          descricao?: string
          id?: string
          link_compra?: string
          ordem?: number
          pdf_path?: string | null
          titulo: string
        }
        Update: {
          codigo?: string
          descricao?: string
          id?: string
          link_compra?: string
          ordem?: number
          pdf_path?: string | null
          titulo?: string
        }
        Relationships: []
      }
      compradores: {
        Row: {
          acesso_expira_em: string | null
          acesso_iniciado_em: string | null
          criado_em: string
          email: string
          id: string
          nome: string
          produtos: string[]
          status: string
        }
        ComputedFields: never
        Insert: {
          acesso_expira_em?: string | null
          acesso_iniciado_em?: string | null
          criado_em?: string
          email: string
          id?: string
          nome?: string
          produtos?: string[]
          status?: string
        }
        Update: {
          acesso_expira_em?: string | null
          acesso_iniciado_em?: string | null
          criado_em?: string
          email?: string
          id?: string
          nome?: string
          produtos?: string[]
          status?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          birth_month: number
          birth_year: number
          budget: number
          climate: NonNullable<Json>
          consent_at: string | null
          created_at: string
          due_date: string | null
          id: string
          laundry_factor: number
        }
        ComputedFields: never
        Insert: {
          birth_month?: number
          birth_year?: number
          budget?: number
          climate?: NonNullable<Json>
          consent_at?: string | null
          created_at?: string
          due_date?: string | null
          id: string
          laundry_factor?: number
        }
        Update: {
          birth_month?: number
          birth_year?: number
          budget?: number
          climate?: NonNullable<Json>
          consent_at?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          laundry_factor?: number
        }
        Relationships: []
      }
      shopping_items: {
        Row: {
          deleted: boolean
          item: NonNullable<Json>
          item_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          deleted?: boolean
          item: NonNullable<Json>
          item_key: string
          user_id: string
        }
        Update: {
          deleted?: boolean
          item?: NonNullable<Json>
          item_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_templates: {
        Row: {
          id: string
          item: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id: string
          item: NonNullable<Json>
        }
        Update: {
          id?: string
          item?: NonNullable<Json>
        }
        Relationships: []
      }
      transacoes_webhook: {
        Row: {
          email: string
          evento: string
          recebido_em: string
          transacao_id: string
        }
        ComputedFields: never
        Insert: {
          email: string
          evento: string
          recebido_em?: string
          transacao_id: string
        }
        Update: {
          email?: string
          evento?: string
          recebido_em?: string
          transacao_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
