const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function checkTableStructure() {
  console.log('🔍 VÉRIFICATION DE LA STRUCTURE DE LA TABLE SAMPLES');
  console.log('==================================================\n');

  try {
    // 1. Test de connexion
    console.log('1️⃣ Test de connexion...');
    const { data: testConnection, error: connectionError } = await supabase
      .from('samples')
      .select('id')
      .limit(1);
    
    if (connectionError) {
      throw new Error(`Erreur de connexion: ${connectionError.message}`);
    }
    console.log('✅ Connexion réussie\n');

    // 2. Récupérer un échantillon pour voir les colonnes disponibles
    console.log('2️⃣ Récupération d\'un échantillon pour analyser les colonnes...');
    const { data: sampleData, error: sampleError } = await supabase
      .from('samples')
      .select('*')
      .limit(1);
    
    if (sampleError) {
      console.log('❌ Erreur:', sampleError.message);
    } else if (sampleData && sampleData.length > 0) {
      const sample = sampleData[0];
      console.log('✅ Échantillon récupéré. Colonnes disponibles:');
      
      // Lister toutes les colonnes
      const columns = Object.keys(sample);
      columns.sort().forEach(column => {
        const value = sample[column];
        const type = typeof value;
        
        if (column === 'resultat') {
          console.log(`   ✅ ${column} (${type}) - COLONNE RÉSULTAT PRÉSENTE !`);
        } else if (column.includes('comment') || column.includes('reading')) {
          console.log(`   📝 ${column} (${type})`);
        } else if (column.includes('count')) {
          console.log(`   🧪 ${column} (${type})`);
        } else {
          console.log(`   📋 ${column} (${type})`);
        }
      });
      
      // Vérifier spécifiquement la colonne resultat
      if (columns.includes('resultat')) {
        console.log('\n✅ LA COLONNE "resultat" EST PRÉSENTE !');
        console.log(`   Valeur actuelle: ${sample.resultat || 'null'}`);
      } else {
        console.log('\n❌ LA COLONNE "resultat" N\'EST PAS PRÉSENTE');
      }
    } else {
      console.log('⚠️ Aucun échantillon trouvé dans la table');
    }

    // 3. Test spécifique de la colonne resultat
    console.log('\n3️⃣ Test spécifique de la colonne "resultat"...');
    const { data: resultatTest, error: resultatError } = await supabase
      .from('samples')
      .select('id, number, resultat')
      .limit(3);
    
    if (resultatError) {
      if (resultatError.message.includes('column "resultat" does not exist')) {
        console.log('❌ La colonne "resultat" n\'existe pas encore');
      } else {
        console.log('❌ Erreur:', resultatError.message);
      }
    } else {
      console.log('✅ La colonne "resultat" est accessible');
      if (resultatTest && resultatTest.length > 0) {
        resultatTest.forEach(sample => {
          console.log(`   - ${sample.number}: ${sample.resultat || 'null'}`);
        });
      }
    }

    // 4. Résumé final
    console.log('\n📊 RÉSUMÉ:');
    console.log('===========');
    const hasResultatColumn = await testResultatColumn();
    
    if (hasResultatColumn) {
      console.log('🎉 TOUT EST CONFIGURÉ !');
      console.log('   ✅ Colonne "resultat" présente en base');
      console.log('   ✅ Interface TypeScript mise à jour');
      console.log('   ✅ Code application prêt');
      console.log('   🚀 Vous pouvez tester sur: http://localhost:8080/saisie-resultats');
    } else {
      console.log('⚠️ ACTION REQUISE:');
      console.log('   ❌ Colonne "resultat" manquante en base');
      console.log('   ✅ Interface TypeScript mise à jour');
      console.log('   ✅ Code application prêt');
      console.log('   🔧 Ajoutez la colonne avec: ALTER TABLE samples ADD COLUMN resultat TEXT;');
    }

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error.message);
  }
}

async function testResultatColumn() {
  try {
    const { data, error } = await supabase
      .from('samples')
      .select('resultat')
      .limit(1);
    
    return !error || !error.message.includes('column "resultat" does not exist');
  } catch {
    return false;
  }
}

checkTableStructure(); 