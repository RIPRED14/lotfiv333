const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Configuration Supabase - Utilisation des identifiants trouvés dans le projet
const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(supabaseUrl, supabaseKey);

async function discoverAllSupabaseTables() {
  console.log('🔍 Découverte de toutes les tables Supabase...\n');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const discoveryReport = {
    timestamp,
    tables: {},
    totalTables: 0,
    totalRecords: 0,
    errors: []
  };

  try {
    // Liste des tables connues à vérifier
    const knownTables = [
      'samples',
      'product_thresholds', 
      'notifications',
      'air_static_locations',
      'bacteries_types',
      'sites',
      'users',
      'forms',
      'analyses',
      'reports',
      'settings',
      'audit_logs',
      'permissions',
      'roles'
    ];

    console.log('📋 Tables à vérifier:', knownTables.join(', '));
    console.log('');

    for (const tableName of knownTables) {
      console.log(`🔍 Vérification de la table: ${tableName}`);
      
      try {
        // Essayer de récupérer les données de la table
        const { data, error, count } = await supabase
          .from(tableName)
          .select('*', { count: 'exact' })
          .limit(5); // Limiter à 5 enregistrements pour l'exemple

        if (error) {
          console.log(`   ❌ Erreur: ${error.message}`);
          discoveryReport.errors.push({
            table: tableName,
            error: error.message
          });
          continue;
        }

        if (data && data.length > 0) {
          console.log(`   ✅ Table trouvée: ${count} enregistrements`);
          console.log(`   📊 Colonnes détectées: ${Object.keys(data[0]).join(', ')}`);
          
          discoveryReport.tables[tableName] = {
            exists: true,
            recordCount: count,
            columns: Object.keys(data[0]),
            sampleData: data.slice(0, 2) // Garder 2 exemples
          };
          
          discoveryReport.totalTables++;
          discoveryReport.totalRecords += count;
        } else {
          console.log(`   ⚠️  Table vide ou inexistante`);
          discoveryReport.tables[tableName] = {
            exists: false,
            recordCount: 0
          };
        }

      } catch (tableError) {
        console.log(`   ❌ Erreur d'accès: ${tableError.message}`);
        discoveryReport.errors.push({
          table: tableName,
          error: tableError.message
        });
      }
      
      console.log(''); // Ligne vide pour la lisibilité
    }

    // Essayer de découvrir d'autres tables via l'API système (si accessible)
    console.log('🔍 Tentative de découverte automatique...');
    try {
      // Cette requête peut ne pas fonctionner selon les permissions
      const { data: systemTables, error: systemError } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_schema', 'public');

      if (!systemError && systemTables) {
        console.log('✅ Tables système découvertes:', systemTables.map(t => t.table_name).join(', '));
      } else {
        console.log('⚠️  Découverte automatique non disponible (permissions limitées)');
      }
    } catch (systemError) {
      console.log('⚠️  Découverte automatique échouée:', systemError.message);
    }

    // Sauvegarder le rapport
    const reportFileName = `supabase-discovery-report-${timestamp}.json`;
    fs.writeFileSync(reportFileName, JSON.stringify(discoveryReport, null, 2));
    console.log(`📊 Rapport de découverte sauvegardé: ${reportFileName}`);

    // Résumé final
    console.log('\n📈 RÉSUMÉ DE LA DÉCOUVERTE:');
    console.log(`   🕒 Timestamp: ${timestamp}`);
    console.log(`   📊 Tables trouvées: ${discoveryReport.totalTables}`);
    console.log(`   📊 Total des enregistrements: ${discoveryReport.totalRecords}`);
    console.log(`   ❌ Erreurs: ${discoveryReport.errors.length}`);
    
    console.log('\n📋 TABLES DÉCOUVERTES:');
    for (const [tableName, info] of Object.entries(discoveryReport.tables)) {
      if (info.exists) {
        console.log(`   ✅ ${tableName}: ${info.recordCount} enregistrements (${info.columns.length} colonnes)`);
      } else {
        console.log(`   ❌ ${tableName}: Non trouvée ou vide`);
      }
    }

    if (discoveryReport.errors.length > 0) {
      console.log('\n🚨 ERREURS DÉTECTÉES:');
      discoveryReport.errors.forEach((error, index) => {
        console.log(`   ${index + 1}. [${error.table}] ${error.error}`);
      });
    }

    return discoveryReport;

  } catch (error) {
    console.error('💥 Erreur fatale lors de la découverte:', error.message);
    discoveryReport.errors.push({ error: error.message });
    throw error;
  }
}

// Exécution
discoverAllSupabaseTables()
  .then((report) => {
    console.log('\n🎉 Découverte terminée avec succès!');
    console.log(`📊 ${report.totalTables} tables découvertes avec ${report.totalRecords} enregistrements au total.`);
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Échec de la découverte:', error.message);
    process.exit(1);
  });