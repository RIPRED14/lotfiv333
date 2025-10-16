const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Configuration Supabase
const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(supabaseUrl, supabaseKey);

// Liste complète des tables identifiées dans les captures d'écran
const allTables = [
    // Tables déjà migrées
    'samples',
    'product_thresholds', 
    'notifications',
    'air_static_locations',
    'bacteries_types',
    'sites',
    'audit_logs',
    
    // Nouvelles tables identifiées
    'change_history',
    'form_bacteria',
    'form_samples',
    'product_bacteria',
    'produits',
    'sample_forms',
    'ufc_count_levels',
    'analyses',
    'analyses_planned',
    'batch_numbers'
];

async function extractAllSupabaseTables() {
    console.log('🔍 Extraction complète de toutes les tables Supabase...\n');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const report = {
        timestamp,
        extraction_summary: {
            total_tables_attempted: allTables.length,
            successful_extractions: 0,
            failed_extractions: 0,
            total_records: 0
        },
        tables: {},
        errors: []
    };

    for (const tableName of allTables) {
        try {
            console.log(`📊 Extraction de la table: ${tableName}`);
            
            // Récupérer les données
            const { data, error, count } = await supabase
                .from(tableName)
                .select('*', { count: 'exact' });

            if (error) {
                console.log(`❌ Erreur pour ${tableName}: ${error.message}`);
                report.errors.push({
                    table: tableName,
                    error: error.message,
                    code: error.code
                });
                report.extraction_summary.failed_extractions++;
                continue;
            }

            const recordCount = data ? data.length : 0;
            console.log(`✅ ${tableName}: ${recordCount} enregistrements`);

            // Analyser la structure si on a des données
            let columns = [];
            if (data && data.length > 0) {
                columns = Object.keys(data[0]);
            }

            report.tables[tableName] = {
                record_count: recordCount,
                columns: columns,
                column_count: columns.length,
                sample_data: data && data.length > 0 ? data.slice(0, 2) : [],
                extraction_status: 'success'
            };

            report.extraction_summary.successful_extractions++;
            report.extraction_summary.total_records += recordCount;

        } catch (err) {
            console.log(`💥 Erreur système pour ${tableName}: ${err.message}`);
            report.errors.push({
                table: tableName,
                error: err.message,
                type: 'system_error'
            });
            report.extraction_summary.failed_extractions++;
        }
    }

    // Sauvegarder le rapport complet
    const reportFileName = `supabase-complete-extraction-${timestamp}.json`;
    fs.writeFileSync(reportFileName, JSON.stringify(report, null, 2));

    // Afficher le résumé
    console.log('\n📋 RÉSUMÉ DE L\'EXTRACTION COMPLÈTE');
    console.log('=====================================');
    console.log(`📊 Tables tentées: ${report.extraction_summary.total_tables_attempted}`);
    console.log(`✅ Extractions réussies: ${report.extraction_summary.successful_extractions}`);
    console.log(`❌ Extractions échouées: ${report.extraction_summary.failed_extractions}`);
    console.log(`📈 Total des enregistrements: ${report.extraction_summary.total_records}`);
    console.log(`📄 Rapport sauvegardé: ${reportFileName}\n`);

    // Détails par table
    console.log('📋 DÉTAILS PAR TABLE:');
    console.log('=====================');
    Object.entries(report.tables).forEach(([tableName, info]) => {
        console.log(`📊 ${tableName}: ${info.record_count} enregistrements, ${info.column_count} colonnes`);
    });

    if (report.errors.length > 0) {
        console.log('\n❌ ERREURS RENCONTRÉES:');
        console.log('=======================');
        report.errors.forEach(error => {
            console.log(`❌ ${error.table}: ${error.error}`);
        });
    }

    return report;
}

// Exécuter l'extraction
extractAllSupabaseTables()
    .then(report => {
        console.log('\n🎉 Extraction complète terminée!');
        process.exit(0);
    })
    .catch(error => {
        console.error('💥 Erreur lors de l\'extraction:', error);
        process.exit(1);
    });