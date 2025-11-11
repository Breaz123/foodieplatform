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
      ingredients: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          kcal_per_100: number;
          protein_per_100: number;
          fat_per_100: number;
          carbs_per_100: number;
          fiber_per_100: number;
          sugar_per_100: number;
          salt_per_100: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          description?: string | null;
          kcal_per_100: number;
          protein_per_100: number;
          fat_per_100: number;
          carbs_per_100: number;
          fiber_per_100: number;
          sugar_per_100: number;
          salt_per_100: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['ingredients']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'ingredients_owner_id_fkey';
            columns: ['owner_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          }
        ];
      };
      recipes: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          slug: string;
          description: string | null;
          cover_url: string | null;
          servings: number;
          status: 'draft' | 'published';
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          title: string;
          slug: string;
          description?: string | null;
          cover_url?: string | null;
          servings?: number;
          status?: 'draft' | 'published';
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['recipes']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'recipes_owner_id_fkey';
            columns: ['owner_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          }
        ];
      };
      recipe_ingredients: {
        Row: {
          id: string;
          recipe_id: string;
          ingredient_id: string;
          grams: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          ingredient_id: string;
          grams: number;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['recipe_ingredients']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'recipe_ingredients_recipe_id_fkey';
            columns: ['recipe_id'];
            referencedRelation: 'recipes';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'recipe_ingredients_ingredient_id_fkey';
            columns: ['ingredient_id'];
            referencedRelation: 'ingredients';
            referencedColumns: ['id'];
          }
        ];
      };
      recipe_exports: {
        Row: {
          id: string;
          recipe_id: string;
          pdf_url: string;
          watermark_version: string;
          generated_at: string;
          checksum: string | null;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          pdf_url: string;
          watermark_version: string;
          generated_at?: string;
          checksum?: string | null;
        };
        Update: Partial<Database['public']['Tables']['recipe_exports']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'recipe_exports_recipe_id_fkey';
            columns: ['recipe_id'];
            referencedRelation: 'recipes';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

