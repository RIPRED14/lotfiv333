const { createClient } = require('@supabase/supabase-js');
const { Pool } = require('pg');
const fs = require('fs');

// Configuration Supabase
const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(supabaseUrl, supabaseKey);

// Configuration PostgreSQL
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'password',
    port: 5432,
});

// Tables découvertes avec leurs données
const discoveredTables = [
    'samples',
    'product_thresholds', 
    'notifications',
    'air_static_locations',
    'bacteries_types',
    'sites',
    'audit_logs',
    'change_history',
    'form_samples',
    'produits',
    'sample_forms',
    'batch_numbers'
];

// Schémas des nouvelles tables à créer
const tableSchemas = {
    change_history: `
        CREATE TABLE IF NOT EXISTS change_history (
            id SERIAL PRIMARY KEY,
            table_name VARCHAR(255),
            record_id INTEGER,
            action VARCHAR(50),
            old_values JSONB,
            new_values JSONB,
            user_id VARCHAR(255),
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            change_reason TEXT
        );
    `,
    form_samples: `
        CREATE TABLE IF NOT EXISTS form_samples (
            id SERIAL PRIMARY KEY,
            form_id INTEGER,
            sample_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `,
    produits: `
        CREATE TABLE IF NOT EXISTS produits (
            id SERIAL PRIMARY KEY,
            nom VARCHAR(255) NOT NULL,
            description TEXT,
            type_produit VARCHAR(100),
            actif BOOLEAN DEFAULT true,
            site_id INTEGER,
            ph_seuil DECIMAL(4,2),
            ph_unite VARCHAR(10),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            created_by VARCHAR(255),
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_by VARCHAR(255),
            sites JSONB
        );
    `,
    sample_forms: `
        CREATE TABLE IF NOT EXISTS sample_forms (
            id SERIAL PRIMARY KEY,
            sample_id INTEGER,
            form_id INTEGER,
            form_data JSONB,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `,
    batch_numbers: `
        CREATE TABLE IF NOT EXISTS batch_numbers (
            id SERIAL PRIMARY KEY,
            batch_number VARCHAR(255) UNIQUE NOT NULL,
            product_id INTEGER,
            production_date DATE,
            expiry_date DATE,
            status VARCHAR(50) DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            notes TEXT
        );
    `
};

async function createMissingTables() {
    console.log('🔧 Création des tables manquantes...\n');
    
    for (const [tableName, schema] of Object.entries(tableSchemas)) {
        try {
            await pool.query(schema);
            console.log(`✅ Table ${tableName} créée/vérifiée`);
        } catch (error) {
            console.log(`❌ Erreur lors de la création de ${tableName}: ${error.message}`);
        }
    }
}

async function migrateTable(tableName) {
    try {
        console.log(`📊 Migration de la table: ${tableName}`);
        
        // Récupérer les données de Supabase
        const { data, error } = await supabase
            .from(tableName)
            .select('*');

        if (error) {
            console.log(`❌ Erreur Supabase pour ${tableName}: ${error.message}`);
            return { success: false, error: error.message, records: 0 };
        }

        if (!data || data.length === 0) {
            console.log(`⚠️  ${tableName}: Aucune donnée à migrer`);
            return { success: true, records: 0 };
        }

        // Vider la table PostgreSQL existante
        await pool.query(`TRUNCATE TABLE ${tableName} RESTART IDENTITY CASCADE`);
        
        let migratedCount = 0;
        const errors = [];

        // Migrer chaque enregistrement
        for (const record of data) {
            try {
                const columns = Object.keys(record);
                const values = Object.values(record);
                const placeholders = values.map((_, index) => `$${index + 1}`).join(', ');
                
                const query = `
                    INSERT INTO ${tableName} (${columns.join(', ')})
                    VALUES (${placeholders})
                `;
                
                await pool.query(query, values);
                migratedCount++;
            } catch (insertError) {
                errors.push({
                    record: record.id || 'unknown',
                    error: insertError.message
                });
            }
        }

        console.log(`✅ ${tableName}: ${migratedCount}/${data.length} enregistrements migrés`);
        
        if (errors.length > 0) {
            console.log(`⚠️  ${tableName}: ${errors.length} erreurs d'insertion`);
        }

        return { 
            success: true, 
            records: migratedCount, 
            total: data.length,
            errors: errors 
        };

    } catch (error) {
        console.log(`💥 Erreur système pour ${tableName}: ${error.message}`);
        return { success: false, error: error.message, records: 0 };
    }
}

async function migrateAllTables() {
    console.log('🚀 MIGRATION COMPLÈTE DE TOUTES LES TABLES SUPABASE VERS POSTGRESQL');
    console.log('==================================================================\n');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const report = {
        timestamp,
        migration_summary: {
            total_tables: discoveredTables.length,
            successful_migrations: 0,
            failed_migrations: 0,
            total_records_migrated: 0,
            total_errors: 0
        },
        table_results: {},
        errors: []
    };

    // Créer les tables manquantes
    await createMissingTables();
    console.log('');

    // Migrer chaque table
    for (const tableName of discoveredTables) {
        const result = await migrateTable(tableName);
        
        report.table_results[tableName] = result;
        
        if (result.success) {
            report.migration_summary.successful_migrations++;
            report.migration_summary.total_records_migrated += result.records || 0;
            if (result.errors) {
                report.migration_summary.total_errors += result.errors.length;
            }
        } else {
            report.migration_summary.failed_migrations++;
            report.errors.push({
                table: tableName,
                error: result.error
            });
        }
    }

    // Sauvegarder le rapport
    const reportFileName = `complete-migration-report-${timestamp}.json`;
    fs.writeFileSync(reportFileName, JSON.stringify(report, null, 2));

    // Afficher le résumé final
    console.log('\n📋 RÉSUMÉ DE LA MIGRATION COMPLÈTE');
    console.log('==================================');
    console.log(`📊 Tables traitées: ${report.migration_summary.total_tables}`);
    console.log(`✅ Migrations réussies: ${report.migration_summary.successful_migrations}`);
    console.log(`❌ Migrations échouées: ${report.migration_summary.failed_migrations}`);
    console.log(`📈 Total des enregistrements migrés: ${report.migration_summary.total_records_migrated}`);
    console.log(`⚠️  Total des erreurs: ${report.migration_summary.total_errors}`);
    console.log(`📄 Rapport sauvegardé: ${reportFileName}\n`);

    // Détails par table
    console.log('📋 DÉTAILS PAR TABLE:');
    console.log('=====================');
    Object.entries(report.table_results).forEach(([tableName, result]) => {
        if (result.success) {
            const errorInfo = result.errors && result.errors.length > 0 
                ? ` (${result.errors.length} erreurs)` 
                : '';
            console.log(`✅ ${tableName}: ${result.records}/${result.total || result.records} enregistrements${errorInfo}`);
        } else {
            console.log(`❌ ${tableName}: Échec - ${result.error}`);
        }
    });

    if (report.errors.length > 0) {
        console.log('\n❌ ERREURS GLOBALES:');
        console.log('====================');
        report.errors.forEach(error => {
            console.log(`❌ ${error.table}: ${error.error}`);
        });
    }

    return report;
}

// Exécuter la migration complète
migrateAllTables()
    .then(report => {
        console.log('\n🎉 Migration complète terminée!');
        console.log(`📊 ${report.migration_summary.total_records_migrated} enregistrements migrés au total`);
        process.exit(0);
    })
    .catch(error => {
        console.error('💥 Erreur lors de la migration complète:', error);
        process.exit(1);
    })
    .finally(() => {
        pool.end();
    });