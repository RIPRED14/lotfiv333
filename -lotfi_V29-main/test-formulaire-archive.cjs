const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function testFormulaireArchive() {
  console.log('🧪 TEST AVEC FORMULAIRE ARCHIVÉ');
  console.log('===============================\n');

  try {
    // 1. Prendre le premier formulaire archivé
    const formId = 'form-2025-06-27-7bgmjlb';
    
    console.log('1️⃣ Test avec le formulaire:', formId);
    const { data: samples, error: samplesError } = await supabase
      .from('samples')
      .select('id, number, product, form_id, status, resultat, enterobacteria_count, yeast_mold_count, staphylococcus_count')
      .eq('form_id', formId);

    if (samplesError) {
      console.log('❌ Erreur:', samplesError.message);
      return;
    }

    if (!samples || samples.length === 0) {
      console.log('❌ Aucun échantillon trouvé');
      return;
    }

    console.log(`✅ ${samples.length} échantillons trouvés:`);
    samples.forEach(sample => {
      console.log(`   - ${sample.number} (${sample.product})`);
      console.log(`     Status: ${sample.status}`);
      console.log(`     Résultat: "${sample.resultat || 'null'}"`);
      console.log(`     Entérobactéries: ${sample.enterobacteria_count || 'null'}`);
      console.log(`     Levures/Moisissures: ${sample.yeast_mold_count || 'null'}`);
      console.log(`     Staphylocoques: ${sample.staphylococcus_count || 'null'}`);
      console.log('');
    });

    // 2. Test de mise à jour du résultat
    console.log('2️⃣ Test de mise à jour du résultat...');
    const testSample = samples[0];
    const nouveauResultat = `Conforme - Test du ${new Date().toLocaleString('fr-FR')}`;

    const { data: updateResult, error: updateError } = await supabase
      .from('samples')
      .update({ 
        resultat: nouveauResultat,
        modified_at: new Date().toISOString(),
        modified_by: 'Test Script'
      })
      .eq('id', testSample.id)
      .select('id, number, resultat');

    if (updateError) {
      console.log('❌ Erreur lors de la mise à jour:', updateError.message);
      return;
    }

    console.log('✅ Mise à jour réussie !');
    console.log(`   Échantillon: ${updateResult[0].number}`);
    console.log(`   Nouveau résultat: "${updateResult[0].resultat}"`);

    // 3. Vérification
    console.log('\n3️⃣ Vérification...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('samples')
      .select('id, number, resultat')
      .eq('id', testSample.id);

    if (verifyError) {
      console.log('❌ Erreur lors de la vérification:', verifyError.message);
      return;
    }

    console.log('✅ Vérification réussie !');
    console.log(`   Résultat sauvegardé: "${verifyData[0].resultat}"`);

    // 4. Générer URL de test
    console.log('\n4️⃣ URL de test pour votre application:');
    console.log('=====================================');
    console.log(`http://localhost:8080/saisie-resultats?formId=${formId}&viewMode=archived`);
    console.log('');
    console.log('👆 Ouvrez cette URL pour voir la colonne "Résultat" en mode archivé');

    console.log('\n🎉 RÉSULTAT:');
    console.log('============');
    console.log('✅ La colonne "resultat" fonctionne parfaitement');
    console.log('✅ La sauvegarde fonctionne');
    console.log('✅ L\'affichage en mode archivé devrait montrer le résultat');
    console.log('');
    console.log('💡 Pour tester la saisie en mode édition:');
    console.log('1. Créez un nouveau formulaire depuis l\'application');
    console.log('2. Ajoutez des échantillons');
    console.log('3. Lancez les analyses');
    console.log('4. Allez dans "Lectures en attente"');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
  }
}

testFormulaireArchive(); 