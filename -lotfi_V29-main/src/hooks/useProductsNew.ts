// Hook pour la gestion des produits - Workflow simplifié
import { useState, useEffect } from 'react';
import { apiClient } from '../services/apiClient';
import { Product, Site, BacterieType, BacterieSelection, ProduitBacterie } from '../types/products';

export const useProductsNew = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [bacteriesTypes, setBacteriesTypes] = useState<BacterieType[]>([]);
  const [airStaticLocations, setAirStaticLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Charger les sites
  const loadSites = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getSites();
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      setSites(response.data || []);
    } catch (error: any) {
      setError(`Erreur lors du chargement des sites: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Charger les types de bactéries
  const loadBacteriesTypes = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getBacteriaTypes();
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      setBacteriesTypes(response.data || []);
    } catch (error: any) {
      setError(`Erreur lors du chargement des bactéries: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Charger les lieux Air Statique
  const loadAirStaticLocations = async () => {
    try {
      const response = await apiClient.getAirStaticLocations();
      
      if (response.error) {
        console.log('⚠️ Table air_static_locations non disponible:', response.error);
        setAirStaticLocations([]);
        return;
      }

      console.log('🔍 DEBUG - Lieux Air Statique:', response.data);
      console.log('🔍 DEBUG - Nombre de lieux:', response.data?.length);
      setAirStaticLocations(response.data || []);
    } catch (error: any) {
      console.error('Erreur lors du chargement des lieux Air Statique:', error);
      setAirStaticLocations([]);
    }
  };

  // Charger les produits depuis product_thresholds uniquement
  const loadProducts = async () => {
    try {
      setLoading(true);
      
      // Charger les produits depuis product_thresholds
      const response = await apiClient.getProductThresholds();
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      const thresholdsData = response.data || [];
      console.log('🔍 DEBUG - Données product_thresholds:', thresholdsData);
      console.log('🔍 DEBUG - Nombre de lignes produits:', thresholdsData?.length);

      // Grouper les produits par (site + product_brand) pour éviter les doublons
      const uniqueProducts = new Map();
      
      thresholdsData.forEach(threshold => {
        const key = `${threshold.site}_${threshold.product_brand}`;
        
        if (!uniqueProducts.has(key)) {
          uniqueProducts.set(key, {
            id: threshold.id,
            site: threshold.site,
            product_brand: threshold.product_brand,
            type: 'product',
            thresholds: []
          });
        }
        
        // Ajouter le seuil à ce produit
        uniqueProducts.get(key).thresholds.push(threshold);
      });

      const productsArray = Array.from(uniqueProducts.values());
      console.log('🔍 DEBUG - Produits uniques:', productsArray);
      console.log('🔍 DEBUG - Nombre de produits:', productsArray.length);

      // Debug spécifique pour "Aliments Sante (AS)"
      const alimentSanteProduct = productsArray.find(p => p.product_brand === 'Aliments Sante (AS)');
      if (alimentSanteProduct) {
        console.log('🥗 DEBUG - Aliments Sante (AS) trouvé:', alimentSanteProduct);
        console.log('🥗 DEBUG - Nombre de seuils:', alimentSanteProduct.thresholds?.length);
        console.log('🥗 DEBUG - Seuils détaillés:', alimentSanteProduct.thresholds);
        
        const phThresholds = alimentSanteProduct.thresholds?.filter(t => 
          t.parameter_type === 'PH' || 
          t.parameter_type === 'Acidité' ||
          t.parameter_type === 'ph' ||
          t.parameter_type === 'acidité' ||
          t.parameter_type === 'pH' ||
          t.parameter_type === 'ACIDITÉ' ||
          t.parameter_type === 'acidity' ||
          t.parameter_type === 'ACIDITY'
        ) || [];
        
        const bacteriaThresholds = alimentSanteProduct.thresholds?.filter(t => 
          t.parameter_type !== 'PH' && 
          t.parameter_type !== 'Acidité' &&
          t.parameter_type !== 'ph' &&
          t.parameter_type !== 'acidité' &&
          t.parameter_type !== 'pH' &&
          t.parameter_type !== 'ACIDITÉ' &&
          t.parameter_type !== 'acidity' &&
          t.parameter_type !== 'ACIDITY'
        ) || [];
        
        console.log('🥗 DEBUG - Seuils PH/Acidité:', phThresholds);
        console.log('🥗 DEBUG - Bactéries:', bacteriaThresholds);
      } else {
        console.log('❌ DEBUG - Aliments Sante (AS) NON TROUVÉ dans les produits');
      }

      setProducts(productsArray);
    } catch (error: any) {
      setError(`Erreur lors du chargement des produits: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Charger les bactéries d'un produit spécifique
  const loadProductBacteries = async (produitId: string) => {
    try {
      const response = await apiClient.getProductBacteries(produitId);
      
      if (response.error) {
        throw new Error(response.error);
      }
      
      return response.data || [];
    } catch (error: any) {
      console.error(`Erreur lors du chargement des bactéries pour le produit ${produitId}:`, error);
      return [];
    }
  };

  // Créer un nouveau produit avec ses bactéries
  const createProduct = async (productData: any, bacteries: BacterieSelection[]) => {
    try {
      setLoading(true);
      setError(null);

      // 1. Créer le produit
      const response = await apiClient.createProduct({
        site_id: productData.site_id,
        type_produit: productData.type_produit,
        description: productData.description,
        ph_seuil: productData.ph_seuil,
        actif: productData.actif,
        created_by: productData.created_by
      });

      if (response.error) {
        throw new Error(response.error);
      }

      const product = response.data;

      // 2. Créer les relations produit-bactéries
      if (bacteries.length > 0) {
        const bacteriesData = bacteries.map(bacterie => ({
          produit_id: product.id,
          bacterie_id: bacterie.bacterie_id,
          seuil: bacterie.seuil,
          actif: bacterie.actif
        }));

        const bacteriesResponse = await apiClient.createProductBacteries(bacteriesData);
        
        if (bacteriesResponse.error) {
          throw new Error(bacteriesResponse.error);
        }
      }

      // 3. Recharger les produits
      await loadProducts();

      return product;
    } catch (error: any) {
      setError(`Erreur lors de la création du produit: ${error.message}`);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour un produit
  const updateProduct = async (id: string, productData: any, bacteries: BacterieSelection[]) => {
    try {
      setLoading(true);
      setError(null);

      // 1. Mettre à jour le produit
      const response = await apiClient.updateProduct(id, {
        nom: productData.nom,
        type_produit: productData.type_produit,
        description: productData.description,
        ph_seuil: productData.ph_seuil,
        actif: productData.actif,
        updated_by: productData.updated_by,
        updated_at: new Date().toISOString()
      });

      if (response.error) {
        throw new Error(response.error);
      }

      // 2. Supprimer les anciennes relations bactéries
      const deleteResponse = await apiClient.deleteProductBacteries(id);
      
      if (deleteResponse.error) {
        throw new Error(deleteResponse.error);
      }

      // 3. Créer les nouvelles relations bactéries
      if (bacteries.length > 0) {
        const bacteriesData = bacteries.map(bacterie => ({
          produit_id: id,
          bacterie_id: bacterie.bacterie_id,
          seuil: bacterie.seuil,
          actif: bacterie.actif
        }));

        const bacteriesResponse = await apiClient.createProductBacteries(bacteriesData);
        
        if (bacteriesResponse.error) {
          throw new Error(bacteriesResponse.error);
        }
      }

      // 4. Recharger les produits
      await loadProducts();

    } catch (error: any) {
      setError(`Erreur lors de la mise à jour du produit: ${error.message}`);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un produit
  const deleteProduct = async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      // Supprimer les relations bactéries d'abord (CASCADE)
      const bacteriesResponse = await apiClient.deleteProductBacteries(id);
      
      if (bacteriesResponse.error) {
        throw new Error(bacteriesResponse.error);
      }

      // Supprimer le produit
      const response = await apiClient.deleteProduct(id);
      
      if (response.error) {
        throw new Error(response.error);
      }

      // Recharger les produits
      await loadProducts();

    } catch (error: any) {
      setError(`Erreur lors de la suppression du produit: ${error.message}`);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Charger les données initiales
  useEffect(() => {
    loadSites();
    loadBacteriesTypes();
    loadProducts();
    loadAirStaticLocations();
  }, []);

  return {
    products,
    sites,
    bacteriesTypes,
    airStaticLocations,
    loading,
    error,
    loadProducts,
    loadSites,
    loadBacteriesTypes,
    loadAirStaticLocations,
    loadProductBacteries,
    createProduct,
    updateProduct,
    deleteProduct
  };
};
