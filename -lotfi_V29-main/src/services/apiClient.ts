import { Sample } from '@/types/samples';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Interface pour les réponses API
interface ApiResponse<T> {
  data?: T;
  error?: string;
}

// Client API générique
class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${API_BASE_URL}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorText = await response.text();
        return { error: `HTTP ${response.status}: ${errorText}` };
      }

      const data = await response.json();
      return { data };
    } catch (error) {
      console.error('API request failed:', error);
      return { error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  // Méthodes génériques
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Méthodes spécifiques pour les échantillons
  async getSamples(filters?: { brand?: string; limit?: number; offset?: number }): Promise<ApiResponse<Sample[]>> {
    const params = new URLSearchParams();
    if (filters?.brand) params.append('brand', filters.brand);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.offset) params.append('offset', filters.offset.toString());
    
    const queryString = params.toString();
    const endpoint = `/samples${queryString ? `?${queryString}` : ''}`;
    
    return this.get<Sample[]>(endpoint);
  }

  async getSample(id: string): Promise<ApiResponse<Sample>> {
    return this.get<Sample>(`/samples/${id}`);
  }

  async createSample(sampleData: Partial<Sample>): Promise<ApiResponse<Sample>> {
    return this.post<Sample>('/samples', sampleData);
  }

  async updateSample(id: string, updates: Partial<Sample>): Promise<ApiResponse<Sample>> {
    return this.put<Sample>(`/samples/${id}`, updates);
  }

  async deleteSample(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/samples/${id}`);
  }

  async updateMultipleSamples(samplesData: Array<Partial<Sample> & { id: string }>): Promise<ApiResponse<Sample[]>> {
    return this.put<Sample[]>('/samples/bulk', samplesData);
  }

  async getSamplesByFormId(formId: string): Promise<ApiResponse<Sample[]>> {
    return this.get<Sample[]>(`/samples/form/${formId}`);
  }

  async getForms(brand?: string): Promise<ApiResponse<any[]>> {
    const params = brand ? `?brand=${encodeURIComponent(brand)}` : '';
    return this.get<any[]>(`/samples/forms${params}`);
  }

  // Méthodes pour les produits
  async getProducts(): Promise<ApiResponse<any[]>> {
    return this.get<any[]>('/products');
  }

  async createProduct(productData: any): Promise<ApiResponse<any>> {
    return this.post<any>('/products', productData);
  }

  async updateProduct(id: string, updates: any): Promise<ApiResponse<any>> {
    return this.put<any>(`/products/${id}`, updates);
  }

  async deleteProduct(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/products/${id}`);
  }

  // Méthodes pour les seuils de produits
  async getProductThresholds(): Promise<ApiResponse<any[]>> {
    return this.get<any[]>('/products/thresholds');
  }

  async createProductThreshold(thresholdData: any): Promise<ApiResponse<any>> {
    return this.post<any>('/products/thresholds', thresholdData);
  }

  async updateProductThreshold(id: string, updates: any): Promise<ApiResponse<any>> {
    return this.put<any>(`/products/thresholds/${id}`, updates);
  }

  async deleteProductThreshold(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/products/thresholds/${id}`);
  }

  // Méthodes pour les analyses
  async getPlannedAnalyses(): Promise<ApiResponse<any[]>> {
    return this.get<any[]>('/analyses/planned');
  }

  async getInProgressAnalyses(): Promise<ApiResponse<any[]>> {
    return this.get<any[]>('/analyses/in-progress');
  }

  async createPlannedAnalysis(analysisData: any): Promise<ApiResponse<any>> {
    return this.post<any>('/analyses/planned', analysisData);
  }

  async updatePlannedAnalysis(id: string, updates: any): Promise<ApiResponse<any>> {
    return this.put<any>(`/analyses/planned/${id}`, updates);
  }

  async startAnalysis(id: string): Promise<ApiResponse<any>> {
    return this.post<any>(`/analyses/planned/${id}/start`, {});
  }

  // Méthodes pour les statistiques du tableau de bord
  async getDashboardStats(): Promise<ApiResponse<any>> {
    return this.get<any>('/samples/stats');
  }

  // Méthodes pour les sites
  async getSites(): Promise<ApiResponse<any[]>> {
    return this.get<any[]>('/sites');
  }

  // Méthodes pour les types de bactéries
  async getBacteriaTypes(): Promise<ApiResponse<any[]>> {
    return this.get<any[]>('/bacteria-types');
  }

  // Méthodes pour les notifications
  async getNotifications(): Promise<ApiResponse<any[]>> {
    return this.get<any[]>('/notifications');
  }

  async createNotification(notificationData: any): Promise<ApiResponse<any>> {
    return this.post<any>('/notifications', notificationData);
  }

  async markNotificationAsRead(id: string): Promise<ApiResponse<void>> {
    return this.put<void>(`/notifications/${id}/read`, {});
  }

  // Méthodes pour les types de bactéries
   async getBacteriaTypes(): Promise<ApiResponse<any[]>> {
     return this.get<any[]>('/bacteria-types');
   }

   // Méthodes pour les emplacements d'air statique
   async getAirStaticLocations(): Promise<ApiResponse<any[]>> {
     return this.get<any[]>('/air-static-locations');
   }

   // Méthodes pour les seuils de produits
   async getProductThresholds(): Promise<ApiResponse<any[]>> {
     return this.get<any[]>('/product-thresholds');
   }

   // Méthodes pour les relations produit-bactéries
   async getProductBacteries(productId: string): Promise<ApiResponse<any[]>> {
     return this.get<any[]>(`/product-bacteria/${productId}`);
   }

   async createProductBacteries(data: any[]): Promise<ApiResponse<any>> {
     return this.post<any>('/product-bacteria', data);
   }

   async deleteProductBacteries(productId: string): Promise<ApiResponse<void>> {
     return this.delete<void>(`/product-bacteria/${productId}`);
   }

   // Méthodes pour les formulaires d'échantillons
   async createSampleForm(data: any): Promise<ApiResponse<any>> {
     return this.post<any>('/sample-forms', data);
   }

   async insertFormSamples(data: any[]): Promise<ApiResponse<any>> {
     return this.post<any>('/form-samples', data);
   }

   // Méthodes pour récupérer les échantillons par statut
   async getSamplesByStatus(status: string): Promise<ApiResponse<Sample[]>> {
    return this.get<Sample[]>(`/samples?status=${status}`);
  }

  async getSamplesByMultipleStatuses(statuses: string[]): Promise<ApiResponse<Sample[]>> {
    const statusQuery = statuses.map(status => `status=${status}`).join('&');
    return this.get<Sample[]>(`/samples?${statusQuery}`);
  }

  // Méthodes pour les sélections de bactéries de formulaire
  async getFormBacteriaSelections(filters?: { 
    form_id?: string; 
    status?: string; 
    bacteria_id?: string 
  }): Promise<ApiResponse<any[]>> {
    const params = new URLSearchParams();
    if (filters?.form_id) params.append('form_id', filters.form_id);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.bacteria_id) params.append('bacteria_id', filters.bacteria_id);
    
    const queryString = params.toString();
    const endpoint = `/form-bacteria-selections${queryString ? `?${queryString}` : ''}`;
    
    return this.get<any[]>(endpoint);
  }

  async getFormBacteriaSelection(id: string, formId?: string): Promise<ApiResponse<any>> {
    const params = new URLSearchParams();
    if (formId) params.append('form_id', formId);
    
    const queryString = params.toString();
    const endpoint = `/form-bacteria-selections/${id}${queryString ? `?${queryString}` : ''}`;
    
    return this.get<any>(endpoint);
  }

  async createFormBacteriaSelections(data: any[]): Promise<ApiResponse<any>> {
    return this.post<any>('/form-bacteria-selections', data);
  }

  async updateFormBacteriaSelection(id: string, updates: any): Promise<ApiResponse<any>> {
    return this.put<any>(`/form-bacteria-selections/${id}`, updates);
  }

  async deleteFormBacteriaSelections(filters: { 
    form_id?: string; 
    ids?: string[] 
  }): Promise<ApiResponse<void>> {
    return this.request<void>('/form-bacteria-selections', {
      method: 'DELETE',
      body: JSON.stringify(filters),
    });
  }

  async deleteFormBacteriaSelection(id: string): Promise<ApiResponse<void>> {
    return this.delete<void>(`/form-bacteria-selections/${id}`);
  }
}

// Fonction utilitaire pour convertir les réponses API au format Supabase
export const toSupabaseFormat = <T>(apiResponse: ApiResponse<T>) => {
  // Si la réponse API contient déjà une structure {data, error}, on l'utilise directement
  if (apiResponse.data && typeof apiResponse.data === 'object' && 'data' in apiResponse.data) {
    return apiResponse.data as any;
  }
  
  return {
    data: apiResponse.data || null,
    error: apiResponse.error ? { message: apiResponse.error } : null,
  };
};

export const apiClient = new ApiClient();