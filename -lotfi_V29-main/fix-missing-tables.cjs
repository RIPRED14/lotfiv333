const { Pool } = require('pg');

// Configuration PostgreSQL
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'password',
    port: 5432,
});

async function fixMissingTables() {
    console.log('🔧 Correction des tables manquantes et des erreurs de colonnes...\n');
    
    try {
        // 1. Créer la table audit_logs
        console.log('📊 Création de la table audit_logs...');
        await pool.query(`
            CREATE TABLE IF NOT EXISTS audit_logs (
                id SERIAL PRIMARY KEY,
                table_name VARCHAR(255),
                record_id INTEGER,
                action VARCHAR(50),
                old_values JSONB,
                new_values JSONB,
                user_id VARCHAR(255),
                ip_address INET,
                user_agent TEXT,
                session_id VARCHAR(255),
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                change_reason TEXT,
                change_category VARCHAR(100),
                impact_level VARCHAR(50)
            );
        `);
        console.log('✅ Table audit_logs créée avec succès');

        // 2. Corriger la table change_history - ajouter les colonnes manquantes
        console.log('📊 Correction de la table change_history...');
        
        // Vérifier les colonnes existantes
        const columnsResult = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'change_history'
        `);
        
        const existingColumns = columnsResult.rows.map(row => row.column_name);
        console.log('📋 Colonnes existantes dans change_history:', existingColumns);

        // Ajouter les colonnes manquantes si nécessaire
        const requiredColumns = [
            { name: 'sample_id', type: 'VARCHAR(255)' },
            { name: 'form_id', type: 'INTEGER' },
            { name: 'field_name', type: 'VARCHAR(255)' },
            { name: 'old_value', type: 'TEXT' },
            { name: 'new_value', type: 'TEXT' },
            { name: 'changed_by', type: 'VARCHAR(255)' },
            { name: 'changed_at', type: 'TIMESTAMP' }
        ];

        for (const column of requiredColumns) {
            if (!existingColumns.includes(column.name)) {
                try {
                    await pool.query(`ALTER TABLE change_history ADD COLUMN ${column.name} ${column.type}`);
                    console.log(`✅ Colonne ${column.name} ajoutée à change_history`);
                } catch (error) {
                    console.log(`⚠️  Erreur lors de l'ajout de ${column.name}: ${error.message}`);
                }
            }
        }

        // 3. Corriger la table batch_numbers - ajouter les colonnes manquantes
        console.log('📊 Correction de la table batch_numbers...');
        
        const batchColumnsResult = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'batch_numbers'
        `);
        
        const existingBatchColumns = batchColumnsResult.rows.map(row => row.column_name);
        console.log('📋 Colonnes existantes dans batch_numbers:', existingBatchColumns);

        const requiredBatchColumns = [
            { name: 'site_id', type: 'INTEGER' },
            { name: 'created_by', type: 'VARCHAR(255)' }
        ];

        for (const column of requiredBatchColumns) {
            if (!existingBatchColumns.includes(column.name)) {
                try {
                    await pool.query(`ALTER TABLE batch_numbers ADD COLUMN ${column.name} ${column.type}`);
                    console.log(`✅ Colonne ${column.name} ajoutée à batch_numbers`);
                } catch (error) {
                    console.log(`⚠️  Erreur lors de l'ajout de ${column.name}: ${error.message}`);
                }
            }
        }

        console.log('\n🎉 Correction des tables terminée avec succès!');
        
    } catch (error) {
        console.error('❌ Erreur lors de la correction des tables:', error);
    } finally {
        await pool.end();
    }
}

// Exécuter la correction
fixMissingTables();