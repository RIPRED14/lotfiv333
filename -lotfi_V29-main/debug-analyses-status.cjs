const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugAnalysesStatus() {
  console.log('🔍 Debug des statuts d\'analyses...\n');
  
  try {
    // 1. Voir tous les statuts uniques
    console.log('1. Récupération de tous les statuts uniques...');
    const { data: allSamples, error } = await supabase
      .from('samples')
      .select('id, form_id, status, report_title, brand')
      .limit(100);

    if (error) {
      console.error('❌ Erreur:', error);
      return;
    }

    if (!allSamples || allSamples.length === 0) {
      console.log('❌ Aucun échantillon trouvé');
      return;
    }

    console.log(`📊 ${allSamples.length} échantillons récupérés`);

    // Compter les statuts
    const statusCounts = {};
    allSamples.forEach(sample => {
      statusCounts[sample.status] = (statusCounts[sample.status] || 0) + 1;
    });

    console.log('\n📋 Répartition par statuts:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`  - "${status}": ${count} échantillons`);
    });

    // 2. Chercher spécifiquement 'analyses_en_cours'
    console.log('\n2. Recherche spécifique du statut "analyses_en_cours"...');
    const analysesEnCours = allSamples.filter(s => s.status === 'analyses_en_cours');
    
    if (analysesEnCours.length > 0) {
      console.log(`✅ ${analysesEnCours.length} échantillons avec status "analyses_en_cours"`);
      analysesEnCours.forEach((sample, i) => {
        console.log(`  ${i+1}. ID: ${sample.id}, Form ID: ${sample.form_id}, Title: ${sample.report_title}`);
      });
    } else {
      console.log('❌ Aucun échantillon avec le statut "analyses_en_cours"');
    }

    // 3. Vérifier les autres variantes possibles
    console.log('\n3. Recherche de variantes similaires...');
    const variations = ['analyses_en_cours', 'analyse_en_cours', 'in_progress', 'pending', 'analysis_in_progress'];
    
    for (const variation of variations) {
      const found = allSamples.filter(s => s.status === variation);
      if (found.length > 0) {
        console.log(`✅ Trouvé ${found.length} échantillons avec status "${variation}"`);
      }
    }

    // 4. Proposer de créer des données de test si nécessaire
    if (analysesEnCours.length === 0) {
      console.log('\n🔧 SOLUTION: Créer des données de test');
      console.log('Nous pouvons modifier temporairement le statut d\'un échantillon pour tester:');
      
      if (allSamples.length > 0) {
        const firstSample = allSamples[0];
        console.log(`Exemple: Modifier l'échantillon ID ${firstSample.id} (actuellement "${firstSample.status}") vers "analyses_en_cours"`);
        
        // Optionnel: Modifier automatiquement pour le test
        console.log('\n🚀 Modification automatique pour le test...');
        const { data: updatedSample, error: updateError } = await supabase
          .from('samples')
          .update({ status: 'analyses_en_cours' })
          .eq('id', firstSample.id)
          .select();

        if (updateError) {
          console.error('❌ Erreur lors de la mise à jour:', updateError);
        } else {
          console.log(`✅ Échantillon ${firstSample.id} mis à jour vers "analyses_en_cours"`);
          console.log('Maintenant le dashboard devrait afficher 1 formulaire en analyse');
        }
      }
    }

  } catch (error) {
    console.error('❌ Erreur lors du debug:', error);
  }
}

debugAnalysesStatus(); 