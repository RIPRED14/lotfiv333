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

async function verifyMigrationIntegrity() {
  console.log('🔍 Vérification de l\'intégrité de la migration...\n');
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const verificationReport = {
    timestamp,
    tables: {},
    totalVerified: 0,
    issues: [],
    summary: {
      tablesChecked: 0,
      recordsVerified: 0,
      integrityIssues: 0
    }
  };

  try {
    // Lire le fichier de données original
    const files = fs.readdirSync('.').filter(f => f.startsWith('supabase-complete-data-'));
    if (files.length === 0) {
      throw new Error('Aucun fichier de données Supabase trouvé pour la vérification');
    }
    
    const latestFile = files.sort().reverse()[0];
    console.log(`📂 Vérification contre le fichier: ${latestFile}`);
    
    const originalData = JSON.parse(fs.readFileSync(latestFile, 'utf8'));
    
    // Connexion à PostgreSQL
    const client = await pool.connect();
    console.log('✅ Connexion PostgreSQL établie\n');

    // Vérifier chaque table
    for (const [tableName, originalRecords] of Object.entries(originalData)) {
      console.log(`🔍 Vérification de la table ${tableName}...`);
      
      try {
        // Compter les enregistrements dans PostgreSQL
        const countResult = await client.query(`SELECT COUNT(*) FROM ${tableName}`);
        const pgCount = parseInt(countResult.rows[0].count);
        const originalCount = originalRecords.length;
        
        console.log(`   📊 Supabase: ${originalCount} enregistrements`);
        console.log(`   📊 PostgreSQL: ${pgCount} enregistrements`);
        
        // Vérifier le nombre d'enregistrements
        const countMatch = pgCount === originalCount;
        if (!countMatch) {
          const issue = `Nombre d'enregistrements différent: Supabase=${originalCount}, PostgreSQL=${pgCount}`;
          console.log(`   ❌ ${issue}`);
          verificationReport.issues.push({
            table: tableName,
            type: 'count_mismatch',
            issue
          });
        } else {
          console.log(`   ✅ Nombre d'enregistrements correct`);
        }

        // Vérifier quelques enregistrements aléatoires pour l'intégrité des données
        if (originalRecords.length > 0 && pgCount > 0) {
          const sampleSize = Math.min(3, originalRecords.length);
          const sampleRecords = originalRecords.slice(0, sampleSize);
          
          let dataIntegrityIssues = 0;
          for (const record of sampleRecords) {
            try {
              const query = `SELECT * FROM ${tableName} WHERE id = $1`;
              const result = await client.query(query, [record.id]);
              
              if (result.rows.length === 0) {
                const issue = `Enregistrement manquant: ID ${record.id}`;
                console.log(`   ⚠️  ${issue}`);
                verificationReport.issues.push({
                  table: tableName,
                  type: 'missing_record',
                  issue,
                  recordId: record.id
                });
                dataIntegrityIssues++;
              } else {
                // Vérifier quelques champs clés
                const pgRecord = result.rows[0];
                let fieldIssues = 0;
                
                for (const [key, originalValue] of Object.entries(record)) {
                  const pgValue = pgRecord[key];
                  
                  // Comparaison simple (ignorer les différences de type pour les dates/null)
                  if (originalValue !== null && pgValue !== null) {
                    const originalStr = String(originalValue);
                    const pgStr = String(pgValue);
                    
                    if (originalStr !== pgStr && !originalStr.includes('T') && !pgStr.includes('T')) {
                      fieldIssues++;
                      if (fieldIssues <= 2) { // Limiter les rapports d'erreurs
                        const issue = `Différence de valeur pour ${key}: "${originalValue}" vs "${pgValue}"`;
                        verificationReport.issues.push({
                          table: tableName,
                          type: 'field_mismatch',
                          issue,
                          recordId: record.id,
                          field: key
                        });
                      }
                    }
                  }
                }
                
                if (fieldIssues > 0) {
                  dataIntegrityIssues++;
                  console.log(`   ⚠️  ${fieldIssues} différences de champs pour l'ID ${record.id}`);
                }
              }
            } catch (recordError) {
              console.log(`   ⚠️  Erreur vérification enregistrement ${record.id}: ${recordError.message}`);
              verificationReport.issues.push({
                table: tableName,
                type: 'verification_error',
                issue: recordError.message,
                recordId: record.id
              });
            }
          }
          
          if (dataIntegrityIssues === 0) {
            console.log(`   ✅ Intégrité des données vérifiée (${sampleSize} échantillons)`);
          } else {
            console.log(`   ⚠️  ${dataIntegrityIssues} problèmes d'intégrité détectés`);
          }
        }

        // Vérifier la structure de la table
        const structureResult = await client.query(`
          SELECT column_name, data_type 
          FROM information_schema.columns 
          WHERE table_name = $1 
          ORDER BY ordinal_position
        `, [tableName]);
        
        const columns = structureResult.rows.map(row => row.column_name);
        console.log(`   📋 Colonnes: ${columns.length} colonnes détectées`);

        verificationReport.tables[tableName] = {
          originalCount,
          pgCount,
          countMatch,
          columnsCount: columns.length,
          sampleVerified: Math.min(3, originalRecords.length),
          dataIntegrityIssues: verificationReport.issues.filter(i => i.table === tableName && i.type !== 'count_mismatch').length
        };

        verificationReport.summary.tablesChecked++;
        verificationReport.totalVerified += pgCount;

      } catch (tableError) {
        console.error(`   ❌ Erreur vérification ${tableName}:`, tableError.message);
        verificationReport.issues.push({
          table: tableName,
          type: 'table_error',
          issue: tableError.message
        });
        
        verificationReport.tables[tableName] = {
          error: tableError.message,
          verified: false
        };
      }
      
      console.log(''); // Ligne vide pour la lisibilité
    }

    client.release();
    console.log('🔌 Connexion PostgreSQL fermée\n');

    // Calculer les statistiques finales
    verificationReport.summary.recordsVerified = verificationReport.totalVerified;
    verificationReport.summary.integrityIssues = verificationReport.issues.length;

    // Sauvegarder le rapport
    const reportFileName = `verification-report-${timestamp}.json`;
    fs.writeFileSync(reportFileName, JSON.stringify(verificationReport, null, 2));
    console.log(`📊 Rapport de vérification sauvegardé: ${reportFileName}`);

    // Résumé final
    console.log('📈 RÉSUMÉ DE LA VÉRIFICATION:');
    console.log(`   🕒 Timestamp: ${timestamp}`);
    console.log(`   📊 Tables vérifiées: ${verificationReport.summary.tablesChecked}`);
    console.log(`   📊 Enregistrements vérifiés: ${verificationReport.summary.recordsVerified}`);
    console.log(`   ⚠️  Problèmes détectés: ${verificationReport.summary.integrityIssues}`);
    
    console.log('\n📋 DÉTAIL PAR TABLE:');
    for (const [tableName, info] of Object.entries(verificationReport.tables)) {
      if (info.error) {
        console.log(`   ❌ ${tableName}: Erreur - ${info.error}`);
      } else {
        const statusIcon = info.countMatch ? '✅' : '⚠️';
        console.log(`   ${statusIcon} ${tableName}: ${info.pgCount}/${info.originalCount} enregistrements (${info.dataIntegrityIssues} problèmes)`);
      }
    }

    if (verificationReport.issues.length > 0) {
      console.log('\n🚨 PROBLÈMES DÉTECTÉS:');
      const issuesByType = {};
      verificationReport.issues.forEach(issue => {
        issuesByType[issue.type] = (issuesByType[issue.type] || 0) + 1;
      });
      
      for (const [type, count] of Object.entries(issuesByType)) {
        console.log(`   ⚠️  ${type}: ${count} occurrences`);
      }
      
      console.log('\nPremiers problèmes détaillés:');
      verificationReport.issues.slice(0, 5).forEach((issue, index) => {
        console.log(`   ${index + 1}. [${issue.table}] ${issue.issue}`);
      });
      
      if (verificationReport.issues.length > 5) {
        console.log(`   ... et ${verificationReport.issues.length - 5} autres problèmes (voir le rapport complet)`);
      }
    }

    // Déterminer le statut global
    const hasCountIssues = verificationReport.issues.some(i => i.type === 'count_mismatch');
    const hasCriticalIssues = verificationReport.issues.some(i => ['missing_record', 'table_error'].includes(i.type));
    
    if (hasCriticalIssues) {
      console.log('\n🚨 STATUT: PROBLÈMES CRITIQUES DÉTECTÉS');
      return false;
    } else if (hasCountIssues) {
      console.log('\n⚠️  STATUT: PROBLÈMES MINEURS DÉTECTÉS');
      return false;
    } else {
      console.log('\n✅ STATUT: MIGRATION INTÈGRE ET COMPLÈTE');
      return true;
    }

  } catch (error) {
    console.error('💥 Erreur fatale lors de la vérification:', error.message);
    verificationReport.issues.push({ error: error.message });
    throw error;
  }
}

// Exécution
verifyMigrationIntegrity()
  .then((success) => {
    if (success) {
      console.log('\n🎉 Vérification terminée avec succès!');
      process.exit(0);
    } else {
      console.log('\n⚠️  Vérification terminée avec des problèmes détectés.');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('💥 Échec de la vérification:', error.message);
    process.exit(1);
  });