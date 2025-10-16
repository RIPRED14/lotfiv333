const { Pool } = require('pg');
require('dotenv').config({ path: './server/.env' });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'lotfi_quality_control',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function listGammes() {
  try {
    console.log('🔍 Recherche des gammes de produits dans PostgreSQL...\n');

    // Récupérer toutes les gammes distinctes
    const gammeQuery = `
      SELECT DISTINCT product as gamme, COUNT(*) as nombre_echantillons
      FROM samples 
      WHERE product IS NOT NULL AND product != ''
      GROUP BY product
      ORDER BY nombre_echantillons DESC, product ASC
    `;

    const result = await pool.query(gammeQuery);
    
    if (result.rows.length === 0) {
      console.log('❌ Aucune gamme trouvée dans la base de données');
      return;
    }

    console.log(`📊 ${result.rows.length} gammes de produits trouvées:\n`);
    
    result.rows.forEach((row, index) => {
      console.log(`${index + 1}. 📦 ${row.gamme} (${row.nombre_echantillons} échantillons)`);
    });

    console.log('\n📋 Détail par statut:');
    
    // Récupérer le détail par statut pour chaque gamme
    const detailQuery = `
      SELECT 
        product as gamme,
        status,
        resultat,
        COUNT(*) as nombre
      FROM samples 
      WHERE product IS NOT NULL AND product != ''
      GROUP BY product, status, resultat
      ORDER BY product, status, resultat
    `;

    const detailResult = await pool.query(detailQuery);
    
    // Organiser les résultats par gamme
    const gammeDetails = {};
    detailResult.rows.forEach(row => {
      if (!gammeDetails[row.gamme]) {
        gammeDetails[row.gamme] = [];
      }
      gammeDetails[row.gamme].push({
        status: row.status,
        resultat: row.resultat,
        nombre: row.nombre
      });
    });

    // Afficher le détail
    Object.keys(gammeDetails).forEach(gamme => {
      console.log(`\n🔸 ${gamme}:`);
      gammeDetails[gamme].forEach(detail => {
        const statusIcon = detail.status === 'archived' ? '📁' : 
                          detail.status === 'analyses_en_cours' ? '🔬' : 
                          detail.status === 'waiting_reading' ? '⏳' : '📋';
        const resultatIcon = detail.resultat === 'Conforme' ? '✅' : 
                            detail.resultat === 'Non-conforme' ? '❌' : '⏸️';
        console.log(`   ${statusIcon} ${detail.status} ${resultatIcon} ${detail.resultat || 'En attente'}: ${detail.nombre}`);
      });
    });

    console.log('\n✅ Liste des gammes terminée !');

  } catch (error) {
    console.error('❌ Erreur lors de la récupération des gammes:', error.message);
  } finally {
    await pool.end();
  }
}

listGammes();