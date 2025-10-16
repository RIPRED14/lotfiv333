const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDashboardSync() {
  console.log('🔄 TEST DE SYNCHRONISATION DU TABLEAU DE BORD');
  console.log('==============================================\n');

  try {
    // 1. Créer un échantillon de test
    console.log('1️⃣ Création d\'un échantillon de test...');
    const testSample = {
      number: `TEST-${Date.now()}`,
      product: 'Produit Test Dashboard',
      brand: 'Marque Test',
      site: 'Site Test',
      status: 'in_progress', // En analyse
      dlc: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      fabrication: new Date().toISOString().split('T')[0],
      aspect: 'Normal',
      smell: 'Normal', 
      taste: 'Normal',
      texture: 'Normal',
      ready_time: new Date().toISOString()
    };

    const { data: newSample, error: createError } = await supabase
      .from('samples')
      .insert([testSample])
      .select()
      .single();

    if (createError) {
      console.error('❌ Erreur création échantillon:', createError.message);
      return;
    }

    console.log(`✅ Échantillon créé: ${newSample.number}`);
    console.log('📊 Le tableau de bord devrait se mettre à jour automatiquement !');
    
    // 2. Attendre 3 secondes
    console.log('\n⏳ Attente 3 secondes...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 3. Modifier le statut pour passer en "waiting_reading"
    console.log('2️⃣ Passage en "Lecture en Attente"...');
    const { error: updateError1 } = await supabase
      .from('samples')
      .update({ status: 'waiting_reading' })
      .eq('id', newSample.id);

    if (updateError1) {
      console.error('❌ Erreur mise à jour 1:', updateError1.message);
      return;
    }

    console.log('✅ Statut mis à jour: waiting_reading');
    console.log('📊 Le compteur "Lecture en Attente" devrait augmenter !');

    // 4. Attendre 3 secondes
    await new Promise(resolve => setTimeout(resolve, 3000));

    // 5. Finaliser avec un résultat
    console.log('3️⃣ Finalisation avec résultat "Conforme"...');
    const { error: updateError2 } = await supabase
      .from('samples')
      .update({ 
        status: 'completed',
        resultat: 'Conforme'
      })
      .eq('id', newSample.id);

    if (updateError2) {
      console.error('❌ Erreur mise à jour 2:', updateError2.message);
      return;
    }

    console.log('✅ Échantillon finalisé avec résultat "Conforme"');
    console.log('📊 Le taux de conformité devrait se mettre à jour !');

    // 6. Attendre et supprimer l'échantillon test
    console.log('\n⏳ Attente 5 secondes avant nettoyage...');
    await new Promise(resolve => setTimeout(resolve, 5000));

    console.log('4️⃣ Nettoyage de l\'échantillon test...');
    const { error: deleteError } = await supabase
      .from('samples')
      .delete()
      .eq('id', newSample.id);

    if (deleteError) {
      console.error('❌ Erreur suppression:', deleteError.message);
      return;
    }

    console.log('✅ Échantillon test supprimé');
    console.log('📊 Le tableau de bord devrait revenir à l\'état initial !');

    console.log('\n🎉 TEST DE SYNCHRONISATION TERMINÉ !');
    console.log('📱 Vérifiez le tableau de bord sur: http://localhost:8080/quality-control-dashboard');
    console.log('🔔 Les mises à jour devraient apparaître en temps réel');

  } catch (error) {
    console.error('💥 Erreur générale:', error.message);
  }
}

// Fonction pour simuler une journée d'activité
async function simulateActivity() {
  console.log('\n🎬 SIMULATION D\'ACTIVITÉ QUOTIDIENNE');
  console.log('====================================');

  try {
    // Créer plusieurs échantillons avec différents statuts
    const samples = [
      {
        number: `MATIN-${Date.now()}`,
        status: 'in_progress',
        resultat: null
      },
      {
        number: `MIDI-${Date.now()}`,
        status: 'waiting_reading', 
        resultat: null
      },
      {
        number: `SOIR-${Date.now()}`,
        status: 'completed',
        resultat: 'Conforme'
      }
    ];

    for (let i = 0; i < samples.length; i++) {
      const sample = samples[i];
      console.log(`📝 Création échantillon ${i + 1}/${samples.length}: ${sample.number}`);
      
      const { data, error } = await supabase
        .from('samples')
        .insert([{
          number: sample.number,
          product: 'Simulation Test',
          brand: 'Test',
          site: 'Laboratoire',
          status: sample.status,
          dlc: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          fabrication: new Date().toISOString().split('T')[0],
          aspect: 'Normal',
          smell: 'Normal',
          taste: 'Normal', 
          texture: 'Normal',
          ready_time: new Date().toISOString(),
          resultat: sample.resultat
        }])
        .select()
        .single();

      if (error) {
        console.error(`❌ Erreur création ${sample.number}:`, error.message);
      } else {
        console.log(`✅ ${sample.number} créé avec statut: ${sample.status}`);
      }

      // Attendre 1 seconde entre chaque création
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('\n🎯 Simulation terminée !');
    console.log('📊 Consultez le tableau de bord pour voir les changements');
    console.log('🧹 N\'oubliez pas de nettoyer les échantillons test plus tard');

  } catch (error) {
    console.error('💥 Erreur simulation:', error.message);
  }
}

// Fonction principale
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--simulate')) {
    await simulateActivity();
  } else {
    await testDashboardSync();
  }
}

main(); 