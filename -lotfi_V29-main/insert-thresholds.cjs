const { createClient } = require('@supabase/supabase-js');

// Configuration Supabase
const SUPABASE_URL = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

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
    
    // GYMA 0% : 4.8 < pH (donc pH doit être supérieur à 4.8)
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'GYMA 0%',
      parameter_type: 'pH',
      min_value: 4.8,
      max_value: null,
      comparison_operator: '>'
    },
    
    // Grand Frais : 7 < pH (donc pH doit être supérieur à 7)
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Grand Frais',
      parameter_type: 'pH',
      min_value: 7,
      max_value: null,
      comparison_operator: '>'
    },
    
    // Aliments Sante (AS) : 7 < pH (donc pH doit être supérieur à 7)
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Aliments Sante (AS)',
      parameter_type: 'pH',
      min_value: 7,
      max_value: null,
      comparison_operator: '>'
    },
    
    // Crème Dessert Collet : 7 < pH (donc pH doit être supérieur à 7)
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Créme Dessert Collet',
      parameter_type: 'pH',
      min_value: 7,
      max_value: null,
      comparison_operator: '>'
    },
    
    // Dessert végétal non fermenté : 7.20 < pH (donc pH doit être supérieur à 7.20)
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
  console.log('🗑️ Suppression des anciennes données...');
  const { error: deleteError } = await supabase
    .from('product_thresholds')
    .delete()
    .eq('site', 'Laiterie Collet (R1)');

  if (deleteError) {
    console.error('⚠️ Erreur lors de la suppression des anciennes données:', deleteError);
  } else {
    console.log('✅ Anciennes données supprimées');
  }

  // Insérer les nouvelles données
  console.log('📥 Insertion des nouveaux seuils...');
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
  console.log('🏗️ === INSERTION DES SEUILS DANS SUPABASE ===');
  console.log('⚠️ IMPORTANT: Assurez-vous que la table "product_thresholds" existe dans Supabase');
  console.log('   Exécutez le fichier create-thresholds-table.sql dans l\'éditeur SQL de Supabase\n');
  
  try {
    // Vérifier si la table existe
    console.log('🔍 Vérification de l\'existence de la table...');
    const { error: checkError } = await supabase
      .from('product_thresholds')
      .select('count')
      .limit(1);

    if (checkError) {
      console.error('❌ La table "product_thresholds" n\'existe pas encore!');
      console.log('📋 Pour créer la table, exécutez ces étapes:');
      console.log('   1. Allez sur https://supabase.com');
      console.log('   2. Ouvrez votre projet');
      console.log('   3. Allez dans "SQL Editor"');
      console.log('   4. Copiez/collez le contenu du fichier "create-thresholds-table.sql"');
      console.log('   5. Cliquez sur "Run"');
      console.log('   6. Relancez ce script\n');
      return;
    }

    console.log('✅ Table trouvée, début de l\'insertion...\n');

    // Insérer les données
    const dataInserted = await insertThresholdData();
    if (!dataInserted) return;

    // Vérifier les données
    await verifyData();

    console.log('\n🎉 === INSERTION TERMINÉE AVEC SUCCÈS ===');
    
  } catch (error) {
    console.error('💥 Erreur générale:', error);
  }
}

// Exécuter le script
main(); 