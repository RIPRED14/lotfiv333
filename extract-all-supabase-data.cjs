const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Utilisation des credentials Supabase trouvés dans le projet
const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

console.log('🔗 Connexion à Supabase:', supabaseUrl);

const supabase = createClient(supabaseUrl, supabaseKey);

async function extractAllSupabaseData() {
  console.log('📦 Extraction complète des données Supabase...\n');

  try {
    // Extraire toutes les données de la table samples
    console.log('📊 Extraction de la table: samples');
    
    const { data: samplesData, error: samplesError } = await supabase
      .from('samples')
      .select('*')
      .order('created_at', { ascending: false });

    if (samplesError) {
      console.error('❌ Erreur lors de l\'extraction des samples:', samplesError.message);
      throw samplesError;
    }

    console.log(`✅ ${samplesData.length} échantillons extraits`);

    // Analyser les données
    const statusCounts = {};
    const resultCounts = {};
    const productCounts = {};
    const siteCounts = {};

    samplesData.forEach(sample => {
      // Compter par statut
      statusCounts[sample.status] = (statusCounts[sample.status] || 0) + 1;
      
      // Compter par résultat
      if (sample.resultat) {
        resultCounts[sample.resultat] = (resultCounts[sample.resultat] || 0) + 1;
      }
      
      // Compter par produit
      if (sample.product) {
        productCounts[sample.product] = (productCounts[sample.product] || 0) + 1;
      }
      
      // Compter par site
      if (sample.site) {
        siteCounts[sample.site] = (siteCounts[sample.site] || 0) + 1;
      }
    });

    // Afficher les statistiques
    console.log('\n📈 STATISTIQUES DES DONNÉES EXTRAITES:');
    console.log('=====================================');
    
    console.log('\n🔄 Répartition par statut:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`   ${status}: ${count} échantillons`);
    });
    
    console.log('\n✅ Répartition par résultat:');
    Object.entries(resultCounts).forEach(([result, count]) => {
      console.log(`   ${result}: ${count} échantillons`);
    });
    
    console.log('\n🏭 Répartition par produit:');
    Object.entries(productCounts).forEach(([product, count]) => {
      console.log(`   ${product}: ${count} échantillons`);
    });
    
    console.log('\n🏢 Répartition par site:');
    Object.entries(siteCounts).forEach(([site, count]) => {
      console.log(`   ${site}: ${count} échantillons`);
    });

    // Sauvegarder toutes les données dans des fichiers
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // Sauvegarder les données complètes
    const fullDataFile = `supabase-full-data-${timestamp}.json`;
    fs.writeFileSync(fullDataFile, JSON.stringify({
      extraction_date: new Date().toISOString(),
      total_records: samplesData.length,
      statistics: {
        by_status: statusCounts,
        by_result: resultCounts,
        by_product: productCounts,
        by_site: siteCounts
      },
      samples: samplesData
    }, null, 2));
    
    console.log(`\n💾 Données complètes sauvegardées dans: ${fullDataFile}`);

    // Sauvegarder un fichier CSV pour analyse
    const csvFile = `supabase-samples-${timestamp}.csv`;
    const csvHeaders = Object.keys(samplesData[0]).join(',');
    const csvRows = samplesData.map(sample => 
      Object.values(sample).map(value => 
        typeof value === 'string' && value.includes(',') ? `"${value}"` : value
      ).join(',')
    );
    const csvContent = [csvHeaders, ...csvRows].join('\n');
    
    fs.writeFileSync(csvFile, csvContent);
    console.log(`📊 Données CSV sauvegardées dans: ${csvFile}`);

    // Créer un résumé pour la migration
    const migrationSummary = {
      source: 'Supabase',
      extraction_date: new Date().toISOString(),
      tables_found: ['samples'],
      total_records: samplesData.length,
      data_structure: {
        samples: {
          count: samplesData.length,
          columns: Object.keys(samplesData[0]),
          column_count: Object.keys(samplesData[0]).length
        }
      },
      ready_for_migration: true
    };

    fs.writeFileSync('migration-summary.json', JSON.stringify(migrationSummary, null, 2));
    console.log('📋 Résumé de migration créé: migration-summary.json');

    return {
      samplesData,
      statistics: {
        by_status: statusCounts,
        by_result: resultCounts,
        by_product: productCounts,
        by_site: siteCounts
      }
    };

  } catch (error) {
    console.error('❌ Erreur lors de l\'extraction:', error.message);
    throw error;
  }
}

// Exécuter l'extraction
extractAllSupabaseData()
  .then((result) => {
    console.log('\n🎯 EXTRACTION TERMINÉE AVEC SUCCÈS!');
    console.log(`📦 ${result.samplesData.length} échantillons prêts pour la migration`);
    console.log('📁 Fichiers générés:');
    console.log('   - supabase-full-data-[timestamp].json (données complètes)');
    console.log('   - supabase-samples-[timestamp].csv (format CSV)');
    console.log('   - migration-summary.json (résumé de migration)');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ ÉCHEC DE L\'EXTRACTION:', error.message);
    process.exit(1);
  });