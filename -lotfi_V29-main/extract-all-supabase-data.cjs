const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Configuration Supabase
const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(supabaseUrl, supabaseKey);

// Liste de toutes les tables à extraire
const tablesToExtract = [
  'samples',
  'product_thresholds', 
  'notifications',
  'product_bacteries',
  'air_static_locations',
  'bacteries_types',
  'sites'
];

async function extractAllData() {
  console.log('🔍 Début de l\'extraction complète des données Supabase...\n');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const allData = {};
  const extractionSummary = {
    timestamp,
    tables: {},
    totalRecords: 0,
    errors: []
  };

  for (const tableName of tablesToExtract) {
    try {
      console.log(`📊 Extraction de la table: ${tableName}`);
      
      const { data, error, count } = await supabase
        .from(tableName)
        .select('*', { count: 'exact' });

      if (error) {
        console.error(`❌ Erreur pour ${tableName}:`, error.message);
        extractionSummary.errors.push({
          table: tableName,
          error: error.message
        });
        continue;
      }

      const recordCount = data ? data.length : 0;
      console.log(`✅ ${tableName}: ${recordCount} enregistrements extraits`);
      
      allData[tableName] = data || [];
      extractionSummary.tables[tableName] = {
        records: recordCount,
        status: 'success',
        sampleData: data && data.length > 0 ? data.slice(0, 2) : null
      };
      extractionSummary.totalRecords += recordCount;

      // Afficher un aperçu des données
      if (data && data.length > 0) {
        console.log(`   📋 Colonnes: ${Object.keys(data[0]).join(', ')}`);
        if (data.length > 0) {
          console.log(`   🔍 Premier enregistrement:`, JSON.stringify(data[0], null, 2).substring(0, 200) + '...');
        }
      }
      console.log('');

    } catch (err) {
      console.error(`💥 Erreur inattendue pour ${tableName}:`, err.message);
      extractionSummary.errors.push({
        table: tableName,
        error: err.message
      });
    }
  }

  // Sauvegarder toutes les données
  const dataFileName = `supabase-complete-data-${timestamp}.json`;
  const summaryFileName = `extraction-summary-${timestamp}.json`;

  try {
    fs.writeFileSync(dataFileName, JSON.stringify(allData, null, 2));
    fs.writeFileSync(summaryFileName, JSON.stringify(extractionSummary, null, 2));
    
    console.log('💾 Fichiers sauvegardés:');
    console.log(`   📄 Données complètes: ${dataFileName}`);
    console.log(`   📊 Résumé: ${summaryFileName}`);
  } catch (err) {
    console.error('❌ Erreur lors de la sauvegarde:', err.message);
  }

  // Résumé final
  console.log('\n📈 RÉSUMÉ DE L\'EXTRACTION:');
  console.log(`   🕒 Timestamp: ${timestamp}`);
  console.log(`   📊 Total des enregistrements: ${extractionSummary.totalRecords}`);
  console.log(`   ✅ Tables réussies: ${Object.keys(extractionSummary.tables).filter(t => extractionSummary.tables[t].status === 'success').length}`);
  console.log(`   ❌ Erreurs: ${extractionSummary.errors.length}`);
  
  console.log('\n📋 DÉTAIL PAR TABLE:');
  for (const [tableName, info] of Object.entries(extractionSummary.tables)) {
    console.log(`   ${info.status === 'success' ? '✅' : '❌'} ${tableName}: ${info.records} enregistrements`);
  }

  if (extractionSummary.errors.length > 0) {
    console.log('\n🚨 ERREURS RENCONTRÉES:');
    extractionSummary.errors.forEach(err => {
      console.log(`   ❌ ${err.table}: ${err.error}`);
    });
  }

  return { allData, extractionSummary };
}

// Exécution
extractAllData()
  .then(({ allData, extractionSummary }) => {
    console.log('\n🎉 Extraction terminée avec succès!');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Erreur fatale:', error);
    process.exit(1);
  });