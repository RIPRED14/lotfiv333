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

async function verifyMigrationIntegrity() {
  console.log('🔍 Vérification de l\'intégrité des données migrées...\n');

  try {
    // Connexion à PostgreSQL
    console.log('🔗 Connexion à PostgreSQL...');
    const client = await pool.connect();
    console.log('✅ Connexion PostgreSQL établie\n');

    // Charger les données sources pour comparaison
    console.log('📁 Chargement des données sources...');
    const files = fs.readdirSync('.');
    const dataFiles = files.filter(file => file.startsWith('supabase-full-data-') && file.endsWith('.json'));
    
    if (dataFiles.length === 0) {
      throw new Error('Aucun fichier de données Supabase trouvé pour comparaison');
    }

    const latestDataFile = dataFiles.sort().reverse()[0];
    const sourceData = JSON.parse(fs.readFileSync(latestDataFile, 'utf8'));
    const sourceSamples = sourceData.samples;
    
    console.log(`✅ ${sourceSamples.length} échantillons sources chargés\n`);

    // Vérification 1: Nombre total d'enregistrements
    console.log('📊 VÉRIFICATION 1: Nombre total d\'enregistrements');
    const totalCount = await client.query('SELECT COUNT(*) FROM samples');
    const dbCount = parseInt(totalCount.rows[0].count);
    const sourceCount = sourceSamples.length;
    
    console.log(`   Source Supabase: ${sourceCount} échantillons`);
    console.log(`   PostgreSQL: ${dbCount} échantillons`);
    
    if (dbCount === sourceCount) {
      console.log('   ✅ Nombre d\'enregistrements correct\n');
    } else {
      console.log('   ❌ Différence dans le nombre d\'enregistrements!\n');
    }

    // Vérification 2: Intégrité des IDs
    console.log('🔑 VÉRIFICATION 2: Intégrité des IDs');
    const sourceIds = sourceSamples.map(s => s.id).sort();
    const dbIds = await client.query('SELECT id FROM samples ORDER BY id');
    const dbIdList = dbIds.rows.map(row => row.id).sort();
    
    const missingIds = sourceIds.filter(id => !dbIdList.includes(id));
    const extraIds = dbIdList.filter(id => !sourceIds.includes(id));
    
    console.log(`   IDs sources: ${sourceIds.length}`);
    console.log(`   IDs en base: ${dbIdList.length}`);
    
    if (missingIds.length === 0 && extraIds.length === 0) {
      console.log('   ✅ Tous les IDs sont présents et corrects\n');
    } else {
      console.log(`   ❌ IDs manquants: ${missingIds.length}`);
      console.log(`   ❌ IDs supplémentaires: ${extraIds.length}\n`);
    }

    // Vérification 3: Répartition par statut
    console.log('📈 VÉRIFICATION 3: Répartition par statut');
    
    // Compter dans les données sources
    const sourceStatusCount = {};
    sourceSamples.forEach(sample => {
      const status = sample.status || 'null';
      sourceStatusCount[status] = (sourceStatusCount[status] || 0) + 1;
    });
    
    // Compter dans PostgreSQL
    const dbStatusQuery = await client.query(`
      SELECT 
        COALESCE(status, 'null') as status, 
        COUNT(*) as count 
      FROM samples 
      GROUP BY status 
      ORDER BY count DESC
    `);
    
    const dbStatusCount = {};
    dbStatusQuery.rows.forEach(row => {
      dbStatusCount[row.status] = parseInt(row.count);
    });
    
    console.log('   Comparaison par statut:');
    const allStatuses = [...new Set([...Object.keys(sourceStatusCount), ...Object.keys(dbStatusCount)])];
    
    let statusMatch = true;
    allStatuses.forEach(status => {
      const sourceCount = sourceStatusCount[status] || 0;
      const dbCount = dbStatusCount[status] || 0;
      const match = sourceCount === dbCount ? '✅' : '❌';
      
      if (sourceCount !== dbCount) statusMatch = false;
      
      console.log(`     ${status}: Source=${sourceCount}, DB=${dbCount} ${match}`);
    });
    
    console.log(`   ${statusMatch ? '✅' : '❌'} Répartition par statut ${statusMatch ? 'correcte' : 'incorrecte'}\n`);

    // Vérification 4: Répartition par résultat
    console.log('🎯 VÉRIFICATION 4: Répartition par résultat');
    
    // Compter dans les données sources
    const sourceResultCount = {};
    sourceSamples.forEach(sample => {
      const result = sample.resultat || 'null';
      sourceResultCount[result] = (sourceResultCount[result] || 0) + 1;
    });
    
    // Compter dans PostgreSQL
    const dbResultQuery = await client.query(`
      SELECT 
        COALESCE(resultat, 'null') as resultat, 
        COUNT(*) as count 
      FROM samples 
      GROUP BY resultat 
      ORDER BY count DESC
    `);
    
    const dbResultCount = {};
    dbResultQuery.rows.forEach(row => {
      dbResultCount[row.resultat] = parseInt(row.count);
    });
    
    console.log('   Comparaison par résultat:');
    const allResults = [...new Set([...Object.keys(sourceResultCount), ...Object.keys(dbResultCount)])];
    
    let resultMatch = true;
    allResults.forEach(result => {
      const sourceCount = sourceResultCount[result] || 0;
      const dbCount = dbResultCount[result] || 0;
      const match = sourceCount === dbCount ? '✅' : '❌';
      
      if (sourceCount !== dbCount) resultMatch = false;
      
      console.log(`     ${result}: Source=${sourceCount}, DB=${dbCount} ${match}`);
    });
    
    console.log(`   ${resultMatch ? '✅' : '❌'} Répartition par résultat ${resultMatch ? 'correcte' : 'incorrecte'}\n`);

    // Vérification 5: Échantillonnage de données spécifiques
    console.log('🔬 VÉRIFICATION 5: Échantillonnage de données spécifiques');
    
    // Prendre les 3 premiers échantillons pour vérification détaillée
    const sampleIds = sourceIds.slice(0, 3);
    
    for (const sampleId of sampleIds) {
      const sourceRecord = sourceSamples.find(s => s.id === sampleId);
      const dbRecord = await client.query('SELECT * FROM samples WHERE id = $1', [sampleId]);
      
      if (dbRecord.rows.length === 0) {
        console.log(`   ❌ Échantillon ${sampleId} non trouvé en base`);
        continue;
      }
      
      const dbData = dbRecord.rows[0];
      
      // Vérifier quelques champs clés
      const fieldsToCheck = ['number', 'product', 'status', 'resultat'];
      let recordMatch = true;
      
      fieldsToCheck.forEach(field => {
        const sourceValue = sourceRecord[field];
        const dbValue = dbData[field];
        
        if (sourceValue !== dbValue) {
          recordMatch = false;
          console.log(`   ❌ ${sampleId}.${field}: Source="${sourceValue}", DB="${dbValue}"`);
        }
      });
      
      if (recordMatch) {
        console.log(`   ✅ Échantillon ${sampleId} (${sourceRecord.number}) correct`);
      }
    }

    // Vérification 6: Structure de la table
    console.log('\n🏗️  VÉRIFICATION 6: Structure de la table');
    
    const tableStructure = await client.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'samples' 
      ORDER BY ordinal_position
    `);
    
    console.log(`   📋 ${tableStructure.rows.length} colonnes dans la table samples`);
    
    // Vérifier la présence de colonnes importantes
    const importantColumns = ['id', 'number', 'product', 'status', 'resultat', 'fabrication', 'dlc'];
    const existingColumns = tableStructure.rows.map(row => row.column_name);
    
    importantColumns.forEach(col => {
      const exists = existingColumns.includes(col);
      console.log(`     ${col}: ${exists ? '✅' : '❌'}`);
    });

    // Résumé final
    console.log('\n🎯 RÉSUMÉ DE LA VÉRIFICATION:');
    console.log('=====================================');
    
    const checks = [
      { name: 'Nombre d\'enregistrements', passed: dbCount === sourceCount },
      { name: 'Intégrité des IDs', passed: missingIds.length === 0 && extraIds.length === 0 },
      { name: 'Répartition par statut', passed: statusMatch },
      { name: 'Répartition par résultat', passed: resultMatch },
      { name: 'Structure de table', passed: importantColumns.every(col => existingColumns.includes(col)) }
    ];
    
    const passedChecks = checks.filter(c => c.passed).length;
    const totalChecks = checks.length;
    
    checks.forEach(check => {
      console.log(`   ${check.passed ? '✅' : '❌'} ${check.name}`);
    });
    
    console.log(`\n📊 Score: ${passedChecks}/${totalChecks} vérifications réussies`);
    
    if (passedChecks === totalChecks) {
      console.log('🎉 MIGRATION INTÈGRE - Toutes les vérifications sont passées!');
    } else {
      console.log('⚠️  PROBLÈMES DÉTECTÉS - Vérifiez les erreurs ci-dessus');
    }

    // Sauvegarder le rapport de vérification
    const verificationReport = {
      verification_date: new Date().toISOString(),
      source_file: latestDataFile,
      total_checks: totalChecks,
      passed_checks: passedChecks,
      checks: checks,
      counts: {
        source: sourceCount,
        database: dbCount
      },
      status_distribution: {
        source: sourceStatusCount,
        database: dbStatusCount
      },
      result_distribution: {
        source: sourceResultCount,
        database: dbResultCount
      }
    };

    fs.writeFileSync('verification-report.json', JSON.stringify(verificationReport, null, 2));
    console.log('\n📋 Rapport de vérification sauvegardé: verification-report.json');

    client.release();
    return verificationReport;

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

// Exécuter la vérification
verifyMigrationIntegrity()
  .then((report) => {
    console.log('\n🔍 Vérification terminée!');
    console.log(`📊 ${report.passed_checks}/${report.total_checks} vérifications réussies`);
    process.exit(report.passed_checks === report.total_checks ? 0 : 1);
  })
  .catch((error) => {
    console.error('\n❌ ÉCHEC DE LA VÉRIFICATION:', error.message);
    process.exit(1);
  });