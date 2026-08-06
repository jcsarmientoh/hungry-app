export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admin_log: {
        Row: {
          admin_id: string
          created_at: string
          id: string
          texto: string
        }
        Insert: {
          admin_id: string
          created_at?: string
          id?: string
          texto: string
        }
        Update: {
          admin_id?: string
          created_at?: string
          id?: string
          texto?: string
        }
        Relationships: []
      }
      app_config: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      comensales: {
        Row: {
          created_at: string
          email: string | null
          es_admin: boolean
          id: string
          idioma: string
          nombre: string | null
          premium: boolean
          premium_desde: string | null
          racha_comodin_usado_mes: string | null
          racha_semanas: number
          telefono: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          es_admin?: boolean
          id: string
          idioma?: string
          nombre?: string | null
          premium?: boolean
          premium_desde?: string | null
          racha_comodin_usado_mes?: string | null
          racha_semanas?: number
          telefono?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          es_admin?: boolean
          id?: string
          idioma?: string
          nombre?: string | null
          premium?: boolean
          premium_desde?: string | null
          racha_comodin_usado_mes?: string | null
          racha_semanas?: number
          telefono?: string | null
        }
        Relationships: []
      }
      establecimiento_fotos: {
        Row: {
          created_at: string
          es_portada: boolean
          establecimiento_id: string
          estado: string
          id: string
          nivel: number
          url: string
        }
        Insert: {
          created_at?: string
          es_portada?: boolean
          establecimiento_id: string
          estado?: string
          id?: string
          nivel?: number
          url: string
        }
        Update: {
          created_at?: string
          es_portada?: boolean
          establecimiento_id?: string
          estado?: string
          id?: string
          nivel?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "establecimiento_fotos_establecimiento_id_fkey"
            columns: ["establecimiento_id"]
            isOneToOne: false
            referencedRelation: "establecimientos"
            referencedColumns: ["id"]
          },
        ]
      }
      establecimientos: {
        Row: {
          abierto_ahora: boolean
          activo: boolean
          badge_fundador: boolean
          capacidad: number | null
          created_at: string
          descripcion: string | null
          destacado: boolean
          direccion: string | null
          domicilio: boolean
          emoji: string | null
          en_sitio: boolean
          horarios: Json
          id: string
          idiomas: string[]
          lat: number | null
          lng: number | null
          nombre: string
          owner_id: string | null
          para_llevar: boolean
          parqueadero: boolean
          plan_id: Database["public"]["Enums"]["plan_anfitrion"]
          puerta_cerrada: boolean
          subdominio: string | null
          telefono: string | null
          tipo: Database["public"]["Enums"]["tipo_establecimiento"]
          tipos_cocina: string[]
          trial_inicio: string | null
          updated_at: string
          valet_parking: boolean
          wifi: boolean
          zona_id: string | null
        }
        Insert: {
          abierto_ahora?: boolean
          activo?: boolean
          badge_fundador?: boolean
          capacidad?: number | null
          created_at?: string
          descripcion?: string | null
          destacado?: boolean
          direccion?: string | null
          domicilio?: boolean
          emoji?: string | null
          en_sitio?: boolean
          horarios?: Json
          id?: string
          idiomas?: string[]
          lat?: number | null
          lng?: number | null
          nombre: string
          owner_id?: string | null
          para_llevar?: boolean
          parqueadero?: boolean
          plan_id?: Database["public"]["Enums"]["plan_anfitrion"]
          puerta_cerrada?: boolean
          subdominio?: string | null
          telefono?: string | null
          tipo: Database["public"]["Enums"]["tipo_establecimiento"]
          tipos_cocina?: string[]
          trial_inicio?: string | null
          updated_at?: string
          valet_parking?: boolean
          wifi?: boolean
          zona_id?: string | null
        }
        Update: {
          abierto_ahora?: boolean
          activo?: boolean
          badge_fundador?: boolean
          capacidad?: number | null
          created_at?: string
          descripcion?: string | null
          destacado?: boolean
          direccion?: string | null
          domicilio?: boolean
          emoji?: string | null
          en_sitio?: boolean
          horarios?: Json
          id?: string
          idiomas?: string[]
          lat?: number | null
          lng?: number | null
          nombre?: string
          owner_id?: string | null
          para_llevar?: boolean
          parqueadero?: boolean
          plan_id?: Database["public"]["Enums"]["plan_anfitrion"]
          puerta_cerrada?: boolean
          subdominio?: string | null
          telefono?: string | null
          tipo?: Database["public"]["Enums"]["tipo_establecimiento"]
          tipos_cocina?: string[]
          trial_inicio?: string | null
          updated_at?: string
          valet_parking?: boolean
          wifi?: boolean
          zona_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "establecimientos_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "planes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "establecimientos_zona_id_fkey"
            columns: ["zona_id"]
            isOneToOne: false
            referencedRelation: "zonas"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluaciones: {
        Row: {
          comensal_id: string
          comentario: string | null
          compra_verificada: boolean
          created_at: string
          establecimiento_id: string
          estado: Database["public"]["Enums"]["estado_evaluacion"]
          estrellas: number
          id: string
          moderada: boolean
          respuesta_anfitrion: string | null
          respuesta_at: string | null
          tags: string[]
          transaccion_id: string | null
        }
        Insert: {
          comensal_id: string
          comentario?: string | null
          compra_verificada?: boolean
          created_at?: string
          establecimiento_id: string
          estado?: Database["public"]["Enums"]["estado_evaluacion"]
          estrellas: number
          id?: string
          moderada?: boolean
          respuesta_anfitrion?: string | null
          respuesta_at?: string | null
          tags?: string[]
          transaccion_id?: string | null
        }
        Update: {
          comensal_id?: string
          comentario?: string | null
          compra_verificada?: boolean
          created_at?: string
          establecimiento_id?: string
          estado?: Database["public"]["Enums"]["estado_evaluacion"]
          estrellas?: number
          id?: string
          moderada?: boolean
          respuesta_anfitrion?: string | null
          respuesta_at?: string | null
          tags?: string[]
          transaccion_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evaluaciones_comensal_id_fkey"
            columns: ["comensal_id"]
            isOneToOne: false
            referencedRelation: "comensales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluaciones_establecimiento_id_fkey"
            columns: ["establecimiento_id"]
            isOneToOne: false
            referencedRelation: "establecimientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluaciones_transaccion_id_fkey"
            columns: ["transaccion_id"]
            isOneToOne: true
            referencedRelation: "transacciones"
            referencedColumns: ["id"]
          },
        ]
      }
      favoritos: {
        Row: {
          comensal_id: string
          created_at: string
          establecimiento_id: string
        }
        Insert: {
          comensal_id: string
          created_at?: string
          establecimiento_id: string
        }
        Update: {
          comensal_id?: string
          created_at?: string
          establecimiento_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favoritos_comensal_id_fkey"
            columns: ["comensal_id"]
            isOneToOne: false
            referencedRelation: "comensales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favoritos_establecimiento_id_fkey"
            columns: ["establecimiento_id"]
            isOneToOne: false
            referencedRelation: "establecimientos"
            referencedColumns: ["id"]
          },
        ]
      }
      picks_editoriales: {
        Row: {
          caption: string
          created_at: string
          establecimiento_id: string
          id: string
          orden: number
        }
        Insert: {
          caption: string
          created_at?: string
          establecimiento_id: string
          id?: string
          orden?: number
        }
        Update: {
          caption?: string
          created_at?: string
          establecimiento_id?: string
          id?: string
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: "picks_editoriales_establecimiento_id_fkey"
            columns: ["establecimiento_id"]
            isOneToOne: false
            referencedRelation: "establecimientos"
            referencedColumns: ["id"]
          },
        ]
      }
      planes: {
        Row: {
          comision_pct: number
          id: Database["public"]["Enums"]["plan_anfitrion"]
          max_fotos_platos: number | null
          max_promos_simultaneas: number | null
          nombre: string
          precio_anual: number | null
          precio_mensual: number
          soporte: string
          tiene_analytics_comportamiento: boolean
          tiene_destacado: boolean
          tiene_promos_exclusivas: boolean
        }
        Insert: {
          comision_pct: number
          id: Database["public"]["Enums"]["plan_anfitrion"]
          max_fotos_platos?: number | null
          max_promos_simultaneas?: number | null
          nombre: string
          precio_anual?: number | null
          precio_mensual?: number
          soporte?: string
          tiene_analytics_comportamiento?: boolean
          tiene_destacado?: boolean
          tiene_promos_exclusivas?: boolean
        }
        Update: {
          comision_pct?: number
          id?: Database["public"]["Enums"]["plan_anfitrion"]
          max_fotos_platos?: number | null
          max_promos_simultaneas?: number | null
          nombre?: string
          precio_anual?: number | null
          precio_mensual?: number
          soporte?: string
          tiene_analytics_comportamiento?: boolean
          tiene_destacado?: boolean
          tiene_promos_exclusivas?: boolean
        }
        Relationships: []
      }
      platos: {
        Row: {
          categoria: string
          created_at: string
          descripcion: string | null
          disponible: boolean
          emoji: string | null
          establecimiento_id: string
          id: string
          nombre: string
          precio: number
          precio_original: number | null
          stock: number | null
        }
        Insert: {
          categoria: string
          created_at?: string
          descripcion?: string | null
          disponible?: boolean
          emoji?: string | null
          establecimiento_id: string
          id?: string
          nombre: string
          precio: number
          precio_original?: number | null
          stock?: number | null
        }
        Update: {
          categoria?: string
          created_at?: string
          descripcion?: string | null
          disponible?: boolean
          emoji?: string | null
          establecimiento_id?: string
          id?: string
          nombre?: string
          precio?: number
          precio_original?: number | null
          stock?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "platos_establecimiento_id_fkey"
            columns: ["establecimiento_id"]
            isOneToOne: false
            referencedRelation: "establecimientos"
            referencedColumns: ["id"]
          },
        ]
      }
      promos: {
        Row: {
          activa: boolean
          created_at: string
          dias_semana: number[]
          establecimiento_id: string
          hora_fin: string | null
          hora_inicio: string | null
          id: string
          modalidad: Database["public"]["Enums"]["modalidad_consumo"]
          nombre: string
          plato_id: string | null
          precio_hungry: number
          precio_original: number
          solo_premium: boolean
          tipo: Database["public"]["Enums"]["tipo_promo"]
          valor_empaque: number
        }
        Insert: {
          activa?: boolean
          created_at?: string
          dias_semana?: number[]
          establecimiento_id: string
          hora_fin?: string | null
          hora_inicio?: string | null
          id?: string
          modalidad?: Database["public"]["Enums"]["modalidad_consumo"]
          nombre: string
          plato_id?: string | null
          precio_hungry: number
          precio_original: number
          solo_premium?: boolean
          tipo: Database["public"]["Enums"]["tipo_promo"]
          valor_empaque?: number
        }
        Update: {
          activa?: boolean
          created_at?: string
          dias_semana?: number[]
          establecimiento_id?: string
          hora_fin?: string | null
          hora_inicio?: string | null
          id?: string
          modalidad?: Database["public"]["Enums"]["modalidad_consumo"]
          nombre?: string
          plato_id?: string | null
          precio_hungry?: number
          precio_original?: number
          solo_premium?: boolean
          tipo?: Database["public"]["Enums"]["tipo_promo"]
          valor_empaque?: number
        }
        Relationships: [
          {
            foreignKeyName: "promos_establecimiento_id_fkey"
            columns: ["establecimiento_id"]
            isOneToOne: false
            referencedRelation: "establecimientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promos_plato_id_fkey"
            columns: ["plato_id"]
            isOneToOne: false
            referencedRelation: "platos"
            referencedColumns: ["id"]
          },
        ]
      }
      sanciones: {
        Row: {
          created_at: string
          duracion_dias: number | null
          establecimiento_id: string
          id: string
          motivo: string
          numero_vez: number
          tipo: string
        }
        Insert: {
          created_at?: string
          duracion_dias?: number | null
          establecimiento_id: string
          id?: string
          motivo: string
          numero_vez: number
          tipo?: string
        }
        Update: {
          created_at?: string
          duracion_dias?: number | null
          establecimiento_id?: string
          id?: string
          motivo?: string
          numero_vez?: number
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "sanciones_establecimiento_id_fkey"
            columns: ["establecimiento_id"]
            isOneToOne: false
            referencedRelation: "establecimientos"
            referencedColumns: ["id"]
          },
        ]
      }
      transacciones: {
        Row: {
          codigo_qr: string
          comensal_id: string
          comision_hungry: number
          confirmada_at: string | null
          created_at: string
          establecimiento_id: string
          estado: Database["public"]["Enums"]["estado_transaccion"]
          id: string
          metodo_pago: Database["public"]["Enums"]["metodo_pago"] | null
          modalidad: Database["public"]["Enums"]["modalidad_consumo"]
          pago_estado: Database["public"]["Enums"]["wompi_estado"]
          precio_pagado: number
          promo_id: string | null
          reportada_at: string | null
          tiempo_limite_minutos: number
          transferida_at: string | null
          transferido: boolean
          valor_empaque: number
          wompi_id: string | null
          wompi_reference: string | null
        }
        Insert: {
          codigo_qr?: string
          comensal_id: string
          comision_hungry?: number
          confirmada_at?: string | null
          created_at?: string
          establecimiento_id: string
          estado?: Database["public"]["Enums"]["estado_transaccion"]
          id?: string
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"] | null
          modalidad: Database["public"]["Enums"]["modalidad_consumo"]
          pago_estado?: Database["public"]["Enums"]["wompi_estado"]
          precio_pagado: number
          promo_id?: string | null
          reportada_at?: string | null
          tiempo_limite_minutos?: number
          transferida_at?: string | null
          transferido?: boolean
          valor_empaque?: number
          wompi_id?: string | null
          wompi_reference?: string | null
        }
        Update: {
          codigo_qr?: string
          comensal_id?: string
          comision_hungry?: number
          confirmada_at?: string | null
          created_at?: string
          establecimiento_id?: string
          estado?: Database["public"]["Enums"]["estado_transaccion"]
          id?: string
          metodo_pago?: Database["public"]["Enums"]["metodo_pago"] | null
          modalidad?: Database["public"]["Enums"]["modalidad_consumo"]
          pago_estado?: Database["public"]["Enums"]["wompi_estado"]
          precio_pagado?: number
          promo_id?: string | null
          reportada_at?: string | null
          tiempo_limite_minutos?: number
          transferida_at?: string | null
          transferido?: boolean
          valor_empaque?: number
          wompi_id?: string | null
          wompi_reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transacciones_comensal_id_fkey"
            columns: ["comensal_id"]
            isOneToOne: false
            referencedRelation: "comensales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transacciones_establecimiento_id_fkey"
            columns: ["establecimiento_id"]
            isOneToOne: false
            referencedRelation: "establecimientos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transacciones_promo_id_fkey"
            columns: ["promo_id"]
            isOneToOne: false
            referencedRelation: "promos"
            referencedColumns: ["id"]
          },
        ]
      }
      zonas: {
        Row: {
          activa: boolean
          estado: string
          fase: number
          id: string
          meta_anfitriones: number
          nombre: string
        }
        Insert: {
          activa?: boolean
          estado?: string
          fase?: number
          id?: string
          meta_anfitriones?: number
          nombre: string
        }
        Update: {
          activa?: boolean
          estado?: string
          fase?: number
          id?: string
          meta_anfitriones?: number
          nombre?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      any_admin_exists: { Args: never; Returns: boolean }
      is_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      estado_evaluacion: "pendiente" | "publicada" | "oculta" | "reportada"
      estado_transaccion: "pendiente" | "confirmada" | "expirada" | "reportada"
      metodo_pago:
        | "nequi"
        | "breb"
        | "tarjeta"
        | "daviplata"
        | "pse"
        | "tpaga"
        | "cubo_cajero"
        | "payvalida"
      modalidad_consumo: "sitio" | "llevar" | "ambas"
      plan_anfitrion: "gratuito" | "basico" | "estandar" | "pro"
      tipo_establecimiento:
        | "restaurante"
        | "cafeteria_panaderia"
        | "cocina_oculta"
        | "food_truck"
        | "plaza_mercado"
        | "cigarreria"
        | "heladeria_juguera"
      tipo_promo:
        | "happy_hour"
        | "hora_valle"
        | "anti_desperdicio"
        | "2x1"
        | "onces"
        | "libre"
      wompi_estado: "pendiente" | "aprobado" | "declinado" | "error"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      estado_evaluacion: ["pendiente", "publicada", "oculta", "reportada"],
      estado_transaccion: ["pendiente", "confirmada", "expirada", "reportada"],
      metodo_pago: [
        "nequi",
        "breb",
        "tarjeta",
        "daviplata",
        "pse",
        "tpaga",
        "cubo_cajero",
        "payvalida",
      ],
      modalidad_consumo: ["sitio", "llevar", "ambas"],
      plan_anfitrion: ["gratuito", "basico", "estandar", "pro"],
      tipo_establecimiento: [
        "restaurante",
        "cafeteria_panaderia",
        "cocina_oculta",
        "food_truck",
        "plaza_mercado",
        "cigarreria",
        "heladeria_juguera",
      ],
      tipo_promo: [
        "happy_hour",
        "hora_valle",
        "anti_desperdicio",
        "2x1",
        "onces",
        "libre",
      ],
      wompi_estado: ["pendiente", "aprobado", "declinado", "error"],
    },
  },
} as const

