const { createClient } = require('@supabase/supabase-js');
const { Pool } = require('pg');
require('dotenv').config();

// Configuration Supabase
const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';
const supabase = createClient(supabaseUrl, supabaseKey);

// Configuration PostgreSQL
const pgPool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'postgres',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

async function migrateData() {
  console.log('🚀 DÉBUT DE LA MIGRATION SUPABASE → POSTGRESQL');
  console.log('===============================================');

  try {
    // 1. Récupérer les données de Supabase
    console.log('📥 Récupération des données depuis Supabase...');
    const { data: samples, error } = await supabase
      .from('samples')
      .select('*');

    if (error) {
      console.error('❌ Erreur Supabase:', error);
      return;
    }

    console.log(`✅ ${samples.length} échantillons récupérés de Supabase`);

    // 2. Créer/vérifier la table PostgreSQL avec TOUTES les colonnes
    console.log('🏗️ Création/vérification de la table PostgreSQL...');
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS samples (
        id UUID PRIMARY KEY,
        form_id VARCHAR(255),
        number VARCHAR(255),
        product VARCHAR(255),
        site VARCHAR(255),
        fabrication VARCHAR(255),
        dlc VARCHAR(255),
        brand VARCHAR(255),
        aspect VARCHAR(255),
        smell VARCHAR(255),
        taste VARCHAR(255),
        texture VARCHAR(255),
        ph DECIMAL(4,2),
        of_value VARCHAR(255),
        yeast_mold VARCHAR(255),
        enterobacteria VARCHAR(255),
        ready_time VARCHAR(255),
        analysis_type VARCHAR(255),
        analysis_delay VARCHAR(255),
        autoclave_number VARCHAR(255),
        grid_number VARCHAR(255),
        assigned_to VARCHAR(255),
        status VARCHAR(255) DEFAULT 'pending',
        resultat VARCHAR(255) DEFAULT 'En attente',
        reading_date TIMESTAMP,
        reading_due_date TIMESTAMP,
        reading_day VARCHAR(255),
        reading_technician VARCHAR(255),
        reading_comments TEXT,
        lab_comment TEXT,
        report_title VARCHAR(255),
        notification_sent BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        modified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        modified_by VARCHAR(255),
        -- Colonnes de comptage bactérien
        total_flora_count INTEGER,
        yeast_mold_count INTEGER,
        yeast_mold_3j_count INTEGER,
        yeast_mold_5j_count INTEGER,
        enterobacteria_count INTEGER,
        coliforms_count INTEGER,
        escherichia_coli_count INTEGER,
        staphylococcus_count INTEGER,
        listeria_count INTEGER,
        leuconostoc_count INTEGER,
        of_count INTEGER,
        -- Nouvelles colonnes trouvées
        aj_dlc VARCHAR(255),
        acidity DECIMAL(4,2)
      );
    `;
    
    await pgPool.query(createTableQuery);
    console.log('✅ Table samples créée/vérifiée');
    
    // 3. Vider la table existante
    console.log('🗑️ Nettoyage de la table PostgreSQL...');
    await pgPool.query('DELETE FROM samples');
    
    // 4. Insérer les données avec TOUTES les colonnes
    console.log('📤 Insertion des données dans PostgreSQL...');
    
    let insertedCount = 0;
    
    for (const sample of samples) {
      try {
        const insertQuery = `
          INSERT INTO samples (
            id, form_id, number, product, site, fabrication, dlc, brand,
            aspect, smell, taste, texture, ph, of_value, yeast_mold, enterobacteria,
            ready_time, analysis_type, analysis_delay, autoclave_number, grid_number,
            assigned_to, status, resultat, reading_date, reading_due_date, reading_day,
            reading_technician, reading_comments, lab_comment, report_title,
            notification_sent, created_at, modified_at, modified_by,
            total_flora_count, yeast_mold_count, yeast_mold_3j_count, yeast_mold_5j_count,
            enterobacteria_count, coliforms_count, escherichia_coli_count,
            staphylococcus_count, listeria_count, leuconostoc_count, of_count,
            aj_dlc, acidity
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
            $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30,
            $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48
          )
          ON CONFLICT (id) DO UPDATE SET
            modified_at = CURRENT_TIMESTAMP,
            status = EXCLUDED.status,
            resultat = EXCLUDED.resultat
        `;
        
        const values = [
          sample.id,
          sample.form_id,
          sample.number,
          sample.product,
          sample.site,
          sample.fabrication,
          sample.dlc,
          sample.brand,
          sample.aspect,
          sample.smell,
          sample.taste,
          sample.texture,
          sample.ph,
          sample.of_value,
          sample.yeast_mold,
          sample.enterobacteria,
          sample.ready_time,
          sample.analysis_type,
          sample.analysis_delay,
          sample.autoclave_number,
          sample.grid_number,
          sample.assigned_to,
          sample.status || 'pending',
          sample.resultat || 'En attente',
          sample.reading_date,
          sample.reading_due_date,
          sample.reading_day,
          sample.reading_technician,
          sample.reading_comments,
          sample.lab_comment,
          sample.report_title,
          sample.notification_sent || false,
          sample.created_at,
          sample.modified_at,
          sample.modified_by,
          sample.total_flora_count,
          sample.yeast_mold_count,
          sample.yeast_mold_3j_count,
          sample.yeast_mold_5j_count,
          sample.enterobacteria_count,
          sample.coliforms_count,
          sample.escherichia_coli_count,
          sample.staphylococcus_count,
          sample.listeria_count,
          sample.leuconostoc_count,
          sample.of_count,
          sample.aj_dlc,
          sample.acidity
        ];
        
        await pgPool.query(insertQuery, values);
        insertedCount++;
        
        if (insertedCount % 10 === 0) {
          console.log(`📊 ${insertedCount}/${samples.length} échantillons migrés...`);
        }
        
      } catch (error) {
        console.error(`❌ Erreur lors de l'insertion de l'échantillon ${sample.id}:`, error.message);
        console.log('Valeurs:', sample);
      }
    }
    
    // 5. Vérification
    console.log('🔍 Vérification de la migration...');
    const { rows } = await pgPool.query('SELECT COUNT(*) as count FROM samples');
    console.log(`✅ Migration terminée: ${insertedCount} échantillons migrés`);
    console.log(`📊 Total en base PostgreSQL: ${rows[0].count}`);
    
    // 6. Afficher quelques exemples
    console.log('\n📋 Exemples d\'échantillons migrés:');
    const { rows: examples } = await pgPool.query('SELECT id, product, site, status, resultat FROM samples LIMIT 3');
    examples.forEach(sample => {
      console.log(`- ${sample.id}: ${sample.product} (${sample.site}) - ${sample.status} - ${sample.resultat}`);
    });
    
    console.log('\n🎉 Migration terminée !');
    
  } catch (error) {
    console.error('❌ Erreur générale:', error);
  } finally {
    await pgPool.end();
  }
}

migrateData();