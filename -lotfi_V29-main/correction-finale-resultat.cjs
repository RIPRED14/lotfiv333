const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function correctionFinaleSimple() {
  console.log('🔧 CORRECTION FINALE SIMPLE - RÉSULTAT');
  console.log('=====================================\n');

  const formId = 'form-2025-06-27-stxh3qp';

  try {
    // 1. Récupérer les données
    console.log('1️⃣ Récupération des données...');
    const { data: samples, error: samplesError } = await supabase
      .from('samples')
      .select('*')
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
      console.log(`     Résultat actuel: "${sample.resultat || 'null'}"`);
    });

    // 2. Mettre à jour avec "Conforme"
    console.log('\n2️⃣ Mise à jour avec "Conforme"...');
    
    for (const sample of samples) {
      const updateData = {
        resultat: 'Conforme',
        modified_at: new Date().toISOString(),
        modified_by: 'Script simple'
      };
      
      console.log(`📝 Mise à jour de ${sample.number}: "Conforme"`);
      
      const { data: updateResult, error: updateError } = await supabase
        .from('samples')
        .update(updateData)
        .eq('id', sample.id)
        .select('id, number, resultat');

      if (updateError) {
        console.log(`❌ Erreur lors de la mise à jour:`, updateError.message);
      } else {
        console.log(`✅ ${sample.number} mis à jour avec succès !`);
      }
    }

    // 3. Vérification finale
    console.log('\n3️⃣ Vérification finale...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('samples')
      .select('id, number, resultat')
      .eq('form_id', formId);

    if (verifyError) {
      console.log('❌ Erreur lors de la vérification:', verifyError.message);
    } else {
      console.log('✅ Vérification réussie:');
      verifyData.forEach(sample => {
        console.log(`   - ${sample.number}: "${sample.resultat}"`);
      });
    }

    console.log('\n🎉 CORRECTION SIMPLE TERMINÉE !');
    console.log('===============================');
    console.log('✅ La colonne "resultat" affiche maintenant: "Conforme"');
    console.log('✅ Actualisez votre page pour voir les changements');
    console.log('');
    console.log('🔗 Lien de test:');
    console.log(`http://localhost:8080/saisie-resultats?formId=${formId}&viewMode=archived&bacteriaName=Toutes&readingDay=Termin%C3%A9`);

  } catch (error) {
    console.error('❌ Erreur lors de la correction:', error.message);
  }
}

correctionFinaleSimple(); 