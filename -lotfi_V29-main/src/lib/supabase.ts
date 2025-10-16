// Remplacer Supabase par l'API REST locale
import { apiClient, toSupabaseFormat } from '@/services/apiClient';

// Fonction de test de connexion à l'API locale
export async function testSupabaseConnection() {
  try {
    console.log('🔄 Test de connexion à l\'API locale...');
    console.log('URL: http://localhost:3001/api');
    
    // Test simple de connexion avec une requête basique
    const response = await apiClient.testConnection();
    
    if (response.error) {
      console.error('❌ Erreur de connexion API:', response.error);
      return { success: false, error: response.error };
    }
    
    console.log('✅ Connexion API locale réussie!');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ Erreur lors du test de connexion:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

// Fonction pour convertir les noms de tables avec underscores en routes avec tirets
const convertTableNameToRoute = (tableName: string): string => {
  return tableName.replace(/_/g, '-');
};

// Objet simulant l'interface Supabase pour la compatibilité
export const supabase = {
  from: (table: string) => ({
    select: (columns?: string) => {
      const buildQuery = (filters: any = {}) => {
        const queryParams = new URLSearchParams();
        
        // Ajouter les filtres
        Object.entries(filters).forEach(([key, value]) => {
          queryParams.append(key, String(value));
        });
        
        return {
          eq: (column: string, value: any) => {
            const newFilters = { ...filters, [column]: value };
            return buildQuery(newFilters);
          },
          in: (column: string, values: any[]) => {
            const newFilters = { ...filters, [column]: values.join(',') };
            return buildQuery(newFilters);
          },
          not: (column: string, operator: string, value: any) => {
            const newFilters = { ...filters, [`${column}_not_${operator}`]: value };
            return buildQuery(newFilters);
          },
          order: (column: string, options?: { ascending?: boolean }) => {
            const newFilters = { 
              ...filters, 
              order: column, 
              ascending: options?.ascending !== false 
            };
            return {
              ...buildQuery(newFilters),
              // Méthode finale pour exécuter la requête
              then: async (resolve: any, reject: any) => {
                try {
                  const routeName = convertTableNameToRoute(table);
                  const queryString = Object.entries(newFilters)
                    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
                    .join('&');
                  const response = await apiClient.get(`/${routeName}?${queryString}`);
                  const result = toSupabaseFormat(response);
                  resolve(result);
                } catch (error) {
                  reject(error);
                }
              }
            };
          },
          single: async () => {
            const routeName = convertTableNameToRoute(table);
            const queryString = Object.entries({ ...filters, limit: 1 })
              .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
              .join('&');
            const response = await apiClient.get(`/${routeName}?${queryString}`);
            return toSupabaseFormat(response);
          },
          // Méthode finale pour exécuter la requête sans order
          then: async (resolve: any, reject: any) => {
            try {
              const routeName = convertTableNameToRoute(table);
              const queryString = Object.entries(filters)
                .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
                .join('&');
              const response = await apiClient.get(`/${routeName}?${queryString}`);
              const result = toSupabaseFormat(response);
              resolve(result);
            } catch (error) {
              reject(error);
            }
          }
        };
      };
      
      return buildQuery();
    },
    insert: async (data: any) => {
      const routeName = convertTableNameToRoute(table);
      const response = await apiClient.post(`/${routeName}`, data);
      return toSupabaseFormat(response);
    },
    update: (data: any) => ({
      eq: async (column: string, value: any) => {
        const routeName = convertTableNameToRoute(table);
        const response = await apiClient.put(`/${routeName}/${value}`, data);
        return toSupabaseFormat(response);
      }
    }),
    delete: () => ({
      eq: async (column: string, value: any) => {
        const routeName = convertTableNameToRoute(table);
        const response = await apiClient.delete(`/${routeName}/${value}`);
        return toSupabaseFormat(response);
      }
    })
  })
};

// Types pour les tables Supabase
export interface AnalysePlanifiee {
  id: string;
  bacterie: string;
  delai: string;
  jour: string;
  semaine: number;
  date_analyse: string;
  site: string;
  created_at?: string;
  updated_at?: string;
}

export interface AnalyseEnCours {
  id: string;
  bacterie: string;
  delai: string;
  date_analyse: string;
  site: string;
  status: string;
  sample_data?: any;
  created_at?: string;
  updated_at?: string;
}

// Fonctions d'aide pour les opérations Supabase
export async function fetchAnalysesPlanifiees(semaine: number) {
  const { data, error } = await supabase
    .from('analyses_planifiees')
    .select('*')
    .eq('semaine', semaine);
  
  if (error) {
    console.error('Erreur lors de la récupération des analyses planifiées:', error);
    throw error;
  }
  
  return data as AnalysePlanifiee[];
}

export async function fetchAnalysesEnCours() {
  const { data, error } = await supabase
    .from('analyses_en_cours')
    .select('*');
  
  if (error) {
    console.error('Erreur lors de la récupération des analyses en cours:', error);
    throw error;
  }
  
  return data as AnalyseEnCours[];
}

export async function createAnalysePlanifiee(analyse: Omit<AnalysePlanifiee, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('analyses_planifiees')
    .insert([analyse])
    .select();
  
  if (error) {
    console.error('Erreur lors de la création de l\'analyse planifiée:', error);
    throw error;
  }
  
  return data[0] as AnalysePlanifiee;
}

export async function updateAnalysePlanifiee(id: string, updates: Partial<AnalysePlanifiee>) {
  const { data, error } = await supabase
    .from('analyses_planifiees')
    .update(updates)
    .eq('id', id)
    .select();
  
  if (error) {
    console.error('Erreur lors de la mise à jour de l\'analyse planifiée:', error);
    throw error;
  }
  
  return data[0] as AnalysePlanifiee;
}

export async function deleteAnalysePlanifiee(id: string) {
  const { error } = await supabase
    .from('analyses_planifiees')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Erreur lors de la suppression de l\'analyse planifiée:', error);
    throw error;
  }
  
  return true;
}

export async function createAnalyseEnCours(analyse: Omit<AnalyseEnCours, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('analyses_en_cours')
    .insert([analyse])
    .select();
  
  if (error) {
    console.error('Erreur lors de la création de l\'analyse en cours:', error);
    throw error;
  }
  
  return data[0] as AnalyseEnCours;
}

export async function updateAnalyseEnCours(id: string, updates: Partial<AnalyseEnCours>) {
  const { data, error } = await supabase
    .from('analyses_en_cours')
    .update(updates)
    .eq('id', id)
    .select();
  
  if (error) {
    console.error('Erreur lors de la mise à jour de l\'analyse en cours:', error);
    throw error;
  }
  
  return data[0] as AnalyseEnCours;
}

export async function completerAnalyse(id: string) {
  const { data, error } = await supabase
    .from('analyses_en_cours')
    .update({ status: 'Terminé' })
    .eq('id', id)
    .select();
  
  if (error) {
    console.error('Erreur lors de la complétion de l\'analyse:', error);
    throw error;
  }
  
  return data[0] as AnalyseEnCours;
}