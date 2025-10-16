const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function checkSupabaseSchema() {
  console.log('🔍 VÉRIFICATION DU SCHÉMA SUPABASE\n');
  
  try {
    // Vérifier les colonnes essentielles
    console.log('1️⃣ Test des colonnes de base...');
    const { data: baseTest, error: baseError } = await supabase
      .from('samples')
      .select('id, number, product, ph, status')
      .limit(1);
    
    if (baseError) {
      console.log('❌ Erreur colonnes de base:', baseError.message);
      return;
    }
    console.log('✅ Colonnes de base OK\n');
    
    // Vérifier les colonnes spécifiques ajoutées
    console.log('2️⃣ Test des colonnes ajoutées...');
    const { data: specialTest, error: specialError } = await supabase
      .from('samples')
      .select('lab_comment, of_value, acidity')
      .limit(1);
    
    if (specialError) {
      console.log('❌ ERREUR colonnes spéciales:', specialError.message);
      console.log('🚨 MIGRATION REQUISE ! Exécutez ces commandes SQL dans Supabase:');
      console.log('');
      console.log('ALTER TABLE samples ADD COLUMN IF NOT EXISTS lab_comment TEXT NULL;');
      console.log('ALTER TABLE samples ADD COLUMN IF NOT EXISTS of_value TEXT NULL;');
      console.log('ALTER TABLE samples ADD COLUMN IF NOT EXISTS acidity TEXT NULL;');
      console.log('');
    } else {
      console.log('✅ Colonnes spéciales OK\n');
    }
    
    // Vérifier les colonnes de microbiologie
    console.log('3️⃣ Test des colonnes microbiologie...');
    const { data: microTest, error: microError } = await supabase
      .from('samples')
      .select('enterobacteria_count, yeast_mold_count, reading_comments, reading_technician')
      .limit(1);
    
    if (microError) {
      console.log('❌ ERREUR colonnes microbiologie:', microError.message);
      console.log('🚨 MIGRATION REQUISE ! Exécutez ces commandes SQL dans Supabase:');
      console.log('');
      console.log('ALTER TABLE samples ADD COLUMN IF NOT EXISTS enterobacteria_count INTEGER NULL;');
      console.log('ALTER TABLE samples ADD COLUMN IF NOT EXISTS yeast_mold_count INTEGER NULL;');
      console.log('ALTER TABLE samples ADD COLUMN IF NOT EXISTS reading_comments TEXT NULL;');
      console.log('ALTER TABLE samples ADD COLUMN IF NOT EXISTS reading_technician TEXT NULL;');
      console.log('');
    } else {
      console.log('✅ Colonnes microbiologie OK\n');
    }
    
    // Test d'insertion complète
    console.log('4️⃣ Test d\'insertion complète...');
    const testSample = {
      number: 'TEST-SCHEMA-' + Date.now(),
      product: 'Test Product',
      ready_time: '10:00',
      fabrication: '2025-01-24',
      dlc: '2025-01-31',
      smell: 'C',
      texture: 'C',
      taste: 'C',
      aspect: 'C',
      ph: '7.2',
      of_value: '5.8',
      acidity: '0.15',
      lab_comment: 'Test commentaire complet',
      status: 'analyses_en_cours'
    };
    
    const { data: insertData, error: insertError } = await supabase
      .from('samples')
      .insert(testSample)
      .select();
    
    if (insertError) {
      console.log('❌ ERREUR insertion test:', insertError.message);
    } else {
      console.log('✅ Insertion test réussie');
      
      // Nettoyage du test
      await supabase
        .from('samples')
        .delete()
        .eq('number', testSample.number);
      console.log('✅ Nettoyage effectué\n');
    }
    
    console.log('🎯 RÉSUMÉ:');
    console.log('- Si TOUTES les vérifications sont ✅, votre base est prête');
    console.log('- Si vous voyez ❌, exécutez les commandes SQL affichées dans Supabase Dashboard');
    console.log('- Application disponible sur: http://localhost:8080/');
    
  } catch (error) {
    console.log('❌ Erreur générale:', error.message);
  }
}

checkSupabaseSchema(); 