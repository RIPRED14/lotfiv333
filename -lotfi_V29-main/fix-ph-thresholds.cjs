const { createClient } = require('@supabase/supabase-js');

// Configuration Supabase
const SUPABASE_URL = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function fixPhThresholds() {
  console.log('🔧 CORRECTION DES SEUILS DE pH - NOUVELLES SPÉCIFICATIONS');
  console.log('');
  
  console.log('📋 Nouveaux seuils à appliquer:');
  console.log('• GYMA 0% : pH ≤ 4.80 (conforme si ≤ 4.80)');
  console.log('• Grand Frais : pH ≤ 7.00 (conforme si ≤ 7.00)');
  console.log('• Aliments Sante (AS) : pH ≤ 7.00 (conforme si ≤ 7.00)');
  console.log('• Crème Dessert Collet : pH ≤ 7.00 (conforme si ≤ 7.00)');
  console.log('• Dessert végétal non fermenté : pH ≤ 7.20 (conforme si ≤ 7.20)');
  console.log('');

  const correctedThresholds = [
    // Fromage pasteurises (FP) : reste entre 4.1 et 4.8
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Fromage pasteurises (FP)',
      parameter_type: 'pH',
      min_value: 4.1,
      max_value: 4.8,
      comparison_operator: 'between'
    },
    
    // LAIT : Acidité < 18 (pas de changement)
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'LAIT',
      parameter_type: 'acidity',
      min_value: null,
      max_value: 18,
      comparison_operator: '<'
    },
    
    // GYMA 0% : pH ≤ 4.80 (CORRIGÉ)
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'GYMA 0%',
      parameter_type: 'pH',
      min_value: null,
      max_value: 4.80,
      comparison_operator: '<='
    },
    
    // Grand Frais : pH ≤ 7.00 (CORRIGÉ)
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Grand Frais',
      parameter_type: 'pH',
      min_value: null,
      max_value: 7.00,
      comparison_operator: '<='
    },
    
    // Aliments Sante (AS) : pH ≤ 7.00 (CORRIGÉ)
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Aliments Sante (AS)',
      parameter_type: 'pH',
      min_value: null,
      max_value: 7.00,
      comparison_operator: '<='
    },
    
    // Crème Dessert Collet : pH ≤ 7.00 (CORRIGÉ)
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Créme Dessert Collet',
      parameter_type: 'pH',
      min_value: null,
      max_value: 7.00,
      comparison_operator: '<='
    },
    
    // Dessert végétal non fermenté : pH ≤ 7.20 (CORRIGÉ)
    {
      site: 'Laiterie Collet (R1)',
      product_brand: 'Dessert végétal non fermenté',
      parameter_type: 'pH',
      min_value: null,
      max_value: 7.20,
      comparison_operator: '<='
    }
  ];

  try {
    // 1. Supprimer les anciens seuils
    console.log('🗑️ Suppression des anciens seuils...');
    const { error: deleteError } = await supabase
      .from('product_thresholds')
      .delete()
      .eq('site', 'Laiterie Collet (R1)');

    if (deleteError) {
      console.error('❌ Erreur lors de la suppression:', deleteError);
      return;
    }
    console.log('✅ Anciens seuils supprimés');

    // 2. Insérer les nouveaux seuils corrigés
    console.log('📥 Insertion des nouveaux seuils corrigés...');
    const { data, error } = await supabase
      .from('product_thresholds')
      .insert(correctedThresholds);

    if (error) {
      console.error('❌ Erreur lors de l\'insertion:', error);
      return;
    }

    console.log('✅ Nouveaux seuils insérés avec succès!');
    console.log('');

    // 3. Vérification des données insérées
    console.log('🔍 Vérification des seuils dans la base...');
    const { data: verification, error: verifyError } = await supabase
      .from('product_thresholds')
      .select('*')
      .eq('site', 'Laiterie Collet (R1)')
      .order('product_brand');

    if (verifyError) {
      console.error('❌ Erreur lors de la vérification:', verifyError);
      return;
    }

    console.log('📊 Seuils actuels dans la base de données:');
    verification.forEach(threshold => {
      if (threshold.parameter_type === 'pH') {
        console.log(`• ${threshold.product_brand}: pH ${threshold.comparison_operator} ${threshold.max_value || threshold.min_value}`);
      } else {
        console.log(`• ${threshold.product_brand}: ${threshold.parameter_type} ${threshold.comparison_operator} ${threshold.max_value || threshold.min_value}`);
      }
    });

    console.log('');
    console.log('🎯 CORRECTION TERMINÉE AVEC SUCCÈS!');
    console.log('');
    console.log('📝 Les nouveaux seuils sont maintenant:');
    console.log('✅ GYMA 0% : pH ≤ 4.80 (vert si ≤ 4.80)');
    console.log('✅ Grand Frais : pH ≤ 7.00 (vert si ≤ 7.00)');
    console.log('✅ Aliments Sante (AS) : pH ≤ 7.00 (vert si ≤ 7.00)');
    console.log('✅ Crème Dessert Collet : pH ≤ 7.00 (vert si ≤ 7.00)');
    console.log('✅ Dessert végétal non fermenté : pH ≤ 7.20 (vert si ≤ 7.20)');
    console.log('');
    console.log('🌐 Vous pouvez maintenant tester l\'application sur:');
    console.log('   http://localhost:8080/');

  } catch (error) {
    console.error('❌ Erreur générale:', error);
  }
}

// Exécuter la correction
fixPhThresholds(); 