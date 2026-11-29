export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          phone: string | null;
          company: string | null;
          role: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          company?: string | null;
          role?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          company?: string | null;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      plans: {
        Row: {
          id: string;
          name: string;
          slug: string;
          tagline: string | null;
          price_monthly: number;
          price_yearly: number | null;
          currency: string;
          vcpu: number;
          ram_gb: number;
          storage_gb: number;
          bandwidth_tb: number | null;
          os_options: string[] | null;
          locations: string[] | null;
          features: Json | null;
          stripe_price_id_monthly: string | null;
          stripe_price_id_yearly: string | null;
          stripe_product_id: string | null;
          is_featured: boolean;
          is_active: boolean;
          badge: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          tagline?: string | null;
          price_monthly: number;
          price_yearly?: number | null;
          currency?: string;
          vcpu: number;
          ram_gb: number;
          storage_gb: number;
          bandwidth_tb?: number | null;
          os_options?: string[] | null;
          locations?: string[] | null;
          features?: Json | null;
          stripe_price_id_monthly?: string | null;
          stripe_price_id_yearly?: string | null;
          stripe_product_id?: string | null;
          is_featured?: boolean;
          is_active?: boolean;
          badge?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["plans"]["Insert"]>;
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          user_id: string | null;
          plan_id: string | null;
          status: "pending" | "processing" | "active" | "suspended" | "cancelled" | "refunded";
          billing_cycle: "monthly" | "yearly";
          amount: number;
          currency: string;
          stripe_session_id: string | null;
          stripe_subscription_id: string | null;
          stripe_customer_id: string | null;
          current_period_start: string | null;
          current_period_end: string | null;
          trial_end: string | null;
          os_choice: string | null;
          location_choice: string | null;
          hostname: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          plan_id?: string | null;
          status?: "pending" | "processing" | "active" | "suspended" | "cancelled" | "refunded";
          billing_cycle?: "monthly" | "yearly";
          amount: number;
          currency?: string;
          stripe_session_id?: string | null;
          stripe_subscription_id?: string | null;
          stripe_customer_id?: string | null;
          current_period_start?: string | null;
          current_period_end?: string | null;
          trial_end?: string | null;
          os_choice?: string | null;
          location_choice?: string | null;
          hostname?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["orders"]["Insert"]>;
        Relationships: [];
      };
      servers: {
        Row: {
          id: string;
          order_id: string | null;
          user_id: string | null;
          hostname: string;
          ip_address: string | null;
          ipv6_address: string | null;
          status: "provisioning" | "running" | "stopped" | "rebooting" | "suspended" | "terminated" | "error";
          os: string | null;
          location: string | null;
          datacenter: string | null;
          vcpu: number | null;
          ram_gb: number | null;
          storage_gb: number | null;
          root_password_encrypted: string | null;
          provisioned_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id?: string | null;
          user_id?: string | null;
          hostname: string;
          ip_address?: string | null;
          ipv6_address?: string | null;
          status?: "provisioning" | "running" | "stopped" | "rebooting" | "suspended" | "terminated" | "error";
          os?: string | null;
          location?: string | null;
          datacenter?: string | null;
          vcpu?: number | null;
          ram_gb?: number | null;
          storage_gb?: number | null;
          root_password_encrypted?: string | null;
          provisioned_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["servers"]["Insert"]>;
        Relationships: [];
      };
      server_metrics: {
        Row: {
          id: number;
          server_id: string | null;
          recorded_at: string;
          cpu_percent: number | null;
          ram_percent: number | null;
          disk_percent: number | null;
          bandwidth_in: number | null;
          bandwidth_out: number | null;
        };
        Insert: {
          server_id?: string | null;
          recorded_at?: string;
          cpu_percent?: number | null;
          ram_percent?: number | null;
          disk_percent?: number | null;
          bandwidth_in?: number | null;
          bandwidth_out?: number | null;
        };
        Update: Partial<Database["public"]["Tables"]["server_metrics"]["Insert"]>;
        Relationships: [];
      };
      invoices: {
        Row: {
          id: string;
          order_id: string | null;
          user_id: string | null;
          invoice_number: string;
          amount: number | null;
          currency: string;
          status: string;
          stripe_invoice_id: string | null;
          pdf_url: string | null;
          issued_at: string;
          due_at: string | null;
          paid_at: string | null;
        };
        Insert: {
          id?: string;
          order_id?: string | null;
          user_id?: string | null;
          invoice_number: string;
          amount?: number | null;
          currency?: string;
          status?: string;
          stripe_invoice_id?: string | null;
          pdf_url?: string | null;
          issued_at?: string;
          due_at?: string | null;
          paid_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["invoices"]["Insert"]>;
        Relationships: [];
      };
      tickets: {
        Row: {
          id: string;
          user_id: string | null;
          server_id: string | null;
          title: string;
          priority: "low" | "medium" | "high" | "critical";
          status: "open" | "in_progress" | "waiting" | "resolved" | "closed";
          category: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          server_id?: string | null;
          title: string;
          priority?: "low" | "medium" | "high" | "critical";
          status?: "open" | "in_progress" | "waiting" | "resolved" | "closed";
          category?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tickets"]["Insert"]>;
        Relationships: [];
      };
      ticket_messages: {
        Row: {
          id: string;
          ticket_id: string | null;
          sender_id: string | null;
          is_staff: boolean;
          content: string;
          attachments: string[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          ticket_id?: string | null;
          sender_id?: string | null;
          is_staff?: boolean;
          content: string;
          attachments?: string[] | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["ticket_messages"]["Insert"]>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: string;
          link: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          type?: string;
          link?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      order_status: "pending" | "processing" | "active" | "suspended" | "cancelled" | "refunded";
      billing_cycle: "monthly" | "yearly";
      server_status: "provisioning" | "running" | "stopped" | "rebooting" | "suspended" | "terminated" | "error";
      ticket_priority: "low" | "medium" | "high" | "critical";
      ticket_status: "open" | "in_progress" | "waiting" | "resolved" | "closed";
    };
    CompositeTypes: Record<string, never>;
  };
}

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type PlanRow = Database["public"]["Tables"]["plans"]["Row"];
export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
export type ServerRow = Database["public"]["Tables"]["servers"]["Row"];
export type ServerMetricRow = Database["public"]["Tables"]["server_metrics"]["Row"];
export type InvoiceRow = Database["public"]["Tables"]["invoices"]["Row"];
export type TicketRow = Database["public"]["Tables"]["tickets"]["Row"];
export type TicketMessageRow = Database["public"]["Tables"]["ticket_messages"]["Row"];
export type NotificationRow = Database["public"]["Tables"]["notifications"]["Row"];
