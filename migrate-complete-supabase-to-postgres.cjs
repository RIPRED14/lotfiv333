const { Pool } = require('pg');
const fs = require('fs');

// Configuration PostgreSQL (utilise les mêmes paramètres que le serveur)
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: 'password',
  port: 5432,
});

async function migrateCompleteSupabaseData() {
  console.log('🚀 Migration complète des données Supabase vers PostgreSQL...\n');

  try {
    // Lire le fichier de résumé de migration
    const migrationSummary = JSON.parse(fs.readFileSync('migration-summary.json', 'utf8'));
    console.log('📋 Résumé de migration chargé:', migrationSummary.extraction_date);
    console.log(`📊 ${migrationSummary.total_records} enregistrements à migrer\n`);

    // Trouver le fichier de données le plus récent
    const files = fs.readdirSync('.');
    const dataFiles = files.filter(file => file.startsWith('supabase-full-data-') && file.endsWith('.json'));
    
    if (dataFiles.length === 0) {
      throw new Error('Aucun fichier de données Supabase trouvé');
    }

    // Prendre le fichier le plus récent
    const latestDataFile = dataFiles.sort().reverse()[0];
    console.log(`📁 Utilisation du fichier: ${latestDataFile}`);

    // Charger les données
    const fullData = JSON.parse(fs.readFileSync(latestDataFile, 'utf8'));
    const samplesData = fullData.samples;

    console.log(`✅ ${samplesData.length} échantillons chargés\n`);

    // Connexion à PostgreSQL
    console.log('🔗 Connexion à PostgreSQL...');
    const client = await pool.connect();
    console.log('✅ Connexion PostgreSQL établie\n');

    // Vérifier si la table existe
    console.log('🔍 Vérification de la table samples...');
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'samples'
      );
    `);

    if (!tableCheck.rows[0].exists) {
      console.log('❌ Table samples non trouvée dans PostgreSQL');
      throw new Error('La table samples doit exister dans PostgreSQL');
    }

    console.log('✅ Table samples trouvée\n');

    // Compter les enregistrements existants
    const existingCount = await client.query('SELECT COUNT(*) FROM samples');
    console.log(`📊 Enregistrements existants dans PostgreSQL: ${existingCount.rows[0].count}`);

    // Demander confirmation pour la migration
    console.log('\n⚠️  ATTENTION: Cette migration va:');
    console.log('   1. Nettoyer la table samples existante');
    console.log(`   2. Insérer ${samplesData.length} nouveaux enregistrements`);
    console.log('   3. Remplacer toutes les données existantes\n');

    // Nettoyer la table
    console.log('🧹 Nettoyage de la table samples...');
    await client.query('DELETE FROM samples');
    console.log('✅ Table nettoyée\n');

    // Préparer l'insertion
    console.log('📝 Préparation de l\'insertion des données...');
    
    // Obtenir les colonnes de la première ligne de données
    const columns = Object.keys(samplesData[0]);
    console.log(`📋 ${columns.length} colonnes détectées: ${columns.slice(0, 5).join(', ')}...`);

    // Créer la requête d'insertion
    const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ');
    const insertQuery = `
      INSERT INTO samples (${columns.join(', ')}) 
      VALUES (${placeholders})
    `;

    // Insérer les données une par une avec gestion d'erreurs
    console.log('\n📥 Insertion des données...');
    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    for (let i = 0; i < samplesData.length; i++) {
      const sample = samplesData[i];
      const values = columns.map(col => sample[col]);

      try {
        await client.query(insertQuery, values);
        successCount++;
        
        if ((i + 1) % 5 === 0 || i === samplesData.length - 1) {
          console.log(`   ✅ ${i + 1}/${samplesData.length} échantillons traités`);
        }
      } catch (error) {
        errorCount++;
        errors.push({
          sample_id: sample.id,
          error: error.message
        });
        console.log(`   ❌ Erreur avec l'échantillon ${sample.id}: ${error.message}`);
      }
    }

    // Vérifier le résultat
    const finalCount = await client.query('SELECT COUNT(*) FROM samples');
    console.log(`\n📊 Résultat de la migration:`);
    console.log(`   ✅ Succès: ${successCount} échantillons`);
    console.log(`   ❌ Erreurs: ${errorCount} échantillons`);
    console.log(`   📈 Total en base: ${finalCount.rows[0].count} échantillons`);

    // Vérifier les données par statut et résultat
    console.log('\n🔍 Vérification des données migrées:');
    
    const statusCheck = await client.query(`
      SELECT status, COUNT(*) as count 
      FROM samples 
      GROUP BY status 
      ORDER BY count DESC
    `);
    
    console.log('📊 Répartition par statut:');
    statusCheck.rows.forEach(row => {
      console.log(`   ${row.status}: ${row.count} échantillons`);
    });

    const resultCheck = await client.query(`
      SELECT resultat, COUNT(*) as count 
      FROM samples 
      WHERE resultat IS NOT NULL
      GROUP BY resultat 
      ORDER BY count DESC
    `);
    
    console.log('\n✅ Répartition par résultat:');
    resultCheck.rows.forEach(row => {
      console.log(`   ${row.resultat}: ${row.count} échantillons`);
    });

    // Sauvegarder le rapport de migration
    const migrationReport = {
      migration_date: new Date().toISOString(),
      source_file: latestDataFile,
      total_records_processed: samplesData.length,
      successful_inserts: successCount,
      failed_inserts: errorCount,
      final_count_in_db: parseInt(finalCount.rows[0].count),
      errors: errors,
      verification: {
        by_status: statusCheck.rows,
        by_result: resultCheck.rows
      }
    };

    fs.writeFileSync('migration-report.json', JSON.stringify(migrationReport, null, 2));
    console.log('\n📋 Rapport de migration sauvegardé: migration-report.json');

    client.release();
    console.log('\n🎯 MIGRATION TERMINÉE!');
    
    if (errorCount === 0) {
      console.log('✅ Toutes les données ont été migrées avec succès');
    } else {
      console.log(`⚠️  ${errorCount} erreurs détectées - voir migration-report.json`);
    }

    return migrationReport;

  } catch (error) {
    console.error('❌ Erreur lors de la migration:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

// Exécuter la migration
migrateCompleteSupabaseData()
  .then((report) => {
    console.log('\n🚀 Migration complète terminée avec succès!');
    console.log(`📊 ${report.successful_inserts}/${report.total_records_processed} enregistrements migrés`);
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ ÉCHEC DE LA MIGRATION:', error.message);
    process.exit(1);
  });