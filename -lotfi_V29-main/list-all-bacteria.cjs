const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://yteaqzqfifgmgtwrwpqs.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0ZWFxenFmaWZnbWd0d3J3cHFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQzNTcxMDcsImV4cCI6MjA0OTkzMzEwN30.KuFkjJsF3nnlU9A2-OmOGNsS0kUaOtlOJv1EkLVyMyw';
const supabase = createClient(supabaseUrl, supabaseKey);

async function listAllBacteria() {
  console.log('🦠 LISTE DE TOUTES LES BACTÉRIES UTILISÉES');
  console.log('=========================================');
  
  try {
    // 1. Récupérer toutes les bactéries distinctes de form_bacteria_selections
    console.log('📋 Récupération de toutes les bactéries sélectionnées...');
    
    const { data: bacteriaSelections, error } = await supabase
      .from('form_bacteria_selections')
      .select('bacteria_name')
      .order('bacteria_name');
    
    if (error) {
      console.error('❌ Erreur:', error);
      return;
    }
    
    // Créer une liste unique des noms de bactéries
    const uniqueBacteria = [...new Set(bacteriaSelections.map(item => item.bacteria_name))];
    
    console.log(`\n📊 TOTAL: ${uniqueBacteria.length} bactéries différentes trouvées`);
    console.log('==========================================');
    
    uniqueBacteria.forEach((bacteria, index) => {
      console.log(`${(index + 1).toString().padStart(2)}. ${bacteria}`);
    });
    
    console.log('\n🔍 ANALYSE DU MAPPING NÉCESSAIRE:');
    console.log('=================================');
    
    // Mapping actuel (ce qui existe)
    const currentMapping = {
      'Entérobactéries': 'enterobacteria_count',
      'Levures/Moisissures': 'yeast_mold_count',
      'Listeria': 'listeria_count',
      'Coliformes totaux': 'coliforms_count',
      'Staphylocoques': 'staphylococcus_count'
    };
    
    console.log('✅ Colonnes EXISTANTES dans la DB:');
    Object.entries(currentMapping).forEach(([bacteria, field]) => {
      if (uniqueBacteria.includes(bacteria)) {
        console.log(`   ${bacteria.padEnd(30)} → ${field}`);
      }
    });
    
    console.log('\n🆕 Colonnes à CRÉER:');
    const needNewColumns = uniqueBacteria.filter(bacteria => !currentMapping[bacteria]);
    
    if (needNewColumns.length === 0) {
      console.log('   ✅ Aucune nouvelle colonne nécessaire !');
    } else {
      needNewColumns.forEach(bacteria => {
        // Générer un nom de colonne basé sur le nom de la bactérie
        const columnName = bacteria
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '_')
          .replace(/_+/g, '_')
          .replace(/^_|_$/g, '') + '_count';
        
        console.log(`   ${bacteria.padEnd(30)} → ${columnName} (NOUVEAU)`);
      });
      
      console.log('\n📝 COMMANDES SQL POUR SUPABASE:');
      console.log('===============================');
      needNewColumns.forEach(bacteria => {
        const columnName = bacteria
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '_')
          .replace(/_+/g, '_')
          .replace(/^_|_$/g, '') + '_count';
        
        console.log(`ALTER TABLE samples ADD COLUMN IF NOT EXISTS ${columnName} INTEGER;`);
      });
    }
    
    console.log('\n💡 PROCHAINES ÉTAPES:');
    console.log('====================');
    console.log('1. Ajouter les colonnes ci-dessus dans Supabase');
    console.log('2. Mettre à jour le mapping dans ReadingResultsPage.tsx');
    console.log('3. Tester la saisie de toutes les bactéries');
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

listAllBacteria(); 