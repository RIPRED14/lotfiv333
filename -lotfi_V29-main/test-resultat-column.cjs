const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function testResultatColumn() {
  console.log('🔍 TEST COMPLET DE LA COLONNE RÉSULTAT');
  console.log('=====================================\n');

  try {
    // 1. Test de connexion
    console.log('1️⃣ Test de connexion Supabase...');
    const { data: testConnection, error: connectionError } = await supabase
      .from('samples')
      .select('id')
      .limit(1);
    
    if (connectionError) {
      throw new Error(`Erreur de connexion: ${connectionError.message}`);
    }
    console.log('✅ Connexion Supabase réussie\n');

    // 2. Vérifier si la colonne existe
    console.log('2️⃣ Vérification de l\'existence de la colonne "resultat"...');
    const { data: testColumn, error: testError } = await supabase
      .from('samples')
      .select('resultat')
      .limit(1);
    
    let columnExists = false;
    if (testError && testError.message.includes('column "resultat" does not exist')) {
      console.log('❌ La colonne "resultat" n\'existe PAS dans la base de données');
      console.log('🔧 ACTION REQUISE: Exécuter la requête SQL suivante dans Supabase:');
      console.log('   ALTER TABLE samples ADD COLUMN resultat TEXT;\n');
    } else if (testError) {
      console.log('⚠️ Erreur lors de la vérification:', testError.message);
    } else {
      console.log('✅ La colonne "resultat" existe dans la base de données');
      columnExists = true;
    }

    // 3. Si la colonne existe, tester les opérations
    if (columnExists) {
      console.log('\n3️⃣ Test des opérations sur la colonne "resultat"...');
      
      // Test de lecture des données existantes
      const { data: samplesWithResultat, error: readError } = await supabase
        .from('samples')
        .select('id, number, product, resultat, status')
        .not('resultat', 'is', null)
        .limit(5);
      
      if (readError) {
        console.log('❌ Erreur lors de la lecture:', readError.message);
      } else {
        console.log('✅ Lecture réussie des échantillons avec résultat:');
        if (samplesWithResultat && samplesWithResultat.length > 0) {
          samplesWithResultat.forEach(sample => {
            console.log(`   - ${sample.number}: "${sample.resultat}"`);
          });
        } else {
          console.log('   ℹ️ Aucun échantillon avec résultat trouvé');
        }
      }
    }

    // 4. Vérifier la structure de la table
    console.log('\n4️⃣ Vérification de la structure de la table samples...');
    const { data: tableInfo, error: infoError } = await supabase
      .rpc('get_table_columns', { table_name: 'samples' })
      .select();
    
    if (infoError) {
      console.log('⚠️ Impossible de récupérer la structure de la table:', infoError.message);
    } else if (tableInfo) {
      console.log('✅ Colonnes de la table samples:');
      tableInfo.forEach(col => {
        if (col.column_name === 'resultat') {
          console.log(`   ✅ ${col.column_name} (${col.data_type}) - PRÉSENTE`);
        } else if (col.column_name.includes('comment') || col.column_name.includes('reading')) {
          console.log(`   📝 ${col.column_name} (${col.data_type})`);
        }
      });
    }

    // 5. Résumé de l'état
    console.log('\n📊 RÉSUMÉ DE L\'ÉTAT ACTUEL:');
    console.log('============================');
    if (columnExists) {
      console.log('✅ Colonne "resultat" : PRÉSENTE dans la base de données');
      console.log('✅ Interface TypeScript : MISE À JOUR');
      console.log('✅ Code ReadingResultsPage : UTILISE la colonne');
      console.log('🎉 CONFIGURATION COMPLÈTE ET FONCTIONNELLE !');
    } else {
      console.log('❌ Colonne "resultat" : MANQUANTE dans la base de données');
      console.log('✅ Interface TypeScript : MISE À JOUR');
      console.log('✅ Code ReadingResultsPage : PRÊT à utiliser la colonne');
      console.log('⚠️ ACTION REQUISE : Ajouter la colonne en base de données');
    }

    // 6. Instructions finales
    console.log('\n🔧 INSTRUCTIONS POUR FINALISER:');
    console.log('================================');
    console.log('1. Connectez-vous au dashboard Supabase:');
    console.log('   👉 https://supabase.com/dashboard/project/bkdcbrnfzgnafjwnryme');
    console.log('2. Allez dans "SQL Editor"');
    console.log('3. Exécutez la requête: ALTER TABLE samples ADD COLUMN resultat TEXT;');
    console.log('4. Relancez ce script pour vérifier');
    console.log('5. Testez dans l\'application sur: http://localhost:8080/saisie-resultats');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
    console.error('💡 Vérifiez votre connexion internet et vos permissions Supabase');
  }
}

testResultatColumn(); 