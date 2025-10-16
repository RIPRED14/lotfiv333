const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function chercherFormulaires() {
  console.log('🔍 RECHERCHE DES FORMULAIRES DISPONIBLES');
  console.log('========================================\n');

  try {
    // 1. Chercher tous les formulaires uniques
    console.log('1️⃣ Recherche de tous les formulaires...');
    const { data: allSamples, error: samplesError } = await supabase
      .from('samples')
      .select('form_id, status, created_at, report_title, site, brand')
      .order('created_at', { ascending: false });

    if (samplesError) {
      console.log('❌ Erreur:', samplesError.message);
      return;
    }

    if (!allSamples || allSamples.length === 0) {
      console.log('❌ Aucun échantillon trouvé dans la base de données');
      return;
    }

    // Grouper par form_id
    const formulaires = {};
    allSamples.forEach(sample => {
      if (!formulaires[sample.form_id]) {
        formulaires[sample.form_id] = {
          form_id: sample.form_id,
          report_title: sample.report_title,
          site: sample.site,
          brand: sample.brand,
          created_at: sample.created_at,
          statuses: new Set(),
          count: 0
        };
      }
      formulaires[sample.form_id].statuses.add(sample.status);
      formulaires[sample.form_id].count++;
    });

    console.log(`✅ ${Object.keys(formulaires).length} formulaires trouvés:\n`);

    Object.values(formulaires).forEach((form, index) => {
      const statusList = Array.from(form.statuses).join(', ');
      const date = new Date(form.created_at).toLocaleDateString('fr-FR');
      
      console.log(`${index + 1}. ${form.form_id}`);
      console.log(`   📋 Titre: ${form.report_title || 'Sans titre'}`);
      console.log(`   🏢 Site: ${form.site} | Marque: ${form.brand}`);
      console.log(`   📅 Date: ${date}`);
      console.log(`   📊 Statuts: ${statusList}`);
      console.log(`   🧪 Échantillons: ${form.count}`);
      console.log('');
    });

    // 2. Chercher les formulaires en attente de lecture
    console.log('2️⃣ Formulaires avec échantillons en attente de lecture...');
    const { data: waitingSamples, error: waitingError } = await supabase
      .from('samples')
      .select('form_id, count(*)')
      .eq('status', 'waiting_reading')
      .group('form_id');

    if (waitingError) {
      console.log('❌ Erreur:', waitingError.message);
    } else {
      console.log(`✅ ${waitingSamples?.length || 0} formulaires avec échantillons en attente`);
    }

    // 3. Chercher les bactéries sélectionnées
    console.log('\n3️⃣ Recherche des bactéries sélectionnées...');
    const { data: bacteria, error: bacteriaError } = await supabase
      .from('form_bacteria_selections')
      .select('form_id, bacteria_name, status, id')
      .order('created_at', { ascending: false })
      .limit(10);

    if (bacteriaError) {
      console.log('❌ Erreur:', bacteriaError.message);
    } else if (bacteria && bacteria.length > 0) {
      console.log(`✅ ${bacteria.length} dernières sélections de bactéries:`);
      bacteria.forEach(b => {
        console.log(`   - ${b.form_id}: ${b.bacteria_name} (${b.status}) [ID: ${b.id}]`);
      });
    } else {
      console.log('⚠️ Aucune sélection de bactérie trouvée');
    }

    console.log('\n💡 INSTRUCTIONS:');
    console.log('================');
    console.log('1. Utilisez un des form_id listés ci-dessus');
    console.log('2. Vérifiez qu\'il y a des échantillons avec status "waiting_reading"');
    console.log('3. Utilisez un bacteria_id valide de la liste');

  } catch (error) {
    console.error('❌ Erreur lors de la recherche:', error.message);
  }
}

chercherFormulaires(); 