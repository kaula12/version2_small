import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Database types (generated from Supabase)
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          phone: string | null;
          full_name: string;
          avatar_url: string | null;
          role: 'owner' | 'manager' | 'cashier' | 'viewer';
          is_active: boolean;
          last_login: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          phone?: string | null;
          full_name: string;
          avatar_url?: string | null;
          role?: 'owner' | 'manager' | 'cashier' | 'viewer';
          is_active?: boolean;
          last_login?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          phone?: string | null;
          full_name?: string;
          avatar_url?: string | null;
          role?: 'owner' | 'manager' | 'cashier' | 'viewer';
          is_active?: boolean;
          last_login?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      businesses: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          industry: 'retail' | 'services' | 'food' | 'hardware' | 'pharmacy' | 'electronics' | 'clothing' | 'other';
          phone: string | null;
          email: string | null;
          address: string | null;
          city: string | null;
          country: string;
          currency: string;
          timezone: string;
          tax_number: string | null;
          business_license: string | null;
          logo_url: string | null;
          is_active: boolean;
          settings: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          description?: string | null;
          industry?: 'retail' | 'services' | 'food' | 'hardware' | 'pharmacy' | 'electronics' | 'clothing' | 'other';
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          city?: string | null;
          country?: string;
          currency?: string;
          timezone?: string;
          tax_number?: string | null;
          business_license?: string | null;
          logo_url?: string | null;
          is_active?: boolean;
          settings?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          description?: string | null;
          industry?: 'retail' | 'services' | 'food' | 'hardware' | 'pharmacy' | 'electronics' | 'clothing' | 'other';
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          city?: string | null;
          country?: string;
          currency?: string;
          timezone?: string;
          tax_number?: string | null;
          business_license?: string | null;
          logo_url?: string | null;
          is_active?: boolean;
          settings?: any;
          created_at?: string;
          updated_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          business_id: string;
          category_id: string | null;
          supplier_id: string | null;
          sku: string | null;
          barcode: string | null;
          name: string;
          description: string | null;
          is_service: boolean;
          cost_price: number;
          sale_price: number;
          unit_of_measure: string;
          low_stock_threshold: number;
          track_inventory: boolean;
          tax_rate: number;
          image_url: string | null;
          variants: any;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          category_id?: string | null;
          supplier_id?: string | null;
          sku?: string | null;
          barcode?: string | null;
          name: string;
          description?: string | null;
          is_service?: boolean;
          cost_price?: number;
          sale_price: number;
          unit_of_measure?: string;
          low_stock_threshold?: number;
          track_inventory?: boolean;
          tax_rate?: number;
          image_url?: string | null;
          variants?: any;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          business_id?: string;
          category_id?: string | null;
          supplier_id?: string | null;
          sku?: string | null;
          barcode?: string | null;
          name?: string;
          description?: string | null;
          is_service?: boolean;
          cost_price?: number;
          sale_price?: number;
          unit_of_measure?: string;
          low_stock_threshold?: number;
          track_inventory?: boolean;
          tax_rate?: number;
          image_url?: string | null;
          variants?: any;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      sales: {
        Row: {
          id: string;
          business_id: string;
          location_id: string;
          user_id: string;
          customer_id: string | null;
          sale_number: string;
          subtotal: number;
          tax_amount: number;
          discount_amount: number;
          total_amount: number;
          payment_method: 'cash' | 'mpesa' | 'bank' | 'card' | 'credit';
          payment_reference: string | null;
          is_credit: boolean;
          credit_due_date: string | null;
          notes: string | null;
          receipt_url: string | null;
          sync_status: 'pending' | 'synced' | 'failed' | 'conflict';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          location_id: string;
          user_id: string;
          customer_id?: string | null;
          sale_number: string;
          subtotal?: number;
          tax_amount?: number;
          discount_amount?: number;
          total_amount: number;
          payment_method: 'cash' | 'mpesa' | 'bank' | 'card' | 'credit';
          payment_reference?: string | null;
          is_credit?: boolean;
          credit_due_date?: string | null;
          notes?: string | null;
          receipt_url?: string | null;
          sync_status?: 'pending' | 'synced' | 'failed' | 'conflict';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          business_id?: string;
          location_id?: string;
          user_id?: string;
          customer_id?: string | null;
          sale_number?: string;
          subtotal?: number;
          tax_amount?: number;
          discount_amount?: number;
          total_amount?: number;
          payment_method?: 'cash' | 'mpesa' | 'bank' | 'card' | 'credit';
          payment_reference?: string | null;
          is_credit?: boolean;
          credit_due_date?: string | null;
          notes?: string | null;
          receipt_url?: string | null;
          sync_status?: 'pending' | 'synced' | 'failed' | 'conflict';
          created_at?: string;
          updated_at?: string;
        };
      };
      customers: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          phone: string | null;
          email: string | null;
          address: string | null;
          credit_limit: number;
          current_balance: number;
          loyalty_points: number;
          notes: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          name: string;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          credit_limit?: number;
          current_balance?: number;
          loyalty_points?: number;
          notes?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          business_id?: string;
          name?: string;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          credit_limit?: number;
          current_balance?: number;
          loyalty_points?: number;
          notes?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      expenses: {
        Row: {
          id: string;
          business_id: string;
          location_id: string | null;
          user_id: string;
          supplier_id: string | null;
          category: 'inventory' | 'rent' | 'utilities' | 'marketing' | 'transport' | 'supplies' | 'other';
          amount: number;
          description: string;
          receipt_url: string | null;
          receipt_data: any;
          payment_method: string | null;
          payment_reference: string | null;
          expense_date: string;
          sync_status: 'pending' | 'synced' | 'failed' | 'conflict';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          business_id: string;
          location_id?: string | null;
          user_id: string;
          supplier_id?: string | null;
          category: 'inventory' | 'rent' | 'utilities' | 'marketing' | 'transport' | 'supplies' | 'other';
          amount: number;
          description: string;
          receipt_url?: string | null;
          receipt_data?: any;
          payment_method?: string | null;
          payment_reference?: string | null;
          expense_date?: string;
          sync_status?: 'pending' | 'synced' | 'failed' | 'conflict';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          business_id?: string;
          location_id?: string | null;
          user_id?: string;
          supplier_id?: string | null;
          category?: 'inventory' | 'rent' | 'utilities' | 'marketing' | 'transport' | 'supplies' | 'other';
          amount?: number;
          description?: string;
          receipt_url?: string | null;
          receipt_data?: any;
          payment_method?: string | null;
          payment_reference?: string | null;
          expense_date?: string;
          sync_status?: 'pending' | 'synced' | 'failed' | 'conflict';
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      user_has_business_access: {
        Args: {
          business_id: string;
          required_role?: 'owner' | 'manager' | 'cashier' | 'viewer';
        };
        Returns: boolean;
      };
    };
    Enums: {
      user_role: 'owner' | 'manager' | 'cashier' | 'viewer';
      business_industry: 'retail' | 'services' | 'food' | 'hardware' | 'pharmacy' | 'electronics' | 'clothing' | 'other';
      payment_method: 'cash' | 'mpesa' | 'bank' | 'card' | 'credit';
      transaction_type: 'sale' | 'restock' | 'adjustment' | 'return' | 'transfer';
      expense_category: 'inventory' | 'rent' | 'utilities' | 'marketing' | 'transport' | 'supplies' | 'other';
      sync_status: 'pending' | 'synced' | 'failed' | 'conflict';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];

