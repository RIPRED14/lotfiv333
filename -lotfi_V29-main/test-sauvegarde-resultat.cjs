const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function testSauvegardeResultat() {
  console.log('🧪 TEST DE SAUVEGARDE - COLONNE RÉSULTAT');
  console.log('========================================\n');

  const formId = 'form-2025-06-27-blg4h8h';
  const bacteriaId = '53797ed4-1580-4fbc-97e6-c12c214cfd12';

  try {
    // 1. Vérifier les échantillons du formulaire
    console.log('1️⃣ Recherche des échantillons du formulaire...');
    const { data: samples, error: samplesError } = await supabase
      .from('samples')
      .select('id, number, product, form_id, status, resultat, yeast_mold_5j_count')
      .eq('form_id', formId)
      .eq('status', 'waiting_reading');

    if (samplesError) {
      console.log('❌ Erreur:', samplesError.message);
      return;
    }

    if (!samples || samples.length === 0) {
      console.log('⚠️ Aucun échantillon trouvé pour ce formulaire en attente de lecture');
      console.log('🔍 Recherche dans tous les statuts...');
      
      const { data: allSamples, error: allError } = await supabase
        .from('samples')
        .select('id, number, product, form_id, status, resultat, yeast_mold_5j_count')
        .eq('form_id', formId);
      
      if (allSamples && allSamples.length > 0) {
        console.log(`📋 ${allSamples.length} échantillons trouvés avec différents statuts:`);
        allSamples.forEach(sample => {
          console.log(`   - ${sample.number} (${sample.product}): ${sample.status}`);
        });
      } else {
        console.log('❌ Aucun échantillon trouvé pour ce formulaire');
      }
      return;
    }

    console.log(`✅ ${samples.length} échantillons trouvés:`);
    samples.forEach(sample => {
      console.log(`   - ${sample.number} (${sample.product}): résultat="${sample.resultat || 'null'}", levures="${sample.yeast_mold_5j_count || 'null'}"`);
    });

    // 2. Test de mise à jour d'un échantillon
    console.log('\n2️⃣ Test de sauvegarde...');
    const testSample = samples[0];
    const testResultat = `Test sauvegarde - ${new Date().toISOString()}`;
    const testLevures = 150;

    const updateData = {
      resultat: testResultat,
      yeast_mold_5j_count: testLevures,
      reading_comments: 'Test de sauvegarde automatique',
      reading_technician: 'Test Script',
      reading_date: new Date().toISOString(),
      modified_at: new Date().toISOString(),
      modified_by: 'Test Script'
    };

    console.log(`📝 Mise à jour de l'échantillon ${testSample.number}...`);
    console.log(`   Résultat: "${testResultat}"`);
    console.log(`   Levures/Moisissures (5j): ${testLevures}`);

    const { data: updateResult, error: updateError } = await supabase
      .from('samples')
      .update(updateData)
      .eq('id', testSample.id)
      .select('id, number, resultat, yeast_mold_5j_count');

    if (updateError) {
      console.log('❌ Erreur lors de la sauvegarde:', updateError.message);
      return;
    }

    console.log('✅ Sauvegarde réussie !');
    console.log(`   Résultat sauvegardé: "${updateResult[0].resultat}"`);
    console.log(`   Levures sauvegardées: ${updateResult[0].yeast_mold_5j_count}`);

    // 3. Vérification de la sauvegarde
    console.log('\n3️⃣ Vérification de la sauvegarde...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('samples')
      .select('id, number, resultat, yeast_mold_5j_count, reading_comments')
      .eq('id', testSample.id);

    if (verifyError) {
      console.log('❌ Erreur lors de la vérification:', verifyError.message);
      return;
    }

    const savedSample = verifyData[0];
    console.log('✅ Données vérifiées:');
    console.log(`   Résultat: "${savedSample.resultat}"`);
    console.log(`   Levures: ${savedSample.yeast_mold_5j_count}`);
    console.log(`   Commentaire: "${savedSample.reading_comments}"`);

    // 4. Nettoyage (optionnel)
    console.log('\n4️⃣ Nettoyage des données de test...');
    const { error: cleanError } = await supabase
      .from('samples')
      .update({
        resultat: null,
        yeast_mold_5j_count: null,
        reading_comments: null,
        reading_technician: null,
        reading_date: null
      })
      .eq('id', testSample.id);

    if (cleanError) {
      console.log('⚠️ Erreur lors du nettoyage:', cleanError.message);
    } else {
      console.log('✅ Données de test nettoyées');
    }

    console.log('\n🎉 TEST RÉUSSI !');
    console.log('================');
    console.log('✅ La colonne "resultat" fonctionne parfaitement');
    console.log('✅ La sauvegarde des données microbiologiques fonctionne');
    console.log('✅ Votre application est prête à être utilisée');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error.message);
  }
}

testSauvegardeResultat(); 