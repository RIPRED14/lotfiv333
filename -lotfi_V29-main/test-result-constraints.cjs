const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function testResultConstraints() {
  console.log('🔍 TEST DES CONTRAINTES DE LA COLONNE "result"');
  console.log('===============================================\n');

  // Valeurs possibles à tester
  const testValues = [
    'Conforme',
    'Non conforme',
    'En attente',
    'Acceptable',
    'Inacceptable',
    'Satisfaisant',
    'Non satisfaisant',
    'Positif',
    'Négatif',
    'Présence',
    'Absence',
    'Détecté',
    'Non détecté',
    'Validé',
    'Rejeté',
    'OK',
    'KO',
    'Libre', // Texte libre
    'Test libre'
  ];

  try {
    // Récupérer un échantillon pour les tests
    const { data: samples, error: samplesError } = await supabase
      .from('samples')
      .select('id, number')
      .limit(1);
    
    if (samplesError || !samples || samples.length === 0) {
      console.log('❌ Impossible de récupérer un échantillon pour les tests');
      return;
    }

    const testSample = samples[0];
    console.log(`🧪 Tests sur l'échantillon: ${testSample.number} (${testSample.id})\n`);

    const validValues = [];
    const invalidValues = [];

    for (const value of testValues) {
      try {
        const { error } = await supabase
          .from('samples')
          .update({ result: value })
          .eq('id', testSample.id);
        
        if (error) {
          invalidValues.push({ value, error: error.message });
          console.log(`❌ "${value}": ${error.message}`);
        } else {
          validValues.push(value);
          console.log(`✅ "${value}": ACCEPTÉ`);
          
          // Remettre à null pour le prochain test
          await supabase
            .from('samples')
            .update({ result: null })
            .eq('id', testSample.id);
        }
      } catch (err) {
        invalidValues.push({ value, error: err.message });
        console.log(`❌ "${value}": ${err.message}`);
      }
    }

    // Résumé
    console.log('\n📊 RÉSUMÉ DES TESTS:');
    console.log('====================');
    console.log(`✅ Valeurs acceptées (${validValues.length}):`);
    validValues.forEach(value => console.log(`   - "${value}"`));
    
    console.log(`\n❌ Valeurs rejetées (${invalidValues.length}):`);
    invalidValues.forEach(item => console.log(`   - "${item.value}": ${item.error}`));

    // Recommandations
    console.log('\n💡 RECOMMANDATIONS:');
    console.log('===================');
    if (validValues.length > 0) {
      console.log('✅ Utilisez l\'une des valeurs acceptées ci-dessus');
      console.log('📝 Modifiez l\'interface pour proposer ces options dans un select');
    } else {
      console.log('⚠️ Aucune valeur testée n\'est acceptée');
      console.log('🔧 Il faut soit modifier la contrainte, soit ajouter une nouvelle colonne');
    }

  } catch (error) {
    console.error('❌ Erreur lors des tests:', error.message);
  }
}

testResultConstraints(); 