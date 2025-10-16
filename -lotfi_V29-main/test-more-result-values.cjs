const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function testMoreResultValues() {
  console.log('🔍 TEST D\'AUTRES VALEURS POUR LA COLONNE "result"');
  console.log('==================================================\n');

  // Autres valeurs possibles basées sur "Conforme"
  const testValues = [
    'Conforme',
    'Non-conforme',
    'Non conforme',
    'CONFORME',
    'conforme',
    'Conformité',
    'Non-conformité',
    'Non conformité',
    'Satisfaisant',
    'Non satisfaisant',
    'Acceptable',
    'Non acceptable',
    'Valide',
    'Non valide',
    'Approuvé',
    'Rejeté',
    'Bon',
    'Mauvais',
    'Correct',
    'Incorrect'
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
    console.log(`🧪 Tests sur l'échantillon: ${testSample.number}\n`);

    const validValues = [];

    for (const value of testValues) {
      try {
        const { error } = await supabase
          .from('samples')
          .update({ result: value })
          .eq('id', testSample.id);
        
        if (error) {
          console.log(`❌ "${value}": REJETÉ`);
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
        console.log(`❌ "${value}": ERREUR`);
      }
    }

    // Résumé final
    console.log('\n📊 VALEURS ACCEPTÉES POUR LA COLONNE "result":');
    console.log('===============================================');
    if (validValues.length > 0) {
      validValues.forEach(value => console.log(`✅ "${value}"`));
      
      console.log('\n💡 RECOMMANDATION FINALE:');
      console.log('=========================');
      console.log('🔧 Modifiez l\'interface ReadingResultsPage pour utiliser un SELECT avec ces valeurs:');
      console.log('<select>');
      console.log('  <option value="">-- Sélectionner --</option>');
      validValues.forEach(value => {
        console.log(`  <option value="${value}">${value}</option>`);
      });
      console.log('</select>');
    } else {
      console.log('⚠️ Seule la valeur "Conforme" semble être acceptée');
      console.log('🔧 Il faut soit ajouter d\'autres valeurs à la contrainte,');
      console.log('   soit créer une nouvelle colonne pour le texte libre');
    }

  } catch (error) {
    console.error('❌ Erreur lors des tests:', error.message);
  }
}

testMoreResultValues(); 