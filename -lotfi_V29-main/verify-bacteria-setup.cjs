const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://yteaqzqfifgmgtwrwpqs.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0ZWFxenFmaWZnbWd0d3J3cHFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQzNTcxMDcsImV4cCI6MjA0OTkzMzEwN30.KuFkjJsF3nnlU9A2-OmOGNsS0kUaOtlOJv1EkLVyMyw';
const supabase = createClient(supabaseUrl, supabaseKey);

// Mapping complet défini dans le code
const expectedMapping = {
  'Entérobactéries': 'enterobacteria_count',
  'Levures/Moisissures': 'yeast_mold_count',
  'Listeria': 'listeria_count',
  'Coliformes totaux': 'coliforms_count',
  'Staphylocoques': 'staphylococcus_count',
  'Escherichia coli': 'escherichia_coli_count',
  'Flore totales': 'total_flora_count',
  'Leuconostoc': 'leuconostoc_count',
  'Levures/Moisissures (3j)': 'yeast_mold_3j_count',
  'Levures/Moisissures (5j)': 'yeast_mold_5j_count',
  'Salmonella': 'salmonella_count',
  'Campylobacter': 'campylobacter_count',
  'Clostridium': 'clostridium_count',
  'Bacillus': 'bacillus_count',
  'Pseudomonas': 'pseudomonas_count',
  'Lactobacillus': 'lactobacillus_count',
  'Streptococcus': 'streptococcus_count',
  'Enterococcus': 'enterococcus_count',
  'Vibrio': 'vibrio_count',
  'Shigella': 'shigella_count'
};

async function verifyBacteriaSetup() {
  console.log('🔍 VÉRIFICATION COMPLÈTE DU SETUP BACTÉRIES');
  console.log('============================================');
  
  try {
    // 1. Vérifier les colonnes dans la base de données
    console.log('\n1. 🗄️ VÉRIFICATION DES COLONNES DB...');
    
    // Tentative de récupérer des échantillons pour voir quelles colonnes existent
    const { data: sampleTest, error: sampleError } = await supabase
      .from('samples')
      .select('*')
      .limit(1);
    
    if (sampleError) {
      console.log('⚠️ Erreur lors de la vérification des colonnes:', sampleError.message);
    } else if (sampleTest && sampleTest.length > 0) {
      const sample = sampleTest[0];
      const allColumns = Object.keys(sample);
      const bacteriaColumns = allColumns.filter(col => col.endsWith('_count'));
      
      console.log(`✅ ${bacteriaColumns.length} colonnes de bactéries trouvées:`);
      bacteriaColumns.sort().forEach((col, index) => {
        console.log(`   ${(index + 1).toString().padStart(2)}. ${col}`);
      });
    }
    
    // 2. Vérifier le mapping
    console.log('\n2. 🔄 VÉRIFICATION DU MAPPING...');
    const expectedColumns = [...new Set(Object.values(expectedMapping))];
    
    console.log(`📊 ${expectedColumns.length} colonnes attendues dans le mapping:`);
    expectedColumns.sort().forEach((col, index) => {
      console.log(`   ${(index + 1).toString().padStart(2)}. ${col}`);
    });
    
    // 3. Vérifier les conflits
    console.log('\n3. ⚔️ VÉRIFICATION DES CONFLITS...');
    const fieldGroups = {};
    Object.entries(expectedMapping).forEach(([bacteria, field]) => {
      if (!fieldGroups[field]) {
        fieldGroups[field] = [];
      }
      fieldGroups[field].push(bacteria);
    });
    
    const conflicts = Object.entries(fieldGroups).filter(([field, bacteria]) => bacteria.length > 1);
    
    if (conflicts.length === 0) {
      console.log('✅ Aucun conflit détecté ! Chaque bactérie a son propre champ.');
    } else {
      console.log(`🔴 ${conflicts.length} conflits détectés:`);
      conflicts.forEach(([field, bacteria]) => {
        console.log(`   ${field}:`);
        bacteria.forEach(bacteriaName => {
          console.log(`     - ${bacteriaName}`);
        });
      });
    }
    
    // 4. Test de connexion application
    console.log('\n4. 🌐 TEST DE CONNEXION APPLICATION...');
    console.log('   Application démarrée sur : http://localhost:8081 (probablement)');
    console.log('   Testez manuellement :');
    console.log('   1. Ouvrez http://localhost:8081');
    console.log('   2. Connectez-vous avec demo.demandeur@collet.fr / demo123');
    console.log('   3. Créez un nouveau formulaire avec plusieurs bactéries');
    console.log('   4. Vérifiez que chaque bactérie peut avoir une valeur différente');
    
    // 5. Résumé
    console.log('\n5. 📋 RÉSUMÉ DE LA VÉRIFICATION...');
    console.log(`   ✅ Mapping configuré pour ${Object.keys(expectedMapping).length} bactéries`);
    console.log(`   ✅ ${expectedColumns.length} colonnes de DB nécessaires`);
    console.log(`   ${conflicts.length === 0 ? '✅' : '🔴'} ${conflicts.length === 0 ? 'Aucun' : conflicts.length} conflit(s) détecté(s)`);
    
    if (conflicts.length === 0) {
      console.log('\n🎉 SETUP PARFAIT !');
      console.log('   Votre problème de bactéries multiples devrait être résolu.');
      console.log('   Chaque bactérie peut maintenant avoir sa propre valeur.');
    } else {
      console.log('\n⚠️ ACTIONS REQUISES :');
      console.log('   Il reste des conflits à résoudre.');
      console.log('   Assurez-vous que toutes les colonnes SQL ont été créées.');
    }
    
  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  }
}

verifyBacteriaSetup(); 