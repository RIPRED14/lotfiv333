const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function corrigerResultat() {
  console.log('🔧 CORRECTION DE LA COLONNE RÉSULTAT');
  console.log('===================================\n');

  const formId = 'form-2025-06-27-stxh3qp';

  try {
    // 1. Vérifier l'échantillon
    console.log('1️⃣ Vérification de l\'échantillon...');
    const { data: samples, error: samplesError } = await supabase
      .from('samples')
      .select('id, number, product, form_id, status, resultat, enterobacteria_count, yeast_mold_5j_count')
      .eq('form_id', formId);

    if (samplesError) {
      console.log('❌ Erreur:', samplesError.message);
      return;
    }

    if (!samples || samples.length === 0) {
      console.log('❌ Aucun échantillon trouvé pour ce formulaire');
      return;
    }

    console.log(`✅ ${samples.length} échantillons trouvés:`);
    samples.forEach(sample => {
      console.log(`   - ${sample.number} (${sample.product})`);
      console.log(`     Status: ${sample.status}`);
      console.log(`     Résultat actuel: "${sample.resultat || 'null'}"`);
      console.log(`     Entérobactéries: ${sample.enterobacteria_count || 'null'}`);
      console.log(`     Levures/Moisissures (5j): ${sample.yeast_mold_5j_count || 'null'}`);
      console.log('');
    });

    // 2. Ajouter un résultat basé sur les données microbiologiques
    console.log('2️⃣ Génération du résultat automatique...');
    
    for (const sample of samples) {
      let resultatTexte = '';
      
      // Analyser les résultats microbiologiques
      const enterobacteries = sample.enterobacteria_count;
      const levures = sample.yeast_mold_5j_count;
      
      if (enterobacteries !== null && levures !== null) {
        // Fromage pasteurises (FP) - Seuils : Entérobactéries < 10, Levures(5j) < 5000
        const enteroConforme = enterobacteries < 10;
        const levuresConforme = levures < 5000;
        
        if (enteroConforme && levuresConforme) {
          resultatTexte = 'Conforme - Tous les paramètres microbiologiques respectent les seuils';
        } else {
          const nonConformes = [];
          if (!enteroConforme) nonConformes.push(`Entérobactéries: ${enterobacteries} (seuil: <10)`);
          if (!levuresConforme) nonConformes.push(`Levures/Moisissures: ${levures} (seuil: <5000)`);
          resultatTexte = `Non conforme - ${nonConformes.join(', ')}`;
        }
      } else {
        resultatTexte = 'Analyse incomplète - Certains paramètres manquants';
      }
      
      console.log(`📝 Résultat généré pour ${sample.number}: "${resultatTexte}"`);
      
      // 3. Mettre à jour la base de données
      const { data: updateResult, error: updateError } = await supabase
        .from('samples')
        .update({ 
          resultat: resultatTexte,
          modified_at: new Date().toISOString(),
          modified_by: 'Script de correction'
        })
        .eq('id', sample.id)
        .select('id, number, resultat');

      if (updateError) {
        console.log(`❌ Erreur lors de la mise à jour de ${sample.number}:`, updateError.message);
      } else {
        console.log(`✅ ${sample.number} mis à jour avec: "${updateResult[0].resultat}"`);
      }
    }

    console.log('\n4️⃣ Vérification finale...');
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

    console.log('\n🎉 CORRECTION TERMINÉE !');
    console.log('========================');
    console.log('✅ La colonne "resultat" a été mise à jour');
    console.log('✅ Actualisez votre page pour voir les changements');
    console.log('');
    console.log('🔗 Lien de test:');
    console.log(`http://localhost:8080/saisie-resultats?formId=${formId}&viewMode=archived&bacteriaName=Toutes&readingDay=Termin%C3%A9`);

  } catch (error) {
    console.error('❌ Erreur lors de la correction:', error.message);
  }
}

corrigerResultat(); 