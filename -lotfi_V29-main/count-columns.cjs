// Script pour compter les colonnes et valeurs exactement

const insertColumns = `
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
`;

const columns = insertColumns
  .split(',')
  .map(col => col.trim())
  .filter(col => col.length > 0);

console.log('📊 ANALYSE DES COLONNES');
console.log('======================');
console.log(`Nombre total de colonnes: ${columns.length}`);
console.log('\nListe des colonnes:');
columns.forEach((col, index) => {
  console.log(`${index + 1}. ${col}`);
});

console.log('\n📝 Paramètres nécessaires:');
const params = [];
for (let i = 1; i <= columns.length; i++) {
  params.push(`$${i}`);
}
console.log(params.join(', '));

console.log(`\n✅ Il faut ${columns.length} paramètres de $1 à $${columns.length}`);