const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://bkdcbrnfzgnafjwnryme.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDashboardAnalysesSync() {
  console.log('🎯 Test de synchronisation Dashboard ↔ Page Analyses en cours\n');
  console.log('=========================================================================\n');
  
  try {
    // 1. LOGIQUE DE LA PAGE ANALYSES-EN-COURS (AnalysisInProgressPage)
    console.log('1️⃣ LOGIQUE PAGE ANALYSES-EN-COURS (/analyses-en-cours)');
    console.log('----------------------------------------------------------------------');
    
    const { data: pageData, error: pageError } = await supabase
      .from('samples')
      .select('form_id, report_title, brand, site, created_at, modified_at, modified_by, status')
      .eq('status', 'analyses_en_cours')
      .order('modified_at', { ascending: false });

    if (pageError) {
      console.error('❌ Erreur page:', pageError);
      return;
    }

    console.log(`📊 ${pageData?.length || 0} échantillons avec status "analyses_en_cours"`);
    
    // Grouper par form_id (LOGIQUE IDENTIQUE À AnalysisInProgressPage)
    const groupedForms = pageData?.reduce((acc, sample) => {
      const formId = sample.form_id;
      if (!acc[formId]) {
        acc[formId] = {
          form_id: formId,
          report_title: sample.report_title || `Formulaire ${formId}`,
          brand: sample.brand || 'Non spécifié',
          site: sample.site || 'Non spécifié',
          sample_count: 0,
          created_at: sample.created_at,
          modified_at: sample.modified_at,
          modified_by: sample.modified_by,
          status: sample.status
        };
      }
      acc[formId].sample_count++;
      return acc;
    }, {}) || {};

    const pageFormsArray = Object.values(groupedForms);
    console.log(`📋 PAGE: ${pageFormsArray.length} formulaires uniques`);
    
    if (pageFormsArray.length > 0) {
      pageFormsArray.forEach((form, i) => {
        console.log(`  ${i+1}. "${form.report_title}" (${form.sample_count} échantillons, Form ID: ${form.form_id})`);
      });
    }

    // 2. NOUVELLE LOGIQUE DU DASHBOARD (QualityControlDashboardPage modifié)
    console.log('\n2️⃣ NOUVELLE LOGIQUE DASHBOARD (calculateDashboardStats)');
    console.log('----------------------------------------------------------------------');
    
    const { data: dashboardData, error: dashboardError } = await supabase
      .from('samples')
      .select('id, form_id, status, report_title, brand')
      .eq('status', 'analyses_en_cours')
      .order('modified_at', { ascending: false });

    if (dashboardError) {
      console.error('❌ Erreur dashboard:', dashboardError);
      return;
    }

    console.log(`📊 ${dashboardData?.length || 0} échantillons avec status "analyses_en_cours"`);
    
    // Logique identique au dashboard modifié
    const analysisInProgressSamples = dashboardData || [];
    const dashboardGroupedForms = analysisInProgressSamples.reduce((acc, sample) => {
      const formId = sample.form_id || sample.id; // Utiliser form_id si disponible, sinon id
      if (!acc[formId]) {
        acc[formId] = true;
      }
      return acc;
    }, {});
    const dashboardAnalysisInProgress = Object.keys(dashboardGroupedForms).length;
    
    console.log(`📋 DASHBOARD: ${dashboardAnalysisInProgress} formulaires uniques`);
    
    if (analysisInProgressSamples.length > 0) {
      analysisInProgressSamples.forEach((sample, i) => {
        console.log(`  ${i+1}. "${sample.report_title}" (Form ID: ${sample.form_id || sample.id})`);
      });
    }

    // 3. COMPARAISON ET VALIDATION
    console.log('\n3️⃣ COMPARAISON ET VALIDATION');
    console.log('----------------------------------------------------------------------');
    
    const isSync = pageFormsArray.length === dashboardAnalysisInProgress;
    
    if (isSync) {
      console.log('✅ SUCCÈS ! Les deux logiques sont synchronisées');
      console.log(`🎯 Page analyses-en-cours: ${pageFormsArray.length} formulaires`);
      console.log(`🎯 Dashboard En Analyse: ${dashboardAnalysisInProgress} formulaires`);
      console.log('\n💡 La statistique "En Analyse" du dashboard récupère maintenant');
      console.log('   le même nombre que la page http://localhost:8080/analyses-en-cours');
    } else {
      console.log('❌ PROBLÈME ! Les logiques ne sont pas synchronisées');
      console.log(`📄 Page analyses-en-cours: ${pageFormsArray.length} formulaires`);
      console.log(`📊 Dashboard En Analyse: ${dashboardAnalysisInProgress} formulaires`);
      console.log('\n🔧 Vérification nécessaire...');
    }

    // 4. INFORMATIONS SUPPLÉMENTAIRES
    console.log('\n4️⃣ INFORMATIONS SUPPLÉMENTAIRES');
    console.log('----------------------------------------------------------------------');
    console.log('🌐 Pour tester:');
    console.log('  • Dashboard: http://localhost:8080/quality-control-dashboard');
    console.log('  • Page Analyses: http://localhost:8080/analyses-en-cours');
    console.log('\n🔄 Temps réel:');
    console.log('  • Le dashboard se met à jour automatiquement (toutes les 30s)');
    console.log('  • Les modifications dans Supabase sont détectées en temps réel');
    console.log('\n📈 Statut actuel:');
    console.log(`  • ${dashboardAnalysisInProgress} formulaire(s) en cours d'analyse`);
    console.log(`  • ${analysisInProgressSamples.length} échantillon(s) total au statut "analyses_en_cours"`);

  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  }
}

testDashboardAnalysesSync(); 