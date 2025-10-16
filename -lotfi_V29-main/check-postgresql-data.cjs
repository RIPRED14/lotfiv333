const { Pool } = require('pg');

// Configuration PostgreSQL
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: 'password'
});

async function checkPostgreSQLData() {
  try {
    console.log('🔍 Vérification des données dans PostgreSQL...\n');
    
    // Compter le total d'échantillons
    const totalResult = await pool.query('SELECT COUNT(*) as total FROM samples');
    console.log(`📊 Total d'échantillons: ${totalResult.rows[0].total}`);
    
    // Grouper par statut et résultat
    const statusResult = await pool.query(`
      SELECT status, resultat, COUNT(*) as count 
      FROM samples 
      GROUP BY status, resultat 
      ORDER BY status, resultat
    `);
    
    console.log('\n📋 Répartition par statut et résultat:');
    statusResult.rows.forEach(row => {
      console.log(`- ${row.status} (${row.resultat}): ${row.count} échantillons`);
    });
    
    // Afficher quelques exemples
    const samplesResult = await pool.query(`
      SELECT id, product, status, resultat, created_at 
      FROM samples 
      ORDER BY created_at DESC 
      LIMIT 5
    `);
    
    console.log('\n🔍 Exemples d\'échantillons:');
    samplesResult.rows.forEach(sample => {
      console.log(`- ${sample.product} (${sample.status}) - ${sample.resultat}`);
    });
    
    console.log('\n✅ Vérification terminée !');
    
  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  } finally {
    await pool.end();
  }
}

checkPostgreSQLData();