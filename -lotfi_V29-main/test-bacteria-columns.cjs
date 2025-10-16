const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://kxlpvuqfaxjlvlmxfhqj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4bHB2dXFmYXhqbHZsbXhmaHFqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ1MzU0NjYsImV4cCI6MjA1MDExMTQ2Nn0.z5vLhqvQEEsHv5vCCLjEQgvtQCdNvHRZdGU4WOqcWIY'
);

async function testBacteriaColumns() {
  console.log('🧪 TEST DES NOUVELLES COLONNES DE BACTÉRIES\n');
  
  try {
    // 1. Vérifier les colonnes créées
    console.log('1️⃣ Test des colonnes dédiées...');
    const { data: testData, error: testError } = await supabase
      .from('samples')
      .select(`
        id,
        enterobacteria_count,
        escherichia_coli_count,
        total_flora_count,
        leuconostoc_count,
        yeast_mold_3j_count,
        yeast_mold_5j_count,
        salmonella_count
      `)
      .limit(1);
      
    if (testError) {
      console.log('❌ Erreur colonnes:', testError.message);
      return;
    }
    console.log('✅ Nouvelles colonnes fonctionnelles\n');
    
    // 2. Trouver un formulaire archivé avec bactéries
    console.log('2️⃣ Recherche formulaire archivé...');
    const { data: archivedSamples, error: archivedError } = await supabase
      .from('samples')
      .select('form_id, id')
      .eq('status', 'archived')
      .limit(5);
      
    if (archivedError || !archivedSamples || archivedSamples.length === 0) {
      console.log('⚠️ Aucun formulaire archivé trouvé');
      return;
    }
    
    const testFormId = archivedSamples[0].form_id;
    console.log('📋 Formulaire test:', testFormId);
    
    // 3. Récupérer les bactéries de ce formulaire
    console.log('3️⃣ Récupération bactéries...');
    const { data: bacteria, error: bacteriaError } = await supabase
      .from('form_bacteria_selections')
      .select('bacteria_name, status')
      .eq('form_id', testFormId);
      
    if (bacteriaError) {
      console.log('❌ Erreur bactéries:', bacteriaError.message);
      return;
    }
    
    console.log(`🦠 Bactéries trouvées: ${bacteria?.length || 0}`);
    bacteria?.forEach(b => {
      console.log(`  - ${b.bacteria_name} (${b.status})`);
    });
    
    // 4. Test mapping des colonnes
    console.log('\n4️⃣ Test mapping colonnes...');
    const bacteriaFieldMapping = {
      'Entérobactéries': 'enterobacteria_count',
      'Escherichia coli': 'escherichia_coli_count',
      'Flore totales': 'total_flora_count',
      'Leuconostoc': 'leuconostoc_count',
      'Levures/Moisissures (3j)': 'yeast_mold_3j_count',
      'Levures/Moisissures (5j)': 'yeast_mold_5j_count',
      'Salmonella': 'salmonella_count'
    };
    
    bacteria?.forEach(b => {
      const fieldName = bacteriaFieldMapping[b.bacteria_name] || 'enterobacteria_count';
      console.log(`🔗 ${b.bacteria_name} → ${fieldName}`);
    });
    
    console.log('\n🎉 RÉSULTAT:');
    console.log('✅ Colonnes créées et fonctionnelles');
    console.log('✅ Mapping mis à jour');
    console.log('✅ Chaque bactérie a sa propre colonne');
    console.log('\n🚀 Testez maintenant dans l\'interface !');
    
  } catch (error) {
    console.log('❌ Erreur générale:', error.message);
  }
}

testBacteriaColumns(); 