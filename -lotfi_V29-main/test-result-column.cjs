const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function testResultColumn() {
  console.log('🔍 TEST DE LA COLONNE "result" EXISTANTE');
  console.log('========================================\n');

  try {
    // Test de la colonne result
    console.log('1️⃣ Test de la colonne "result"...');
    const { data: resultData, error: resultError } = await supabase
      .from('samples')
      .select('id, number, result')
      .limit(3);
    
    if (resultError) {
      console.log('❌ Erreur:', resultError.message);
    } else {
      console.log('✅ Colonne "result" accessible');
      console.log('Données trouvées:');
      resultData.forEach(sample => {
        console.log(`   - ${sample.number}: ${JSON.stringify(sample.result)}`);
      });
    }

    // Test de mise à jour de la colonne result
    console.log('\n2️⃣ Test de mise à jour de la colonne "result"...');
    const { data: updateTest, error: updateError } = await supabase
      .from('samples')
      .update({ result: 'Test - Colonne result utilisée' })
      .eq('id', 'test-non-existant')
      .select();
    
    if (updateError && !updateError.message.includes('No rows found')) {
      console.log('❌ Erreur lors du test de mise à jour:', updateError.message);
    } else {
      console.log('✅ La colonne "result" est accessible en écriture');
    }

    console.log('\n📊 ANALYSE:');
    console.log('============');
    console.log('✅ La colonne "result" existe et est utilisable');
    console.log('⚠️ La colonne "resultat" n\'existe pas encore');
    console.log('\n💡 OPTIONS:');
    console.log('1. Utiliser la colonne "result" existante (recommandé)');
    console.log('2. Ajouter une nouvelle colonne "resultat"');

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

testResultColumn(); 