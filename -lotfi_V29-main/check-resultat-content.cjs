const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkResultatContent() {
  console.log('🔍 VÉRIFICATION DU CONTENU DE LA COLONNE RESULTAT');
  console.log('================================================\n');

  try {
    // 1. Vérifier la structure de la table
    console.log('1️⃣ Test de connexion et structure...');
    const { data: testData, error: testError } = await supabase
      .from('samples')
      .select('id, number, status')
      .limit(1);

    if (testError) {
      console.error('❌ Erreur de connexion:', testError.message);
      return;
    }
    console.log('✅ Connexion OK\n');

    // 2. Essayer de récupérer la colonne resultat
    console.log('2️⃣ Test de la colonne resultat...');
    const { data: resultatData, error: resultatError } = await supabase
      .from('samples')
      .select('id, number, status, resultat')
      .limit(10);

    if (resultatError) {
      console.error('❌ Erreur colonne resultat:', resultatError.message);
      
      // Essayer de créer la colonne
      console.log('\n🔧 Tentative d\'ajout de la colonne...');
      console.log('Veuillez exécuter cette commande SQL dans Supabase:');
      console.log('ALTER TABLE samples ADD COLUMN resultat TEXT;');
      return;
    }

    console.log('✅ Colonne resultat accessible\n');

    // 3. Analyser le contenu
    console.log('3️⃣ Analyse du contenu de la colonne resultat...');
    console.log(`Total échantillons récupérés: ${resultatData.length}\n`);

    let withResultat = 0;
    let conformes = 0;
    let nonConformes = 0;
    let vides = 0;

    resultatData.forEach((sample, index) => {
      const resultat = sample.resultat;
      
      if (resultat && resultat.trim() !== '') {
        withResultat++;
        if (resultat.toLowerCase().includes('conforme') && !resultat.toLowerCase().includes('non')) {
          conformes++;
          console.log(`  ✅ ${sample.number}: "${resultat}"`);
        } else if (resultat.toLowerCase().includes('non') && resultat.toLowerCase().includes('conforme')) {
          nonConformes++;
          console.log(`  ❌ ${sample.number}: "${resultat}"`);
        } else {
          console.log(`  ❓ ${sample.number}: "${resultat}" (statut incertain)`);
        }
      } else {
        vides++;
        console.log(`  ⚪ ${sample.number}: vide/null (statut: ${sample.status})`);
      }
    });

    console.log('\n📊 RÉSUMÉ:');
    console.log(`  • Échantillons avec résultat: ${withResultat}`);
    console.log(`  • Conformes: ${conformes}`);
    console.log(`  • Non conformes: ${nonConformes}`);
    console.log(`  • Vides/null: ${vides}`);

    if (withResultat > 0) {
      const tauxConformite = Math.round((conformes / withResultat) * 100);
      console.log(`  • Taux de conformité: ${tauxConformite}%`);
    } else {
      console.log('  ⚠️ Aucun échantillon n\'a de résultat final!');
      console.log('  💡 Pour ajouter des résultats, allez sur:');
      console.log('     http://localhost:8080/forms-history');
      console.log('     Cliquez sur "Voir" puis saisissez les résultats');
    }

    // 4. Récupérer plus d'échantillons pour une vue complète
    console.log('\n4️⃣ Vue complète de tous les échantillons...');
    const { data: allSamples, error: allError } = await supabase
      .from('samples')
      .select('id, number, status, resultat')
      .order('created_at', { ascending: false })
      .limit(50);

    if (allError) {
      console.error('❌ Erreur récupération complète:', allError.message);
      return;
    }

    let totalWithResultat = 0;
    let totalConformes = 0;

    allSamples.forEach(sample => {
      if (sample.resultat && sample.resultat.trim() !== '') {
        totalWithResultat++;
        if (sample.resultat.toLowerCase().includes('conforme') && !sample.resultat.toLowerCase().includes('non')) {
          totalConformes++;
        }
      }
    });

    console.log(`Total échantillons analysés: ${allSamples.length}`);
    console.log(`Échantillons avec résultat final: ${totalWithResultat}`);
    console.log(`Échantillons conformes: ${totalConformes}`);

    if (totalWithResultat > 0) {
      const tauxGlobal = Math.round((totalConformes / totalWithResultat) * 100);
      console.log(`Taux de conformité global: ${tauxGlobal}%`);
    } else {
      console.log('\n🎯 SOLUTION:');
      console.log('1. Allez sur http://localhost:8080/forms-history');
      console.log('2. Cliquez sur "Voir" pour un formulaire archivé');
      console.log('3. Saisissez les résultats et marquez "Conforme" ou "Non conforme"');
      console.log('4. Le tableau de bord se mettra à jour automatiquement');
    }

  } catch (error) {
    console.error('💥 Erreur générale:', error.message);
  }
}

checkResultatContent(); 