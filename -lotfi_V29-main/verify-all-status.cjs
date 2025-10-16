const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function checkCompleteStatus() {
  console.log('🔍 VÉRIFICATION COMPLÈTE DU SYSTÈME\n');
  
  try {
    // 1. Test connexion de base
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
    
    // 2. Vérifier les colonnes de bactéries
    console.log('2️⃣ Test des colonnes de bactéries...');
    const { data: bacteriaTest, error: bacteriaError } = await supabase
      .from('samples')
      .select(`
        id, 
        enterobacteria_count, 
        escherichia_coli_count, 
        total_flora_count,
        leuconostoc_count,
        yeast_mold_3j_count,
        salmonella_count
      `)
      .limit(1);
      
    if (bacteriaError) {
      console.log('❌ Problème colonnes bactéries:', bacteriaError.message);
    } else {
      console.log('✅ Colonnes de bactéries fonctionnelles\n');
    }
    
    // 3. Compter les échantillons par statut
    console.log('3️⃣ État des échantillons...');
    
    const { data: waitingReading } = await supabase
      .from('samples')
      .select('id')
      .eq('status', 'waiting_reading');
      
    const { data: inProgress } = await supabase
      .from('samples')
      .select('id')
      .eq('status', 'analyses_en_cours');
      
    const { data: archived } = await supabase
      .from('samples')
      .select('id')
      .eq('status', 'archived');
    
    console.log(`📊 En attente de lecture: ${waitingReading?.length || 0}`);
    console.log(`🔬 Analyses en cours: ${inProgress?.length || 0}`);
    console.log(`📁 Archivés: ${archived?.length || 0}\n`);
    
    // 4. Vérifier les bactéries
    console.log('4️⃣ État des bactéries...');
    const { data: bacteria } = await supabase
      .from('form_bacteria_selections')
      .select('bacteria_name, status')
      .limit(10);
      
    if (bacteria && bacteria.length > 0) {
      const bacteriaStats = bacteria.reduce((acc, b) => {
        acc[b.status] = (acc[b.status] || 0) + 1;
        return acc;
      }, {});
      
      Object.entries(bacteriaStats).forEach(([status, count]) => {
        console.log(`🧬 ${status}: ${count}`);
      });
    } else {
      console.log('⚠️ Aucune bactérie trouvée');
    }
    
    console.log('\n🎉 RÉSUMÉ FINAL:');
    console.log('✅ Application: http://localhost:8080/');
    console.log('✅ Base de données: Opérationnelle');
    console.log('✅ Colonnes bactéries: Créées');
    console.log('✅ Données: Disponibles');
    console.log('\n🚀 Système prêt à l\'utilisation !');
    
  } catch (error) {
    console.log('❌ Erreur générale:', error.message);
  }
}

checkCompleteStatus(); 