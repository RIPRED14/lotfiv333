const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function debugSupabaseStructure() {
  console.log('🔍 ANALYSE DE LA STRUCTURE SUPABASE');
  console.log('=====================================');

  try {
    // Récupérer un échantillon pour analyser sa structure
    const { data: samples, error } = await supabase
      .from('samples')
      .select('*')
      .limit(1);

    if (error) {
      console.error('❌ Erreur lors de la récupération:', error);
      return;
    }

    if (samples && samples.length > 0) {
      const sample = samples[0];
      console.log('📊 Structure d\'un échantillon Supabase:');
      console.log('Nombre de propriétés:', Object.keys(sample).length);
      console.log('\n🔑 Toutes les clés disponibles:');
      
      Object.keys(sample).forEach((key, index) => {
        console.log(`${index + 1}. ${key}: ${typeof sample[key]} = ${sample[key]}`);
      });

      console.log('\n📋 Clés triées par ordre alphabétique:');
      const sortedKeys = Object.keys(sample).sort();
      sortedKeys.forEach((key, index) => {
        console.log(`${index + 1}. ${key}`);
      });

    } else {
      console.log('❌ Aucun échantillon trouvé');
    }

  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

debugSupabaseStructure();