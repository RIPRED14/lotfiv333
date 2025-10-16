const { Pool } = require('pg');
require('dotenv').config();

// Configuration PostgreSQL
const pgPool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'postgres',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

async function addMissingColumns() {
  console.log('🔧 AJOUT DES COLONNES MANQUANTES À POSTGRESQL');
  console.log('=============================================');

  try {
    // Ajouter les colonnes manquantes
    const alterQueries = [
      'ALTER TABLE samples ADD COLUMN IF NOT EXISTS aj_dlc VARCHAR(255);',
      'ALTER TABLE samples ADD COLUMN IF NOT EXISTS acidity DECIMAL(4,2);'
    ];

    for (const query of alterQueries) {
      try {
        await pgPool.query(query);
        console.log('✅ Colonne ajoutée:', query);
      } catch (error) {
        console.log('⚠️ Colonne déjà existante ou erreur:', error.message);
      }
    }

    // Vérifier la structure de la table
    console.log('\n🔍 Vérification de la structure de la table:');
    const { rows } = await pgPool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'samples' 
      ORDER BY ordinal_position;
    `);

    console.log('📊 Colonnes disponibles:');
    rows.forEach((row, index) => {
      console.log(`${index + 1}. ${row.column_name} (${row.data_type}) - ${row.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    console.log('\n✅ Colonnes ajoutées avec succès!');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await pgPool.end();
  }
}

addMissingColumns();