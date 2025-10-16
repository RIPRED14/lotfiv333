const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function synchroniserArchivageAutomatique() {
  console.log('🔄 SYNCHRONISATION ARCHIVAGE AUTOMATIQUE AVEC SUPABASE');
  console.log('=====================================================\n');

  try {
    // 1. Vérifier la connexion Supabase
    console.log('1️⃣ Test de connexion Supabase...');
    const { data: testConnection, error: connectionError } = await supabase
      .from('samples')
      .select('id')
      .limit(1);
    
    if (connectionError) {
      console.log('❌ Erreur connexion:', connectionError.message);
      return;
    }
    console.log('✅ Connexion Supabase OK\n');

    // 2. Vérifier la structure des tables
    console.log('2️⃣ Vérification de la structure des tables...');
    
    // Vérifier la table samples
    const { data: samplesTest, error: samplesError } = await supabase
      .from('samples')
      .select('id, form_id, status, created_at, modified_at')
      .limit(1);
      
    if (samplesError) {
      console.log('❌ Problème table samples:', samplesError.message);
      return;
    }
    console.log('✅ Table samples OK');

    // Vérifier la table form_bacteria_selections
    const { data: bacteriaTest, error: bacteriaError } = await supabase
      .from('form_bacteria_selections')
      .select('id, form_id, bacteria_name, status, created_at, modified_at')
      .limit(1);
      
    if (bacteriaError) {
      console.log('❌ Problème table form_bacteria_selections:', bacteriaError.message);
      return;
    }
    console.log('✅ Table form_bacteria_selections OK\n');

    // 3. Analyser les formulaires pour l'archivage automatique
    console.log('3️⃣ Analyse des formulaires pour archivage automatique...');
    
    // Récupérer toutes les bactéries
    const { data: allBacteria, error: allBacteriaError } = await supabase
      .from('form_bacteria_selections')
      .select('*')
      .order('form_id', { ascending: true });
      
    if (allBacteriaError) {
      console.log('❌ Erreur récupération bactéries:', allBacteriaError.message);
      return;
    }

    // Grouper par form_id
    const bacteriaByForm = {};
    allBacteria.forEach(bacteria => {
      if (!bacteriaByForm[bacteria.form_id]) {
        bacteriaByForm[bacteria.form_id] = [];
      }
      bacteriaByForm[bacteria.form_id].push(bacteria);
    });

    console.log(`📊 ${Object.keys(bacteriaByForm).length} formulaires avec bactéries trouvés`);

    // 4. Identifier les formulaires entièrement complétés
    console.log('\n4️⃣ Identification des formulaires entièrement complétés...');
    
    const fullyCompletedForms = [];
    const partiallyCompletedForms = [];
    const pendingForms = [];

    Object.entries(bacteriaByForm).forEach(([formId, bacteria]) => {
      const totalBacteria = bacteria.length;
      const completedBacteria = bacteria.filter(b => b.status === 'completed').length;
      const pendingBacteria = bacteria.filter(b => b.status === 'pending').length;
      const inProgressBacteria = bacteria.filter(b => b.status === 'in_progress').length;

      if (completedBacteria === totalBacteria && totalBacteria > 0) {
        fullyCompletedForms.push({
          form_id: formId,
          total: totalBacteria,
          completed: completedBacteria,
          bacteria: bacteria
        });
      } else if (completedBacteria > 0) {
        partiallyCompletedForms.push({
          form_id: formId,
          total: totalBacteria,
          completed: completedBacteria,
          pending: pendingBacteria,
          in_progress: inProgressBacteria,
          bacteria: bacteria
        });
      } else {
        pendingForms.push({
          form_id: formId,
          total: totalBacteria,
          completed: completedBacteria,
          pending: pendingBacteria,
          in_progress: inProgressBacteria,
          bacteria: bacteria
        });
      }
    });

    console.log(`🎯 Formulaires entièrement complétés: ${fullyCompletedForms.length}`);
    console.log(`🔄 Formulaires partiellement complétés: ${partiallyCompletedForms.length}`);
    console.log(`⏳ Formulaires en attente: ${pendingForms.length}`);

    // 5. Synchroniser les statuts des échantillons
    console.log('\n5️⃣ Synchronisation des statuts des échantillons...');
    
    let archiveCount = 0;
    let waitingCount = 0;

    // Archiver les formulaires entièrement complétés
    for (const form of fullyCompletedForms) {
      console.log(`📋 Archivage du formulaire ${form.form_id} (${form.completed}/${form.total} bactéries complétées)`);
      
      const { data: updateResult, error: updateError } = await supabase
        .from('samples')
        .update({ 
          status: 'archived',
          modified_at: new Date().toISOString()
        })
        .eq('form_id', form.form_id);
        
      if (updateError) {
        console.log(`❌ Erreur archivage ${form.form_id}:`, updateError.message);
      } else {
        console.log(`✅ Formulaire ${form.form_id} archivé automatiquement`);
        archiveCount++;
      }
    }

    // Mettre en attente les formulaires partiels
    for (const form of [...partiallyCompletedForms, ...pendingForms]) {
      const { data: updateResult, error: updateError } = await supabase
        .from('samples')
        .update({ 
          status: 'waiting_reading',
          modified_at: new Date().toISOString()
        })
        .eq('form_id', form.form_id);
        
      if (updateError) {
        console.log(`❌ Erreur mise à jour ${form.form_id}:`, updateError.message);
      } else {
        waitingCount++;
      }
    }

    // 6. Rapport final
    console.log('\n6️⃣ RAPPORT DE SYNCHRONISATION');
    console.log('==============================');
    console.log(`✅ Formulaires archivés automatiquement: ${archiveCount}`);
    console.log(`⏳ Formulaires en attente de lecture: ${waitingCount}`);
    console.log(`📊 Total formulaires traités: ${archiveCount + waitingCount}`);

    // 7. Afficher les détails des formulaires entièrement complétés
    if (fullyCompletedForms.length > 0) {
      console.log('\n📋 DÉTAILS DES FORMULAIRES ARCHIVÉS:');
      fullyCompletedForms.forEach((form, index) => {
        console.log(`\n${index + 1}. Formulaire: ${form.form_id}`);
        console.log(`   Status: ENTIÈREMENT COMPLÉTÉ (${form.completed}/${form.total})`);
        console.log(`   Bactéries:`);
        form.bacteria.forEach(bacteria => {
          console.log(`     - ${bacteria.bacteria_name} (${bacteria.bacteria_delay}) ✅`);
        });
      });
    }

    // 8. Afficher les détails des formulaires en attente
    if (partiallyCompletedForms.length > 0) {
      console.log('\n⏳ DÉTAILS DES FORMULAIRES EN ATTENTE:');
      partiallyCompletedForms.slice(0, 5).forEach((form, index) => {
        console.log(`\n${index + 1}. Formulaire: ${form.form_id}`);
        console.log(`   Status: PARTIELLEMENT COMPLÉTÉ (${form.completed}/${form.total})`);
        console.log(`   Bactéries complétées: ${form.completed}`);
        console.log(`   Bactéries en attente: ${form.pending}`);
        console.log(`   Bactéries en cours: ${form.in_progress}`);
      });
      
      if (partiallyCompletedForms.length > 5) {
        console.log(`   ... et ${partiallyCompletedForms.length - 5} autres formulaires`);
      }
    }

    console.log('\n🎉 SYNCHRONISATION TERMINÉE AVEC SUCCÈS !');
    console.log('Les formulaires entièrement complétés ont été archivés automatiquement.');
    console.log('Les formulaires partiels restent en "lectures-en-attente".');

  } catch (error) {
    console.error('❌ Erreur lors de la synchronisation:', error);
  }
}

// Exécuter la synchronisation
synchroniserArchivageAutomatique(); 