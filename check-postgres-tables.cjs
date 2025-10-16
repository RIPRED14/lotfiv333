const { Pool } = require('pg');

// Configuration PostgreSQL (utilise les mêmes paramètres que le serveur)
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: 'password',
  port: 5432,
});

async function checkPostgresTables() {
  console.log('🔍 Vérification des tables PostgreSQL...\n');

  try {
    // Connexion à PostgreSQL
    console.log('🔗 Connexion à PostgreSQL...');
    const client = await pool.connect();
    console.log('✅ Connexion PostgreSQL établie\n');

    // Vérifier la base de données actuelle
    console.log('📊 INFORMATIONS DE LA BASE DE DONNÉES:');
    const dbInfo = await client.query('SELECT current_database(), current_user, version()');
    console.log(`   Base de données: ${dbInfo.rows[0].current_database}`);
    console.log(`   Utilisateur: ${dbInfo.rows[0].current_user}`);
    console.log(`   Version: ${dbInfo.rows[0].version.split(' ')[0]} ${dbInfo.rows[0].version.split(' ')[1]}\n`);

    // Lister tous les schémas
    console.log('🏗️  SCHÉMAS DISPONIBLES:');
    const schemas = await client.query(`
      SELECT schema_name 
      FROM information_schema.schemata 
      WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
      ORDER BY schema_name
    `);
    
    schemas.rows.forEach(row => {
      console.log(`   📁 ${row.schema_name}`);
    });
    console.log('');

    // Lister toutes les tables dans tous les schémas
    console.log('📋 TOUTES LES TABLES:');
    const allTables = await client.query(`
      SELECT 
        table_schema,
        table_name,
        table_type
      FROM information_schema.tables 
      WHERE table_schema NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
      ORDER BY table_schema, table_name
    `);

    if (allTables.rows.length === 0) {
      console.log('   ❌ Aucune table trouvée dans la base de données\n');
    } else {
      console.log(`   ✅ ${allTables.rows.length} table(s) trouvée(s):\n`);
      
      let currentSchema = '';
      allTables.rows.forEach(row => {
        if (row.table_schema !== currentSchema) {
          currentSchema = row.table_schema;
          console.log(`   📁 Schéma: ${currentSchema}`);
        }
        console.log(`     📄 ${row.table_name} (${row.table_type})`);
      });
      console.log('');
    }

    // Vérifier spécifiquement la table samples
    console.log('🔍 VÉRIFICATION SPÉCIFIQUE DE LA TABLE SAMPLES:');
    
    const samplesCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'samples'
      );
    `);

    if (samplesCheck.rows[0].exists) {
      console.log('   ✅ Table samples trouvée dans le schéma public');
      
      // Compter les enregistrements
      const count = await client.query('SELECT COUNT(*) FROM samples');
      console.log(`   📊 Nombre d'enregistrements: ${count.rows[0].count}`);
      
      // Afficher la structure
      const structure = await client.query(`
        SELECT 
          column_name, 
          data_type, 
          is_nullable,
          column_default
        FROM information_schema.columns 
        WHERE table_name = 'samples' 
        AND table_schema = 'public'
        ORDER BY ordinal_position
        LIMIT 10
      `);
      
      console.log('   📋 Structure (10 premières colonnes):');
      structure.rows.forEach(col => {
        console.log(`     - ${col.column_name}: ${col.data_type} ${col.is_nullable === 'NO' ? '(NOT NULL)' : ''}`);
      });
      
      // Afficher quelques exemples de données
      const sampleData = await client.query('SELECT id, number, product, status, resultat FROM samples LIMIT 3');
      console.log('\n   📄 Exemples de données:');
      sampleData.rows.forEach(row => {
        console.log(`     - ${row.number}: ${row.product} (${row.status}) - ${row.resultat || 'N/A'}`);
      });
      
    } else {
      console.log('   ❌ Table samples NON TROUVÉE dans le schéma public');
      
      // Chercher dans d'autres schémas
      const samplesInOtherSchemas = await client.query(`
        SELECT table_schema, table_name
        FROM information_schema.tables 
        WHERE table_name = 'samples'
      `);
      
      if (samplesInOtherSchemas.rows.length > 0) {
        console.log('   🔍 Table samples trouvée dans d\'autres schémas:');
        samplesInOtherSchemas.rows.forEach(row => {
          console.log(`     - ${row.table_schema}.${row.table_name}`);
        });
      }
    }

    // Vérifier les bases de données disponibles
    console.log('\n🗄️  BASES DE DONNÉES DISPONIBLES:');
    const databases = await client.query(`
      SELECT datname 
      FROM pg_database 
      WHERE datistemplate = false
      ORDER BY datname
    `);
    
    databases.rows.forEach(row => {
      const current = row.datname === dbInfo.rows[0].current_database ? ' (ACTUELLE)' : '';
      console.log(`   📊 ${row.datname}${current}`);
    });

    // Suggestions si aucune table n'est trouvée
    if (allTables.rows.length === 0) {
      console.log('\n💡 SUGGESTIONS:');
      console.log('   1. Vérifiez si vous êtes connecté à la bonne base de données');
      console.log('   2. La table samples pourrait être dans une autre base de données');
      console.log('   3. Essayez de vous connecter à la base de données "lotfi_db" si elle existe');
      console.log('   4. Vérifiez les permissions de l\'utilisateur postgres');
    }

    client.release();
    console.log('\n🎯 Vérification terminée!');

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

// Exécuter la vérification
checkPostgresTables()
  .then(() => {
    console.log('\n✅ Vérification des tables PostgreSQL terminée');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ ÉCHEC DE LA VÉRIFICATION:', error.message);
    process.exit(1);
  });