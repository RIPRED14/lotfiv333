import { useState, useEffect, useRef } from 'react';

// Fonction pour générer une clé localStorage spécifique au formulaire
const getStorageKey = (formId?: string) => {
  return formId ? `lotfiv2-bacteria-selection-${formId}` : 'lotfiv2-bacteria-selection-default';
};

// Fonction pour lire le localStorage spécifique au formulaire
const getStoredSelection = (formId?: string): string[] => {
  try {
    const storageKey = getStorageKey(formId);
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (error) {
    console.warn('Erreur lecture localStorage bacteria selection:', error);
  }
  return [];
};

// Fonction pour sauvegarder dans le localStorage spécifique au formulaire
const saveToStorage = (selection: string[], formId?: string) => {
  try {
    const storageKey = getStorageKey(formId);
    localStorage.setItem(storageKey, JSON.stringify(selection));
    console.log(`💾 Bacteria selection sauvegardée pour ${formId || 'default'}:`, selection);
  } catch (error) {
    console.warn('Erreur sauvegarde localStorage bacteria selection:', error);
  }
};

export function useBacteriaSelection(formId?: string) {
  const [selectedBacteria, setSelectedBacteria] = useState<string[]>([]);
  
  // Références pour éviter les boucles infinies
  const isLoadingFromDB = useRef(false);
  const lastSyncedData = useRef<string[]>([]);
  const isInitialized = useRef(false);
  const currentFormId = useRef(formId);

  // Mettre à jour le formId de référence si il change
  useEffect(() => {
    if (formId !== currentFormId.current) {
      currentFormId.current = formId;
      isInitialized.current = false; // Réinitialiser pour recharger les données
    }
  }, [formId]);

  // Charger depuis localStorage au démarrage (UNE SEULE FOIS par formId)
  useEffect(() => {
    if (!isInitialized.current && formId) {
      const stored = getStoredSelection(formId);
      if (stored.length > 0) {
        console.log(`📂 Chargement bacteria selection depuis localStorage pour ${formId}:`, stored);
        setSelectedBacteria(stored);
        lastSyncedData.current = [...stored];
      } else {
        console.log(`📂 Aucune sélection trouvée pour ${formId}, utilisation sélection vide`);
        setSelectedBacteria([]);
        lastSyncedData.current = [];
      }
      isInitialized.current = true;
    }
  }, [formId]);

  // Sauvegarder dans localStorage quand la sélection change (SAUF si chargement depuis DB)
  useEffect(() => {
    if (isInitialized.current && !isLoadingFromDB.current && selectedBacteria.length >= 0 && formId) {
      // Vérifier si les données ont vraiment changé
      const currentDataStr = JSON.stringify([...selectedBacteria].sort());
      const lastSyncedStr = JSON.stringify([...lastSyncedData.current].sort());
      
      if (currentDataStr !== lastSyncedStr) {
        saveToStorage(selectedBacteria, formId);
        lastSyncedData.current = [...selectedBacteria];
      }
    }
  }, [selectedBacteria, formId]);

  const toggleBacteria = (id: string) => {
    if (isLoadingFromDB.current) return; // Éviter les modifications pendant le chargement DB
    
    setSelectedBacteria(prev => {
      const newSelection = prev.includes(id) 
        ? prev.filter(b => b !== id)
        : [...prev, id];
      console.log(`🦠 Toggle bacteria pour ${formId || 'default'}:`, id, 'New selection:', newSelection);
      return newSelection;
    });
  };

  const addBacteria = (id: string) => {
    if (isLoadingFromDB.current) return;
    
    setSelectedBacteria(prev => {
      if (!prev.includes(id)) {
        const newSelection = [...prev, id];
        console.log(`🦠 Add bacteria pour ${formId || 'default'}:`, id, 'New selection:', newSelection);
        return newSelection;
      }
      return prev;
    });
  };

  const removeBacteria = (id: string) => {
    if (isLoadingFromDB.current) return;
    
    setSelectedBacteria(prev => {
      const newSelection = prev.filter(b => b !== id);
      console.log(`🦠 Remove bacteria pour ${formId || 'default'}:`, id, 'New selection:', newSelection);
      return newSelection;
    });
  };

  const resetToDefaults = () => {
    isLoadingFromDB.current = false;
    setSelectedBacteria([]);
    if (formId) {
      localStorage.removeItem(getStorageKey(formId));
    }
    lastSyncedData.current = [];
    console.log(`🦠 Reset bacteria selection pour ${formId || 'default'}`);
  };

  // Fonction pour définir une sélection complète
  const setBacteriaSelection = (bacteria: string[]) => {
    if (isLoadingFromDB.current) return;
    
    setSelectedBacteria(bacteria);
    console.log(`🦠 Set bacteria selection pour ${formId || 'default'}:`, bacteria);
  };

  // Fonction pour synchroniser avec la base de données (version améliorée)
  const syncBacteriaSelection = (bacteriaFromDB: string[]) => {
    console.log(`🔄 Synchronisation avec la base pour ${formId || 'default'}:`, bacteriaFromDB);
    
    // Vérifier si les données ont vraiment changé
    const currentDataStr = JSON.stringify([...selectedBacteria].sort());
    const newDataStr = JSON.stringify([...bacteriaFromDB].sort());
    
    if (currentDataStr === newDataStr) {
      console.log('✅ Données identiques, pas de synchronisation nécessaire');
      return;
    }
    
    // Marquer qu'on charge depuis la DB pour éviter la sauvegarde localStorage
    isLoadingFromDB.current = true;
    
    // Mettre à jour l'état
    setSelectedBacteria(bacteriaFromDB);
    lastSyncedData.current = [...bacteriaFromDB];
    
    // Sauvegarder dans localStorage après un délai et démarquer le chargement
    setTimeout(() => {
      if (formId) {
        saveToStorage(bacteriaFromDB, formId);
      }
      isLoadingFromDB.current = false;
      console.log(`✅ Synchronisation terminée et sauvegardée pour ${formId || 'default'}`);
    }, 200); // Augmenter le délai pour éviter les conflits
  };

  // Fonction pour vérifier si les données sont synchronisées
  const isDataSynced = () => {
    const currentDataStr = JSON.stringify([...selectedBacteria].sort());
    const lastSyncedStr = JSON.stringify([...lastSyncedData.current].sort());
    return currentDataStr === lastSyncedStr;
  };

  return {
    selectedBacteria,
    toggleBacteria,
    addBacteria,
    removeBacteria,
    resetToDefaults,
    setBacteriaSelection,
    syncBacteriaSelection,
    isDataSynced,
    isLoadingFromDB: isLoadingFromDB.current
  };
} 