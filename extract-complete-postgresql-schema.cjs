const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Configuration de la base de données PostgreSQL
const dbConfig = {
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'password', // Utilise le même mot de passe que le serveur
  database: 'postgres' // Utilise la base de données par défaut
};

const pool = new Pool(dbConfig);

async function extractCompleteSchema() {
  const client = await pool.connect();
  
  try {
    console.log('🔍 Extraction du schéma complet PostgreSQL...\n');
    
    // 1. Extraire toutes les tables
    const tablesQuery = `
      SELECT 
        table_name,
        table_type,
        table_schema
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `;
    
    const tablesResult = await client.query(tablesQuery);
    console.log(`📋 Tables trouvées: ${tablesResult.rows.length}`);
    
    const schema = {
      database: 'lotfi_db',
      schema: 'public',
      extracted_at: new Date().toISOString(),
      tables: {},
      sequences: [],
      indexes: [],
      constraints: []
    };
    
    // 2. Pour chaque table, extraire les colonnes détaillées
    for (const table of tablesResult.rows) {
      const tableName = table.table_name;
      console.log(`📊 Extraction de la table: ${tableName}`);
      
      // Colonnes avec types détaillés
      const columnsQuery = `
        SELECT 
          column_name,
          data_type,
          character_maximum_length,
          numeric_precision,
          numeric_scale,
          is_nullable,
          column_default,
          ordinal_position,
          udt_name
        FROM information_schema.columns 
        WHERE table_name = $1 AND table_schema = 'public'
        ORDER BY ordinal_position;
      `;
      
      const columnsResult = await client.query(columnsQuery, [tableName]);
      
      // Contraintes de la table
      const constraintsQuery = `
        SELECT 
          tc.constraint_name,
          tc.constraint_type,
          kcu.column_name,
          ccu.table_name AS foreign_table_name,
          ccu.column_name AS foreign_column_name,
          rc.update_rule,
          rc.delete_rule
        FROM information_schema.table_constraints tc
        LEFT JOIN information_schema.key_column_usage kcu 
          ON tc.constraint_name = kcu.constraint_name
        LEFT JOIN information_schema.constraint_column_usage ccu 
          ON tc.constraint_name = ccu.constraint_name
        LEFT JOIN information_schema.referential_constraints rc 
          ON tc.constraint_name = rc.constraint_name
        WHERE tc.table_name = $1 AND tc.table_schema = 'public';
      `;
      
      const constraintsResult = await client.query(constraintsQuery, [tableName]);
      
      // Index de la table
      const indexesQuery = `
        SELECT 
          indexname,
          indexdef
        FROM pg_indexes 
        WHERE tablename = $1 AND schemaname = 'public';
      `;
      
      const indexesResult = await client.query(indexesQuery, [tableName]);
      
      // Compter les enregistrements
      let rowCount = 0;
      try {
        const countResult = await client.query(`SELECT COUNT(*) FROM "${tableName}"`);
        rowCount = parseInt(countResult.rows[0].count);
      } catch (error) {
        console.log(`⚠️  Impossible de compter les enregistrements pour ${tableName}: ${error.message}`);
      }
      
      schema.tables[tableName] = {
        table_type: table.table_type,
        row_count: rowCount,
        columns: columnsResult.rows.map(col => ({
          name: col.column_name,
          type: col.data_type,
          udt_name: col.udt_name,
          max_length: col.character_maximum_length,
          precision: col.numeric_precision,
          scale: col.numeric_scale,
          nullable: col.is_nullable === 'YES',
          default: col.column_default,
          position: col.ordinal_position
        })),
        constraints: constraintsResult.rows.map(constraint => ({
          name: constraint.constraint_name,
          type: constraint.constraint_type,
          column: constraint.column_name,
          foreign_table: constraint.foreign_table_name,
          foreign_column: constraint.foreign_column_name,
          update_rule: constraint.update_rule,
          delete_rule: constraint.delete_rule
        })),
        indexes: indexesResult.rows.map(index => ({
          name: index.indexname,
          definition: index.indexdef
        }))
      };
    }
    
    // 3. Extraire les séquences
    const sequencesQuery = `
      SELECT 
        sequence_name,
        data_type,
        start_value,
        minimum_value,
        maximum_value,
        increment
      FROM information_schema.sequences 
      WHERE sequence_schema = 'public';
    `;
    
    const sequencesResult = await client.query(sequencesQuery);
    schema.sequences = sequencesResult.rows;
    
    // 4. Extraire les extensions
    const extensionsQuery = `
      SELECT 
        extname,
        extversion
      FROM pg_extension;
    `;
    
    const extensionsResult = await client.query(extensionsQuery);
    schema.extensions = extensionsResult.rows;
    
    // 5. Sauvegarder le schéma complet
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const schemaFile = `postgresql-complete-schema-${timestamp}.json`;
    
    fs.writeFileSync(schemaFile, JSON.stringify(schema, null, 2));
    console.log(`\n✅ Schéma complet sauvegardé dans: ${schemaFile}`);
    
    // 6. Générer un fichier SQL de création
    const sqlFile = `postgresql-schema-${timestamp}.sql`;
    let sqlContent = `-- Schéma PostgreSQL complet pour lotfi_db
-- Généré le: ${new Date().toISOString()}
-- Base de données: ${schema.database}

-- Extensions requises
`;
    
    for (const ext of schema.extensions) {
      sqlContent += `CREATE EXTENSION IF NOT EXISTS "${ext.extname}";\n`;
    }
    
    sqlContent += '\n-- Tables et structures\n';
    
    for (const [tableName, tableInfo] of Object.entries(schema.tables)) {
      sqlContent += `\n-- Table: ${tableName}\n`;
      sqlContent += `DROP TABLE IF EXISTS "${tableName}" CASCADE;\n`;
      sqlContent += `CREATE TABLE "${tableName}" (\n`;
      
      const columnDefs = tableInfo.columns.map(col => {
        let def = `  "${col.name}" ${col.udt_name}`;
        
        if (col.max_length) {
          def += `(${col.max_length})`;
        } else if (col.precision && col.scale) {
          def += `(${col.precision},${col.scale})`;
        } else if (col.precision) {
          def += `(${col.precision})`;
        }
        
        if (!col.nullable) {
          def += ' NOT NULL';
        }
        
        if (col.default) {
          def += ` DEFAULT ${col.default}`;
        }
        
        return def;
      });
      
      sqlContent += columnDefs.join(',\n');
      sqlContent += '\n);\n';
      
      // Ajouter les contraintes
      for (const constraint of tableInfo.constraints) {
        if (constraint.type === 'PRIMARY KEY') {
          sqlContent += `ALTER TABLE "${tableName}" ADD CONSTRAINT "${constraint.name}" PRIMARY KEY ("${constraint.column}");\n`;
        } else if (constraint.type === 'FOREIGN KEY') {
          sqlContent += `ALTER TABLE "${tableName}" ADD CONSTRAINT "${constraint.name}" FOREIGN KEY ("${constraint.column}") REFERENCES "${constraint.foreign_table}"("${constraint.foreign_column}")`;
          if (constraint.update_rule) sqlContent += ` ON UPDATE ${constraint.update_rule}`;
          if (constraint.delete_rule) sqlContent += ` ON DELETE ${constraint.delete_rule}`;
          sqlContent += ';\n';
        } else if (constraint.type === 'UNIQUE') {
          sqlContent += `ALTER TABLE "${tableName}" ADD CONSTRAINT "${constraint.name}" UNIQUE ("${constraint.column}");\n`;
        }
      }
      
      // Ajouter les index
      for (const index of tableInfo.indexes) {
        if (!index.name.includes('_pkey')) { // Éviter les index de clé primaire
          sqlContent += `${index.definition};\n`;
        }
      }
    }
    
    fs.writeFileSync(sqlFile, sqlContent);
    console.log(`✅ Script SQL sauvegardé dans: ${sqlFile}`);
    
    // 7. Résumé
    console.log('\n📊 RÉSUMÉ DU SCHÉMA:');
    console.log(`- Tables: ${Object.keys(schema.tables).length}`);
    console.log(`- Extensions: ${schema.extensions.length}`);
    console.log(`- Séquences: ${schema.sequences.length}`);
    
    let totalRows = 0;
    console.log('\n📋 DÉTAIL DES TABLES:');
    for (const [tableName, tableInfo] of Object.entries(schema.tables)) {
      console.log(`  ${tableName}: ${tableInfo.columns.length} colonnes, ${tableInfo.row_count} enregistrements`);
      totalRows += tableInfo.row_count;
    }
    console.log(`\n📈 Total des enregistrements: ${totalRows}`);
    
    return {
      schemaFile,
      sqlFile,
      schema
    };
    
  } catch (error) {
    console.error('❌ Erreur lors de l\'extraction du schéma:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Exécuter l'extraction
extractCompleteSchema()
  .then((result) => {
    console.log('\n🎉 Extraction du schéma terminée avec succès!');
    console.log(`📁 Fichiers générés:`);
    console.log(`  - ${result.schemaFile}`);
    console.log(`  - ${result.sqlFile}`);
  })
  .catch((error) => {
    console.error('💥 Erreur fatale:', error);
    process.exit(1);
  })
  .finally(() => {
    pool.end();
  });