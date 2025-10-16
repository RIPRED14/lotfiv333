const { Pool } = require('pg');
const fs = require('fs');

// Configuration PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: 'password',
  port: 5432,
});

// Schémas des tables pour la création
const tableSchemas = {
  samples: `
    CREATE TABLE IF NOT EXISTS samples (
      id UUID PRIMARY KEY,
      number VARCHAR(255),
      product VARCHAR(255),
      ready_time VARCHAR(255),
      fabrication VARCHAR(255),
      dlc VARCHAR(255),
      smell VARCHAR(255),
      texture VARCHAR(255),
      taste VARCHAR(255),
      aspect VARCHAR(255),
      ph DECIMAL,
      enterobacteria VARCHAR(255),
      yeast_mold VARCHAR(255),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      modified_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      modified_by VARCHAR(255),
      status VARCHAR(255),
      assigned_to VARCHAR(255),
      report_title VARCHAR(255),
      brand VARCHAR(255),
      analysis_type VARCHAR(255),
      analysis_delay INTEGER,
      reading_day INTEGER,
      notification_sent BOOLEAN DEFAULT false,
      reading_due_date TIMESTAMP WITH TIME ZONE,
      form_id VARCHAR(255),
      site VARCHAR(255),
      enterobacteria_count INTEGER,
      yeast_mold_count INTEGER,
      listeria_count INTEGER,
      coliforms_count INTEGER,
      staphylococcus_count INTEGER,
      reading_comments TEXT,
      reading_technician VARCHAR(255),
      reading_date TIMESTAMP WITH TIME ZONE,
      escherichia_coli_count INTEGER,
      total_flora_count INTEGER,
      leuconostoc_count INTEGER,
      yeast_mold_3j_count INTEGER,
      yeast_mold_5j_count INTEGER,
      lab_comment TEXT,
      of_value VARCHAR(255),
      resultat VARCHAR(255),
      aj_dlc VARCHAR(255),
      of_count INTEGER,
      autoclave_number VARCHAR(255),
      grid_number VARCHAR(255),
      acidity DECIMAL
    )
  `,
  product_thresholds: `
    CREATE TABLE IF NOT EXISTS product_thresholds (
      id UUID PRIMARY KEY,
      site VARCHAR(255),
      product_brand VARCHAR(255),
      parameter_type VARCHAR(255),
      min_value DECIMAL,
      max_value DECIMAL,
      comparison_operator VARCHAR(10),
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `,
  notifications: `
    CREATE TABLE IF NOT EXISTS notifications (
      id UUID PRIMARY KEY,
      sample_id UUID,
      sample_number VARCHAR(255),
      message TEXT,
      type VARCHAR(100),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      read BOOLEAN DEFAULT false
    )
  `,
  air_static_locations: `
    CREATE TABLE IF NOT EXISTS air_static_locations (
      id INTEGER PRIMARY KEY,
      site VARCHAR(255),
      lieu VARCHAR(255),
      zone VARCHAR(255),
      volume_prelevement INTEGER,
      limite_max INTEGER,
      comparison_operator VARCHAR(10),
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `,
  bacteries_types: `
    CREATE TABLE IF NOT EXISTS bacteries_types (
      id UUID PRIMARY KEY,
      nom VARCHAR(255),
      nom_technique VARCHAR(255),
      description TEXT,
      unite VARCHAR(50),
      actif BOOLEAN DEFAULT true,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `,
  sites: `
    CREATE TABLE IF NOT EXISTS sites (
      id UUID PRIMARY KEY,
      site VARCHAR(255),
      nom VARCHAR(255),
      numero VARCHAR(50)
    )
  `
};

async function resetAndMigrateData() {
  console.log('🚀 Début de la réinitialisation et migration complète...\n');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const migrationReport = {
    timestamp,
    tables: {},
    totalMigrated: 0,
    errors: []
  };

  try {
    // Lire le fichier de données le plus récent
    const files = fs.readdirSync('.').filter(f => f.startsWith('supabase-complete-data-'));
    if (files.length === 0) {
      throw new Error('Aucun fichier de données Supabase trouvé. Exécutez d\'abord extract-all-supabase-data.cjs');
    }
    
    const latestFile = files.sort().reverse()[0];
    console.log(`📂 Lecture du fichier: ${latestFile}`);
    
    const allData = JSON.parse(fs.readFileSync(latestFile, 'utf8'));
    
    // Connexion à PostgreSQL
    const client = await pool.connect();
    console.log('✅ Connexion PostgreSQL établie\n');

    // Supprimer toutes les tables existantes
    console.log('🗑️  Suppression des tables existantes...');
    const tableNames = Object.keys(tableSchemas);
    for (const tableName of tableNames) {
      try {
        await client.query(`DROP TABLE IF EXISTS ${tableName} CASCADE`);
        console.log(`   ✅ Table ${tableName} supprimée`);
      } catch (error) {
        console.log(`   ⚠️  Erreur suppression ${tableName}: ${error.message}`);
      }
    }

    // Migrer chaque table
    for (const [tableName, data] of Object.entries(allData)) {
      if (!data || data.length === 0) {
        console.log(`⏭️  ${tableName}: Aucune donnée à migrer`);
        migrationReport.tables[tableName] = { status: 'skipped', records: 0, reason: 'no_data' };
        continue;
      }

      try {
        console.log(`🔄 Migration de ${tableName} (${data.length} enregistrements)...`);

        // Créer la table
        if (tableSchemas[tableName]) {
          await client.query(tableSchemas[tableName]);
          console.log(`   ✅ Table ${tableName} créée`);
        }

        // Insérer les données
        let insertedCount = 0;
        for (const record of data) {
          try {
            const columns = Object.keys(record);
            const values = Object.values(record);
            const placeholders = values.map((_, index) => `$${index + 1}`).join(', ');
            
            const query = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders})`;
            await client.query(query, values);
            insertedCount++;
          } catch (insertError) {
            console.warn(`   ⚠️  Erreur insertion enregistrement ${insertedCount + 1}:`, insertError.message);
            migrationReport.errors.push({
              table: tableName,
              record: insertedCount + 1,
              error: insertError.message
            });
          }
        }

        console.log(`   ✅ ${insertedCount}/${data.length} enregistrements migrés`);
        migrationReport.tables[tableName] = {
          status: 'success',
          records: insertedCount,
          total: data.length
        };
        migrationReport.totalMigrated += insertedCount;

      } catch (tableError) {
        console.error(`   ❌ Erreur migration ${tableName}:`, tableError.message);
        migrationReport.tables[tableName] = {
          status: 'error',
          records: 0,
          error: tableError.message
        };
        migrationReport.errors.push({
          table: tableName,
          error: tableError.message
        });
      }
    }

    client.release();
    console.log('\n🔌 Connexion PostgreSQL fermée');

    // Sauvegarder le rapport
    const reportFileName = `reset-migration-report-${timestamp}.json`;
    fs.writeFileSync(reportFileName, JSON.stringify(migrationReport, null, 2));
    console.log(`📊 Rapport sauvegardé: ${reportFileName}`);

    // Résumé final
    console.log('\n📈 RÉSUMÉ DE LA MIGRATION COMPLÈTE:');
    console.log(`   🕒 Timestamp: ${timestamp}`);
    console.log(`   📊 Total migrés: ${migrationReport.totalMigrated} enregistrements`);
    console.log(`   ✅ Tables réussies: ${Object.values(migrationReport.tables).filter(t => t.status === 'success').length}`);
    console.log(`   ❌ Erreurs: ${migrationReport.errors.length}`);
    
    console.log('\n📋 DÉTAIL PAR TABLE:');
    for (const [tableName, info] of Object.entries(migrationReport.tables)) {
      const statusIcon = info.status === 'success' ? '✅' : info.status === 'skipped' ? '⏭️' : '❌';
      console.log(`   ${statusIcon} ${tableName}: ${info.records} enregistrements migrés`);
    }

    if (migrationReport.errors.length > 0) {
      console.log('\n🚨 ERREURS RENCONTRÉES:');
      migrationReport.errors.slice(0, 5).forEach(err => {
        console.log(`   ❌ ${err.table}: ${err.error}`);
      });
      if (migrationReport.errors.length > 5) {
        console.log(`   ... et ${migrationReport.errors.length - 5} autres erreurs`);
      }
    }

    return migrationReport;

  } catch (error) {
    console.error('💥 Erreur fatale:', error.message);
    migrationReport.errors.push({ error: error.message });
    throw error;
  }
}

// Exécution
resetAndMigrateData()
  .then((report) => {
    console.log('\n🎉 Migration complète terminée!');
    process.exit(0);
  })
  .catch(error => {
    console.error('💥 Échec de la migration:', error.message);
    process.exit(1);
  });