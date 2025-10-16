const { Pool } = require('pg');

// Configuration PostgreSQL
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'password',
    port: 5432,
});

async function verifyMigrationIntegrity() {
    console.log('🔍 VÉRIFICATION DE L\'INTÉGRITÉ DE LA MIGRATION');
    console.log('===============================================\n');
    
    const verificationReport = {
        timestamp: new Date().toISOString(),
        total_tables_verified: 0,
        tables_with_data: 0,
        tables_empty: 0,
        total_records: 0,
        table_details: {}
    };

    try {
        // Obtenir la liste de toutes les tables
        const tablesResult = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_type = 'BASE TABLE'
            ORDER BY table_name
        `);

        console.log('📊 Tables trouvées dans PostgreSQL:');
        console.log('===================================');
        
        for (const table of tablesResult.rows) {
            const tableName = table.table_name;
            verificationReport.total_tables_verified++;
            
            try {
                // Compter les enregistrements
                const countResult = await pool.query(`SELECT COUNT(*) as count FROM ${tableName}`);
                const recordCount = parseInt(countResult.rows[0].count);
                
                // Obtenir les colonnes
                const columnsResult = await pool.query(`
                    SELECT column_name, data_type, is_nullable
                    FROM information_schema.columns 
                    WHERE table_name = $1
                    ORDER BY ordinal_position
                `, [tableName]);
                
                const columns = columnsResult.rows;
                
                // Obtenir un échantillon de données (5 premiers enregistrements)
                let sampleData = [];
                if (recordCount > 0) {
                    const sampleResult = await pool.query(`SELECT * FROM ${tableName} LIMIT 5`);
                    sampleData = sampleResult.rows;
                    verificationReport.tables_with_data++;
                } else {
                    verificationReport.tables_empty++;
                }
                
                verificationReport.total_records += recordCount;
                verificationReport.table_details[tableName] = {
                    record_count: recordCount,
                    column_count: columns.length,
                    columns: columns.map(col => ({
                        name: col.column_name,
                        type: col.data_type,
                        nullable: col.is_nullable === 'YES'
                    })),
                    sample_data: sampleData
                };
                
                console.log(`✅ ${tableName}: ${recordCount} enregistrements, ${columns.length} colonnes`);
                
            } catch (error) {
                console.log(`❌ Erreur lors de la vérification de ${tableName}: ${error.message}`);
                verificationReport.table_details[tableName] = {
                    error: error.message
                };
            }
        }
        
        console.log('\n📋 RÉSUMÉ DE LA VÉRIFICATION');
        console.log('============================');
        console.log(`📊 Total des tables vérifiées: ${verificationReport.total_tables_verified}`);
        console.log(`📈 Tables avec données: ${verificationReport.tables_with_data}`);
        console.log(`📉 Tables vides: ${verificationReport.tables_empty}`);
        console.log(`🔢 Total des enregistrements: ${verificationReport.total_records}`);
        
        // Vérifications spécifiques pour les tables importantes
        console.log('\n🔍 VÉRIFICATIONS SPÉCIFIQUES');
        console.log('============================');
        
        const importantTables = ['samples', 'product_thresholds', 'notifications', 'sites'];
        
        for (const tableName of importantTables) {
            if (verificationReport.table_details[tableName]) {
                const tableInfo = verificationReport.table_details[tableName];
                if (tableInfo.record_count > 0) {
                    console.log(`✅ ${tableName}: ${tableInfo.record_count} enregistrements - OK`);
                } else {
                    console.log(`⚠️  ${tableName}: Table vide - Vérification nécessaire`);
                }
            } else {
                console.log(`❌ ${tableName}: Table non trouvée`);
            }
        }
        
        // Vérifier les relations entre tables
        console.log('\n🔗 VÉRIFICATION DES RELATIONS');
        console.log('=============================');
        
        // Vérifier si les samples ont des sites valides
        if (verificationReport.table_details['samples'] && verificationReport.table_details['sites']) {
            try {
                const orphanSamplesResult = await pool.query(`
                    SELECT COUNT(*) as count 
                    FROM samples s 
                    LEFT JOIN sites st ON s.site = st.nom 
                    WHERE s.site IS NOT NULL AND st.nom IS NULL
                `);
                
                const orphanCount = parseInt(orphanSamplesResult.rows[0].count);
                if (orphanCount === 0) {
                    console.log('✅ Toutes les références de sites dans samples sont valides');
                } else {
                    console.log(`⚠️  ${orphanCount} échantillons avec des références de sites invalides`);
                }
            } catch (error) {
                console.log(`❌ Erreur lors de la vérification des relations: ${error.message}`);
            }
        }
        
        // Sauvegarder le rapport de vérification
        const fs = require('fs');
        const reportFileName = `migration-integrity-report-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
        fs.writeFileSync(reportFileName, JSON.stringify(verificationReport, null, 2));
        
        console.log(`\n📄 Rapport de vérification sauvegardé: ${reportFileName}`);
        
        return verificationReport;
        
    } catch (error) {
        console.error('❌ Erreur lors de la vérification:', error);
        throw error;
    } finally {
        await pool.end();
    }
}

// Exécuter la vérification
verifyMigrationIntegrity()
    .then(report => {
        console.log('\n🎉 Vérification de l\'intégrité terminée!');
        console.log(`📊 ${report.total_records} enregistrements vérifiés dans ${report.total_tables_verified} tables`);
    })
    .catch(error => {
        console.error('💥 Erreur lors de la vérification:', error);
        process.exit(1);
    });