const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function testCalculAutomatique() {
  console.log('🧪 TEST DU CALCUL AUTOMATIQUE');
  console.log('=============================\n');

  const formId = 'form-2025-06-27-stxh3qp';

  try {
    // 1. Mettre des valeurs qui déclenchent "Non-conforme"
    console.log('1️⃣ Mise à jour avec des valeurs non-conformes...');
    
    const { data: samples, error: samplesError } = await supabase
      .from('samples')
      .select('*')
      .eq('form_id', formId);

    if (samplesError || !samples || samples.length === 0) {
      console.log('❌ Erreur ou aucun échantillon trouvé');
      return;
    }

    for (const sample of samples) {
      // Mettre des valeurs qui dépassent les seuils pour déclencher "Non-conforme"
      const updateData = {
        // Entérobactéries > 10 (seuil pour fromage pasteurisé)
        enterobacteria_count: 50,
        // Levures/Moisissures (5j) > 5000 (seuil pour fromage pasteurisé)
        yeast_mold_5j_count: 6000,
        modified_at: new Date().toISOString(),
        modified_by: 'Test calcul automatique'
      };
      
      console.log(`📝 Mise à jour de ${sample.number} avec des valeurs non-conformes:`);
      console.log(`   - Entérobactéries: ${updateData.enterobacteria_count} UFC/g (seuil <10)`);
      console.log(`   - Levures/Moisissures (5j): ${updateData.yeast_mold_5j_count} UFC/g (seuil <5000)`);
      console.log(`   - Résultat attendu: "Non-conforme"`);
      
      const { error: updateError } = await supabase
        .from('samples')
        .update(updateData)
        .eq('id', sample.id);

      if (updateError) {
        console.log(`❌ Erreur lors de la mise à jour:`, updateError.message);
      } else {
        console.log(`✅ ${sample.number} mis à jour avec succès !`);
      }
    }

    console.log('\n2️⃣ Vérification des données...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('samples')
      .select('id, number, enterobacteria_count, yeast_mold_5j_count, resultat')
      .eq('form_id', formId);

    if (verifyError) {
      console.log('❌ Erreur lors de la vérification:', verifyError.message);
    } else {
      console.log('✅ Données vérifiées:');
      verifyData.forEach(sample => {
        console.log(`\n📊 ${sample.number}:`);
        console.log(`   - Entérobactéries: ${sample.enterobacteria_count} UFC/g`);
        console.log(`   - Levures/Moisissures (5j): ${sample.yeast_mold_5j_count} UFC/g`);
        console.log(`   - Résultat en base: "${sample.resultat}"`);
      });
    }

    console.log('\n🎯 RÉSULTAT DU TEST');
    console.log('==================');
    console.log('✅ Les valeurs microbiologiques ont été mises à jour');
    console.log('✅ Le calcul automatique devrait maintenant afficher "Non-conforme"');
    console.log('✅ Actualisez votre page pour voir le changement');
    console.log('');
    console.log('🔗 Lien de test:');
    console.log(`http://localhost:8080/saisie-resultats?formId=${formId}&viewMode=archived&bacteriaName=Toutes&readingDay=Termin%C3%A9`);
    console.log('');
    console.log('📋 Test avec valeurs conformes:');
    console.log('Pour tester "Conforme", mettez: Entérobactéries=5, Levures(5j)=1000');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
  }
}

testCalculAutomatique(); 