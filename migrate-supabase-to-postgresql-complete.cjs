const { createClient } = require('@supabase/supabase-js');
const { Pool } = require('pg');
const fs = require('fs');

// Configuration Supabase
const supabaseUrl = 'https://ixqhqjqjqjqjqjqjqjqj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'; // Remplacez par votre clé
const supabase = createClient(supabaseUrl, supabaseKey);

// Configuration PostgreSQL
const pgConfig = {
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'password',
  database: 'postgres'
};

const pool = new Pool(pgConfig);

// Tables à migrer avec leurs structures
const TABLES_TO_MIGRATE = [
  'samples',
  'produits',
  'bacteries_types',
  'product_thresholds',
  'sites',
  'air_static_locations',
  'notifications',
  'audit_logs',
  'change_history',
  'batch_numbers',
  'sample_forms',
  'form_samples',
  'form_bacteria_selections'
];

// Fonction pour créer les tables PostgreSQL si elles n'existent pas
async function createTablesIfNotExists(client) {
  console.log('🏗️ Création des tables PostgreSQL si nécessaire...\n');
  
  const createTableQueries = {
    samples: `
      CREATE TABLE IF NOT EXISTS samples (
        id SERIAL PRIMARY KEY,
        sample_id VARCHAR(255) UNIQUE,
        product_name VARCHAR(255),
        batch_number VARCHAR(255),
        site VARCHAR(255),
        location VARCHAR(255),
        sampling_date DATE,
        analysis_date DATE,
        ph_value DECIMAL(4,2),
        temperature DECIMAL(5,2),
        humidity DECIMAL(5,2),
        air_quality VARCHAR(50),
        water_activity DECIMAL(4,3),
        salmonella_presence BOOLEAN DEFAULT FALSE,
        listeria_presence BOOLEAN DEFAULT FALSE,
        ecoli_presence BOOLEAN DEFAULT FALSE,
        staphylococcus_presence BOOLEAN DEFAULT FALSE,
        bacillus_presence BOOLEAN DEFAULT FALSE,
        clostridium_presence BOOLEAN DEFAULT FALSE,
        campylobacter_presence BOOLEAN DEFAULT FALSE,
        yersinia_presence BOOLEAN DEFAULT FALSE,
        shigella_presence BOOLEAN DEFAULT FALSE,
        salmonella_count INTEGER DEFAULT 0,
        listeria_count INTEGER DEFAULT 0,
        ecoli_count INTEGER DEFAULT 0,
        staphylococcus_count INTEGER DEFAULT 0,
        bacillus_count INTEGER DEFAULT 0,
        clostridium_count INTEGER DEFAULT 0,
        campylobacter_count INTEGER DEFAULT 0,
        yersinia_count INTEGER DEFAULT 0,
        shigella_count INTEGER DEFAULT 0,
        total_bacteria_count INTEGER DEFAULT 0,
        conformity_status VARCHAR(50) DEFAULT 'pending',
        analyst_name VARCHAR(255),
        validation_status VARCHAR(50) DEFAULT 'pending',
        validator_name VARCHAR(255),
        comments TEXT,
        corrective_actions TEXT,
        follow_up_required BOOLEAN DEFAULT FALSE,
        follow_up_date DATE,
        archived BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        form_type VARCHAR(50),
        form_status VARCHAR(50) DEFAULT 'draft',
        form_data JSONB,
        bacteria_selections JSONB,
        validation_date TIMESTAMP,
        validator_comments TEXT,
        is_validated BOOLEAN DEFAULT FALSE,
        validation_level INTEGER DEFAULT 1
      );
    `,
    produits: `
      CREATE TABLE IF NOT EXISTS produits (
        id SERIAL PRIMARY KEY,
        nom VARCHAR(255) NOT NULL,
        gamme VARCHAR(255),
        type_produit VARCHAR(255),
        description TEXT,
        ph_min DECIMAL(4,2),
        ph_max DECIMAL(4,2),
        temperature_stockage DECIMAL(5,2),
        duree_conservation INTEGER,
        unite_conservation VARCHAR(50),
        allergenes TEXT[],
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `,
    bacteries_types: `
      CREATE TABLE IF NOT EXISTS bacteries_types (
        id SERIAL PRIMARY KEY,
        nom VARCHAR(255) NOT NULL UNIQUE,
        nom_scientifique VARCHAR(255),
        description TEXT,
        seuil_alerte INTEGER,
        seuil_critique INTEGER,
        unite VARCHAR(50) DEFAULT 'UFC/g',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `,
    product_thresholds: `
      CREATE TABLE IF NOT EXISTS product_thresholds (
        id SERIAL PRIMARY KEY,
        product_name VARCHAR(255) NOT NULL,
        bacteria_type VARCHAR(255) NOT NULL,
        alert_threshold INTEGER,
        critical_threshold INTEGER,
        unit VARCHAR(50) DEFAULT 'UFC/g',
        ph_min DECIMAL(4,2),
        ph_max DECIMAL(4,2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `,
    sites: `
      CREATE TABLE IF NOT EXISTS sites (
        id SERIAL PRIMARY KEY,
        nom VARCHAR(255) NOT NULL UNIQUE,
        adresse TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `,
    air_static_locations: `
      CREATE TABLE IF NOT EXISTS air_static_locations (
        id SERIAL PRIMARY KEY,
        site VARCHAR(255) NOT NULL,
        zone VARCHAR(255) NOT NULL,
        location_name VARCHAR(255) NOT NULL,
        location_type VARCHAR(100),
        description TEXT,
        risk_level VARCHAR(50),
        sampling_frequency VARCHAR(100),
        active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `,
    notifications: `
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        type VARCHAR(100) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        user_id VARCHAR(255)
      );
    `,
    audit_logs: `
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        table_name VARCHAR(255) NOT NULL,
        record_id VARCHAR(255) NOT NULL,
        action VARCHAR(50) NOT NULL,
        old_values JSONB,
        new_values JSONB,
        changed_fields TEXT[],
        user_id VARCHAR(255),
        user_name VARCHAR(255),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ip_address INET,
        user_agent TEXT,
        session_id VARCHAR(255),
        additional_info JSONB
      );
    `,
    change_history: `
      CREATE TABLE IF NOT EXISTS change_history (
        id SERIAL PRIMARY KEY,
        sample_id VARCHAR(255) NOT NULL,
        field_name VARCHAR(255) NOT NULL,
        old_value TEXT,
        new_value TEXT,
        change_type VARCHAR(50) NOT NULL,
        changed_by VARCHAR(255),
        change_reason TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        validation_status VARCHAR(50) DEFAULT 'pending',
        validated_by VARCHAR(255),
        validation_date TIMESTAMP,
        batch_id VARCHAR(255),
        change_category VARCHAR(100),
        impact_level VARCHAR(50),
        additional_notes TEXT
      );
    `,
    batch_numbers: `
      CREATE TABLE IF NOT EXISTS batch_numbers (
        id SERIAL PRIMARY KEY,
        batch_number VARCHAR(255) NOT NULL UNIQUE,
        product_name VARCHAR(255) NOT NULL,
        production_date DATE,
        expiry_date DATE,
        quantity INTEGER,
        unit VARCHAR(50),
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `,
    sample_forms: `
      CREATE TABLE IF NOT EXISTS sample_forms (
        id SERIAL PRIMARY KEY,
        form_type VARCHAR(100) NOT NULL,
        form_data JSONB NOT NULL,
        status VARCHAR(50) DEFAULT 'draft',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `,
    form_samples: `
      CREATE TABLE IF NOT EXISTS form_samples (
        id SERIAL PRIMARY KEY,
        form_id INTEGER REFERENCES sample_forms(id),
        sample_data JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `,
    form_bacteria_selections: `
      CREATE TABLE IF NOT EXISTS form_bacteria_selections (
        id SERIAL PRIMARY KEY,
        form_id INTEGER REFERENCES sample_forms(id),
        bacteria_type VARCHAR(255) NOT NULL,
        selected BOOLEAN DEFAULT FALSE,
        threshold_alert INTEGER,
        threshold_critical INTEGER,
        unit VARCHAR(50) DEFAULT 'UFC/g',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `
  };

  for (const [tableName, query] of Object.entries(createTableQueries)) {
    try {
      await client.query(query);
      console.log(`✅ Table ${tableName} créée/vérifiée`);
    } catch (error) {
      console.error(`❌ Erreur création table ${tableName}:`, error.message);
    }
  }
}

// Fonction pour migrer une table
async function migrateTable(tableName, client) {
  console.log(`\n📊 Migration de la table: ${tableName}`);
  
  try {
    // 1. Récupérer les données de Supabase
    const { data: supabaseData, error } = await supabase
      .from(tableName)
      .select('*');

    if (error) {
      console.error(`❌ Erreur Supabase pour ${tableName}:`, error.message);
      return { success: false, error: error.message };
    }

    if (!supabaseData || supabaseData.length === 0) {
      console.log(`⚠️ Aucune donnée trouvée dans Supabase pour ${tableName}`);
      return { success: true, migrated: 0 };
    }

    // 2. Vider la table PostgreSQL
    await client.query(`TRUNCATE TABLE ${tableName} RESTART IDENTITY CASCADE`);
    console.log(`🗑️ Table ${tableName} vidée`);

    // 3. Insérer les données dans PostgreSQL
    let migratedCount = 0;
    
    for (const record of supabaseData) {
      try {
        // Préparer les colonnes et valeurs
        const columns = Object.keys(record).filter(key => record[key] !== undefined);
        const values = columns.map(col => record[col]);
        const placeholders = columns.map((_, index) => `$${index + 1}`);

        const insertQuery = `
          INSERT INTO ${tableName} (${columns.join(', ')})
          VALUES (${placeholders.join(', ')})
          ON CONFLICT DO NOTHING
        `;

        await client.query(insertQuery, values);
        migratedCount++;
      } catch (insertError) {
        console.error(`❌ Erreur insertion ${tableName}:`, insertError.message);
      }
    }

    console.log(`✅ ${tableName}: ${migratedCount}/${supabaseData.length} enregistrements migrés`);
    return { success: true, migrated: migratedCount, total: supabaseData.length };

  } catch (error) {
    console.error(`💥 Erreur migration ${tableName}:`, error.message);
    return { success: false, error: error.message };
  }
}

// Fonction principale de migration
async function migrateAllTables() {
  const startTime = Date.now();
  console.log('🚀 DÉBUT DE LA MIGRATION COMPLÈTE SUPABASE → POSTGRESQL\n');
  
  const migrationReport = {
    timestamp: new Date().toISOString(),
    tables: {},
    summary: {
      total_tables: 0,
      successful_tables: 0,
      failed_tables: 0,
      total_records_migrated: 0
    }
  };

  let client;
  
  try {
    // Connexion à PostgreSQL
    client = await pool.connect();
    console.log('✅ Connexion PostgreSQL établie\n');

    // Créer les tables si nécessaire
    await createTablesIfNotExists(client);

    // Migrer chaque table
    for (const tableName of TABLES_TO_MIGRATE) {
      const result = await migrateTable(tableName, client);
      
      migrationReport.tables[tableName] = result;
      migrationReport.summary.total_tables++;
      
      if (result.success) {
        migrationReport.summary.successful_tables++;
        migrationReport.summary.total_records_migrated += result.migrated || 0;
      } else {
        migrationReport.summary.failed_tables++;
      }
    }

    // Générer le rapport
    const reportFile = `migration-report-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    fs.writeFileSync(reportFile, JSON.stringify(migrationReport, null, 2));

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    console.log('\n🎉 MIGRATION TERMINÉE!');
    console.log('═══════════════════════════════════════');
    console.log(`⏱️ Durée: ${duration} secondes`);
    console.log(`📊 Tables traitées: ${migrationReport.summary.total_tables}`);
    console.log(`✅ Succès: ${migrationReport.summary.successful_tables}`);
    console.log(`❌ Échecs: ${migrationReport.summary.failed_tables}`);
    console.log(`📈 Total enregistrements migrés: ${migrationReport.summary.total_records_migrated}`);
    console.log(`📄 Rapport sauvegardé: ${reportFile}`);

  } catch (error) {
    console.error('💥 Erreur fatale:', error.message);
    migrationReport.fatal_error = error.message;
  } finally {
    if (client) {
      client.release();
      console.log('\n🔌 Connexion PostgreSQL fermée');
    }
    await pool.end();
  }
}

// Exécuter la migration
if (require.main === module) {
  migrateAllTables()
    .then(() => {
      console.log('\n✨ Script de migration terminé');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Erreur script:', error);
      process.exit(1);
    });
}

module.exports = { migrateAllTables, migrateTable };