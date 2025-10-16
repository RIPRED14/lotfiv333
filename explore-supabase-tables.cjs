const { createClient } = require('@supabase/supabase-js');

// Utilisation des credentials Supabase trouvés dans le projet
const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

console.log('🔗 Connexion à Supabase:', supabaseUrl);

const supabase = createClient(supabaseUrl, supabaseKey);

async function exploreSupabaseTables() {
  console.log('🔍 Exploration des tables Supabase...\n');

  try {
    // Liste des tables connues à vérifier
    const knownTables = [
      'samples',
      'bacteria_settings', 
      'bacteria_thresholds',
      'users',
      'analyses',
      'results',
      'products',
      'gammes',
      'thresholds',
      'settings'
    ];

    const tablesData = {};

    for (const tableName of knownTables) {
      console.log(`📊 Vérification de la table: ${tableName}`);
      
      try {
        // Compter les enregistrements
        const { count, error: countError } = await supabase
          .from(tableName)
          .select('*', { count: 'exact', head: true });

        if (countError) {
          console.log(`   ❌ Table '${tableName}' non trouvée ou inaccessible`);
          continue;
        }

        console.log(`   ✅ ${count} enregistrements trouvés`);

        // Récupérer quelques exemples de données
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(5);

        if (error) {
          console.log(`   ⚠️  Erreur lors de la récupération des données: ${error.message}`);
          continue;
        }

        tablesData[tableName] = {
          count: count,
          sampleData: data,
          columns: data.length > 0 ? Object.keys(data[0]) : []
        };

        console.log(`   📋 Colonnes: ${tablesData[tableName].columns.join(', ')}`);
        
        if (data.length > 0) {
          console.log(`   📝 Exemple d'enregistrement:`, JSON.stringify(data[0], null, 2));
        }
        
        console.log('');

      } catch (err) {
        console.log(`   ❌ Erreur avec la table '${tableName}': ${err.message}`);
      }
    }

    // Résumé
    console.log('\n📈 RÉSUMÉ DES TABLES TROUVÉES:');
    console.log('================================');
    
    let totalRecords = 0;
    Object.entries(tablesData).forEach(([tableName, info]) => {
      console.log(`📊 ${tableName}: ${info.count} enregistrements (${info.columns.length} colonnes)`);
      totalRecords += info.count;
    });
    
    console.log(`\n🎯 TOTAL: ${totalRecords} enregistrements dans ${Object.keys(tablesData).length} tables`);

    // Sauvegarder les informations dans un fichier JSON
    const fs = require('fs');
    fs.writeFileSync('supabase-tables-info.json', JSON.stringify(tablesData, null, 2));
    console.log('\n💾 Informations sauvegardées dans: supabase-tables-info.json');

    return tablesData;

  } catch (error) {
    console.error('❌ Erreur lors de l\'exploration:', error.message);
    throw error;
  }
}

// Exécuter l'exploration
exploreSupabaseTables()
  .then((data) => {
    console.log('\n✅ Exploration terminée avec succès!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Échec de l\'exploration:', error.message);
    process.exit(1);
  });