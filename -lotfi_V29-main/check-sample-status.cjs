const { createClient } = require('@supabase/supabase-js');

// Configuration Supabase
const supabaseUrl = 'https://zxflqhozehwrqhsqrhqe.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4ZmxxaG96ZWh3cnFoc3FyaHFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzE0MDEzMjIsImV4cCI6MjA0Njk3NzMyMn0.KhXcWJHa3UzkhZZy-KZNbNErvANz0qJdSECIGnc8OhE';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSampleStatus() {
  console.log('🔍 VÉRIFICATION DU STATUT DES ÉCHANTILLONS');
  console.log('==========================================');
  
  const formId = 'form-2025-06-24-ebjluui';
  
  try {
    // 1. Vérifier les échantillons de ce formulaire
    const { data: samples, error: samplesError } = await supabase
      .from('samples')
      .select('id, form_id, number, site, brand, product, ready_time, fabrication, dlc, ph, acidity, status, modified_at, modified_by')
      .eq('form_id', formId)
      .order('number', { ascending: true });

    if (samplesError) {
      console.error('❌ Erreur:', samplesError);
      return;
    }

    if (!samples || samples.length === 0) {
      console.log('❌ Aucun échantillon trouvé pour le formulaire:', formId);
      return;
    }

    console.log(`✅ ${samples.length} échantillons trouvés pour le formulaire ${formId}:`);
    console.log('');
    
    samples.forEach((sample, index) => {
      console.log(`📋 Échantillon ${index + 1}:`);
      console.log(`   ID: ${sample.id}`);
      console.log(`   Numéro: ${sample.number}`);
      console.log(`   Site: ${sample.site}`);
      console.log(`   Brand: ${sample.brand}`);
      console.log(`   Produit: ${sample.product}`);
      console.log(`   Heure: ${sample.ready_time || 'NON DÉFINIE'}`);
      console.log(`   Fabrication: ${sample.fabrication || 'NON DÉFINIE'}`);
      console.log(`   DLC: ${sample.dlc || 'NON DÉFINIE'}`);
      console.log(`   pH: ${sample.ph || 'NON DÉFINI'}`);
      console.log(`   Acidité: ${sample.acidity || 'NON DÉFINIE'}`);
      console.log(`   STATUT: ${sample.status} 🎯`);
      console.log(`   Modifié: ${sample.modified_at} par ${sample.modified_by || 'INCONNU'}`);
      console.log('   ---');
    });

    // 2. Vérifier les bactéries sélectionnées pour ce formulaire
    const { data: bacteria, error: bacteriaError } = await supabase
      .from('form_bacteria_selections')
      .select('*')
      .eq('form_id', formId)
      .order('created_at', { ascending: true });

    if (bacteriaError) {
      console.error('❌ Erreur bactéries:', bacteriaError);
    } else {
      console.log(`\n🦠 ${bacteria?.length || 0} bactérie(s) sélectionnée(s) pour ce formulaire:`);
      bacteria?.forEach((b, index) => {
        console.log(`   ${index + 1}. ${b.bacteria_name} (${b.bacteria_delay}) - Statut: ${b.status}`);
      });
    }

    // 3. Diagnostic du problème
    console.log('\n🩺 DIAGNOSTIC:');
    const hasSamplesWaitingReading = samples.some(s => s.status === 'waiting_reading');
    const hasSamplesAnalysesEnCours = samples.some(s => s.status === 'analyses_en_cours');
    
    if (hasSamplesWaitingReading) {
      console.log('✅ Des échantillons sont en "waiting_reading" - Normal pour les lectures en attente');
    }
    
    if (hasSamplesAnalysesEnCours) {
      console.log('✅ Des échantillons sont en "analyses_en_cours" - Le technicien peut les modifier');
    }
    
    if (!hasSamplesWaitingReading && !hasSamplesAnalysesEnCours) {
      console.log('⚠️ Problème: Aucun échantillon en "waiting_reading" ou "analyses_en_cours"');
      console.log('   Statuts trouvés:', [...new Set(samples.map(s => s.status))]);
    }

  } catch (error) {
    console.error('❌ Erreur générale:', error);
  }
}

// Fonction pour corriger le statut si nécessaire
async function fixSampleStatus(shouldFix = false) {
  if (!shouldFix) {
    console.log('\n💡 Pour corriger le statut, relancez avec: node check-sample-status.cjs fix');
    return;
  }

  console.log('\n🔧 CORRECTION DU STATUT DES ÉCHANTILLONS');
  console.log('========================================');
  
  const formId = 'form-2025-06-24-ebjluui';
  
  try {
    // Mettre les échantillons en "analyses_en_cours" pour permettre au technicien de les modifier
    const { data, error } = await supabase
      .from('samples')
      .update({ 
        status: 'analyses_en_cours',
        modified_at: new Date().toISOString(),
        modified_by: 'Script de correction'
      })
      .eq('form_id', formId)
      .select('id, number, status');

    if (error) {
      console.error('❌ Erreur lors de la correction:', error);
      return;
    }

    console.log(`✅ ${data?.length || 0} échantillons mis à jour vers "analyses_en_cours"`);
    data?.forEach(sample => {
      console.log(`   - Échantillon ${sample.number}: ${sample.status}`);
    });

  } catch (error) {
    console.error('❌ Erreur générale:', error);
  }
}

// Exécution
async function main() {
  await checkSampleStatus();
  
  const shouldFix = process.argv.includes('fix');
  await fixSampleStatus(shouldFix);
}

main(); 