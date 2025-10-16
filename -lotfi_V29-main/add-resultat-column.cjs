const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://bkdcbrnfzgnafjwnryme.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJrZGNicm5memduYWZqd25yeW1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU2ODA1MTAsImV4cCI6MjA2MTI1NjUxMH0.cdzP9f_Bg1TlrBs-v1DsOb5Iv-tfK0KURPwZn1hwYMU'
);

async function ajouterColonneResultat() {
  console.log('🔄 AJOUT DE LA COLONNE RÉSULTAT DANS SUPABASE');
  console.log('==============================================\\n');

  try {
    // 1. Vérifier la connexion Supabase
    console.log('1️⃣ Test de connexion Supabase...');
    const { data: testConnection, error: connectionError } = await supabase
      .from('samples')
      .select('id')
      .limit(1);
    
    if (connectionError) {
      throw new Error(`Erreur de connexion: ${connectionError.message}`);
    }
    
    console.log('✅ Connexion Supabase réussie\\n');

    // 2. Vérifier si la colonne existe déjà
    console.log('2️⃣ Vérification de la structure actuelle de la table samples...');
    
    // Essayer de sélectionner la colonne 'resultat' pour voir si elle existe
    const { data: testColumn, error: testError } = await supabase
      .from('samples')
      .select('resultat')
      .limit(1);
    
    if (testError && testError.message.includes('column "resultat" does not exist')) {
      console.log('⚠️ La colonne "resultat" n\'existe pas encore, elle sera ajoutée via SQL\\n');
    } else if (testError) {
      console.log('❌ Erreur lors de la vérification:', testError.message);
    } else {
      console.log('✅ La colonne "resultat" existe déjà dans la table samples\\n');
      
      // Tester une mise à jour pour vérifier les permissions
      console.log('3️⃣ Test de mise à jour de la colonne resultat...');
      const { data: updateTest, error: updateError } = await supabase
        .from('samples')
        .update({ resultat: 'Test - Colonne fonctionnelle' })
        .eq('id', 'test-non-existant') // ID qui n'existe pas pour ne pas modifier de vraies données
        .select();
      
      // Même si l'ID n'existe pas, si la colonne existe, l'erreur sera différente
      if (updateError && !updateError.message.includes('column "resultat" does not exist')) {
        console.log('✅ La colonne resultat est accessible en écriture\\n');
      }
      
      return;
    }

    // 3. Instructions pour ajouter la colonne manuellement
    console.log('📋 INSTRUCTIONS POUR AJOUTER LA COLONNE MANUELLEMENT:\\n');
    console.log('🔧 Connectez-vous à votre dashboard Supabase:');
    console.log('   👉 https://supabase.com/dashboard/project/bkdcbrnfzgnafjwnryme\\n');
    
    console.log('🔧 Allez dans "SQL Editor" et exécutez cette requête:');
    console.log('   ==========================================');
    console.log('   ALTER TABLE samples ADD COLUMN resultat TEXT;');
    console.log('   ==========================================\\n');
    
    console.log('🔧 Ou utilisez l\'interface "Table Editor":');
    console.log('   1. Allez dans "Table Editor"');
    console.log('   2. Sélectionnez la table "samples"');
    console.log('   3. Cliquez sur "Add Column"');
    console.log('   4. Nom: "resultat"');
    console.log('   5. Type: "text"');
    console.log('   6. Nullable: true (coché)');
    console.log('   7. Cliquez sur "Save"\\n');

    // 4. Tester à nouveau après l'ajout (simulation)
    console.log('4️⃣ Après avoir ajouté la colonne, relancez ce script pour vérifier\\n');
    
    console.log('✅ RÉSUMÉ:');
    console.log('   - Colonne à ajouter: "resultat" (TEXT, nullable)');
    console.log('   - Table: samples');
    console.log('   - Utilisation: Stockage des résultats de lecture microbiologique');
    console.log('   - Interface: Nouvelle colonne dans la page "Saisie des résultats"\\n');

  } catch (error) {
    console.error('❌ Erreur lors de l\'ajout de la colonne:', error.message);
    console.error('💡 Vérifiez vos permissions Supabase et votre connexion internet');
  }
}

ajouterColonneResultat(); 