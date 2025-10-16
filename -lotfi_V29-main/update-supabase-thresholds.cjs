const { createClient } = require('@supabase/supabase-js');

// Configuration Supabase
const SUPABASE_URL = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function createThresholdsTable() {
  console.log('🚀 Création de la table product_thresholds...');
  
  // SQL pour créer la table des seuils
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS product_thresholds (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      site VARCHAR(255) NOT NULL,
      product_brand VARCHAR(255) NOT NULL,
      parameter_type VARCHAR(50) NOT NULL, -- 'pH' ou 'acidity'
      min_value DECIMAL(10,2),
      max_value DECIMAL(10,2),
      comparison_operator VARCHAR(10), -- '<', '>', '<=', '>=', 'between'
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
      UNIQUE(site, product_brand, parameter_type)
    );

    -- Index pour améliorer les performances
    CREATE INDEX IF NOT EXISTS idx_product_thresholds_site_brand 
    ON product_thresholds(site, product_brand);

    -- Enable RLS (Row Level Security)
    ALTER TABLE product_thresholds ENABLE ROW LEVEL SECURITY;

    -- Politique RLS : permettre la lecture pour tous les utilisateurs authentifiés
    CREATE POLICY IF NOT EXISTS "Allow read access for authenticated users" 
    ON product_thresholds FOR SELECT 
    TO authenticated 
    USING (true);

    -- Politique RLS : permettre l'écriture pour tous les utilisateurs authentifiés
    CREATE POLICY IF NOT EXISTS "Allow insert/update for authenticated users" 
    ON product_thresholds FOR ALL 
    TO authenticated 
    USING (true)
    WITH CHECK (true);
  `;

  const { data, error } = await supabase.rpc('exec_sql', { 
    sql: createTableSQL 
  });

  if (error) {
    console.error('❌ Erreur lors de la création de la table:', error);
    return false;
  } else {
    console.log('✅ Table product_thresholds créée avec succès');
    return true;
  }
}

async function insertThresholdData() {
  console.log('📊 Insertion des données de seuils pour Laiterie Collet (R1)...');

  const thresholds = [
    // Fromage pasteurises (FP) : 4.1 < pH < 4.8
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Fromage pasteurises (FP)',
      parameter_type: 'pH',
      min_value: 4.1,
      max_value: 4.8,
      comparison_operator: 'between'
    },
    
    // LAIT : Acidité < 18
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'LAIT',
      parameter_type: 'acidity',
      min_value: null,
      max_value: 18,
      comparison_operator: '<'
    },
    
    // GYMA 0% : pH > 4.8
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'GYMA 0%',
      parameter_type: 'pH',
      min_value: 4.8,
      max_value: null,
      comparison_operator: '>'
    },
    
    // Grand Frais : pH > 7
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Grand Frais',
      parameter_type: 'pH',
      min_value: 7,
      max_value: null,
      comparison_operator: '>'
    },
    
    // Aliments Sante (AS) : pH > 7
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Aliments Sante (AS)',
      parameter_type: 'pH',
      min_value: 7,
      max_value: null,
      comparison_operator: '>'
    },
    
    // Crème Dessert Collet : pH > 7
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Créme Dessert Collet',
      parameter_type: 'pH',
      min_value: 7,
      max_value: null,
      comparison_operator: '>'
    },
    
    // Dessert végétal non fermenté : pH > 7.20
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Dessert végétal non fermenté',
      parameter_type: 'pH',
      min_value: 7.20,
      max_value: null,
      comparison_operator: '>'
    }
  ];

  // Supprimer les anciennes données pour ce site
  const { error: deleteError } = await supabase
    .from('product_thresholds')
    .delete()
    .eq('site', 'Laiterie Collet (R1)');

  if (deleteError) {
    console.error('⚠️ Erreur lors de la suppression des anciennes données:', deleteError);
  }

  // Insérer les nouvelles données
  const { data, error } = await supabase
    .from('product_thresholds')
    .insert(thresholds);

  if (error) {
    console.error('❌ Erreur lors de l\'insertion des seuils:', error);
    return false;
  } else {
    console.log('✅ Seuils insérés avec succès:', thresholds.length, 'enregistrements');
    return true;
  }
}

async function verifyData() {
  console.log('🔍 Vérification des données insérées...');
  
  const { data, error } = await supabase
    .from('product_thresholds')
    .select('*')
    .eq('site', 'Laiterie Collet (R1)')
    .order('product_brand', { ascending: true });

  if (error) {
    console.error('❌ Erreur lors de la vérification:', error);
    return;
  }

  console.log('📊 Données trouvées:');
  data.forEach(threshold => {
    const range = threshold.comparison_operator === 'between' 
      ? `${threshold.min_value} à ${threshold.max_value}`
      : threshold.comparison_operator === '>'
        ? `> ${threshold.min_value}`
        : `< ${threshold.max_value}`;
        
    console.log(`  • ${threshold.product_brand}: ${threshold.parameter_type} ${range}`);
  });
}

async function main() {
  console.log('🏗️ === MISE À JOUR SUPABASE - SEUILS PRODUITS ===');
  
  try {
    // 1. Créer la table
    const tableCreated = await createThresholdsTable();
    if (!tableCreated) return;

    // 2. Insérer les données
    const dataInserted = await insertThresholdData();
    if (!dataInserted) return;

    // 3. Vérifier les données
    await verifyData();

    console.log('🎉 === MISE À JOUR TERMINÉE AVEC SUCCÈS ===');
    
  } catch (error) {
    console.error('💥 Erreur générale:', error);
  }
}

// Exécuter le script
main(); 