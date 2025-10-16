import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Trash2, AlertTriangle, Database, RefreshCw, 
  FileText, Users, Settings, Shield, ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { apiClient } from '@/services/apiClient';

interface DatabaseStats {
  samples_count: number;
  forms_count: number;
  r1_samples: number;
  r2_samples: number;
  baiko_samples: number;
}

const AdminPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<DatabaseStats>({
    samples_count: 0,
    forms_count: 0,
    r1_samples: 0,
    r2_samples: 0,
    baiko_samples: 0
  });

  // Vérifier les permissions d'accès
  useEffect(() => {
    if (!user || user.role !== 'coordinator') {
      toast({
        title: "Accès refusé",
        description: "Seuls les demandeurs peuvent accéder à cette page.",
        variant: "destructive"
      });
      navigate('/quality-control');
    }
  }, [user, navigate, toast]);

  // Charger les statistiques de la base de données
  const loadDatabaseStats = async () => {
    try {
      setLoading(true);

      // Récupérer tous les échantillons pour calculer les statistiques
      const samplesResponse = await apiClient.getSamples();
      
      if (samplesResponse.error) {
        throw new Error(samplesResponse.error);
      }

      const samples = samplesResponse.data || [];

      // Calculer les statistiques
      const uniqueForms = new Set(samples.map(sample => sample.formId).filter(Boolean));
      const r1Samples = samples.filter(sample => sample.site === 'R1');
      const r2Samples = samples.filter(sample => sample.site === 'R2');
      const baikoSamples = samples.filter(sample => sample.site === 'BAIKO');

      setStats({
        samples_count: samples.length,
        forms_count: uniqueForms.size,
        r1_samples: r1Samples.length,
        r2_samples: r2Samples.length,
        baiko_samples: baikoSamples.length
      });

    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les statistiques de la base de données",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'coordinator') {
      loadDatabaseStats();
    }
  }, [user]);

  // Fonction pour nettoyer complètement la base de données
  const handleCleanDatabase = async () => {
    try {
      setLoading(true);

      // Supprimer toutes les sélections de bactéries
      console.log('🧹 Suppression de toutes les sélections de bactéries...');
      
      // Récupérer toutes les sélections de bactéries pour les supprimer
      const bacteriaResponse = await apiClient.getFormBacteriaSelections();
      
      if (bacteriaResponse.error) {
        console.error('Erreur lors de la récupération des sélections de bactéries:', bacteriaResponse.error);
      } else {
        const bacteriaSelections = bacteriaResponse.data || [];
        
        // Supprimer toutes les sélections de bactéries une par une
        for (const bacteria of bacteriaSelections) {
          const deleteResponse = await apiClient.deleteFormBacteriaSelection(bacteria.id);
          if (deleteResponse.error) {
            console.error(`Erreur lors de la suppression de la sélection de bactérie ${bacteria.id}:`, deleteResponse.error);
          }
        }
        
        console.log(`✅ ${bacteriaSelections.length} sélections de bactéries supprimées`);
      }
      
      // Récupérer tous les échantillons pour les supprimer
      const samplesResponse = await apiClient.getSamples();
      
      if (samplesResponse.error) {
        throw new Error(samplesResponse.error);
      }

      const samples = samplesResponse.data || [];

      // Supprimer tous les échantillons un par un
      for (const sample of samples) {
        const deleteResponse = await apiClient.deleteSample(sample.id);
        if (deleteResponse.error) {
          console.error(`Erreur lors de la suppression de l'échantillon ${sample.id}:`, deleteResponse.error);
        }
      }

      toast({
        title: "Base de données nettoyée",
        description: "Tous les échantillons ont été supprimés avec succès.",
        duration: 3000
      });

      // Recharger les statistiques
      await loadDatabaseStats();

    } catch (error) {
      console.error('Erreur lors du nettoyage de la base de données:', error);
      toast({
        title: "Erreur",
        description: "Impossible de nettoyer la base de données",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour supprimer seulement les échantillons de test
  const handleCleanTestData = async () => {
    try {
      setLoading(true);

      // Supprimer les sélections de bactéries de test
      console.log('🧹 Suppression des sélections de bactéries de test...');
      
      // Récupérer toutes les sélections de bactéries pour filtrer celles de test
      const bacteriaResponse = await apiClient.getFormBacteriaSelections();
      
      if (bacteriaResponse.error) {
        console.error('Erreur lors de la récupération des sélections de bactéries:', bacteriaResponse.error);
      } else {
        const bacteriaSelections = bacteriaResponse.data || [];
        
        // Filtrer et supprimer les sélections de bactéries de test
        const testBacteriaSelections = bacteriaSelections.filter(bacteria => 
          bacteria.form_id && bacteria.form_id.startsWith('test-form-')
        );
        
        for (const bacteria of testBacteriaSelections) {
          const deleteResponse = await apiClient.deleteFormBacteriaSelection(bacteria.id);
          if (deleteResponse.error) {
            console.error(`Erreur lors de la suppression de la sélection de bactérie ${bacteria.id}:`, deleteResponse.error);
          }
        }
        
        console.log(`✅ ${testBacteriaSelections.length} sélections de bactéries de test supprimées`);
      }

      // Supprimer les échantillons de test
      console.log('🧹 Suppression des échantillons de test...');
      
      // Récupérer tous les échantillons pour filtrer ceux de test
      const samplesResponse = await apiClient.getSamples();
      
      if (samplesResponse.error) {
        throw new Error(samplesResponse.error);
      }

      const samples = samplesResponse.data || [];
      
      // Filtrer et supprimer les échantillons de test
      const testSamples = samples.filter(sample => 
        sample.form_id && sample.form_id.startsWith('test-form-')
      );
      
      for (const sample of testSamples) {
        const deleteResponse = await apiClient.deleteSample(sample.id);
        if (deleteResponse.error) {
          console.error(`Erreur lors de la suppression de l'échantillon ${sample.id}:`, deleteResponse.error);
        }
      }
      
      console.log(`✅ ${testSamples.length} échantillons de test supprimés`);

      toast({
        title: "Données de test supprimées",
        description: "Tous les formulaires de test ont été supprimés.",
        duration: 3000
      });

      // Recharger les statistiques
      await loadDatabaseStats();

    } catch (error) {
      console.error('Erreur lors de la suppression des données de test:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer les données de test",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'coordinator') {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        title="Administration" 
        hideMenuItems={['Lectures en Attente', 'Historique', 'Formulaires', 'Administration']} 
      />

      <div className="bg-[#0d47a1] text-white py-4">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 text-white hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Retour</span>
            </Button>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Shield className="h-6 w-6" />
              Panneau d'Administration
            </h1>
          </div>
          <Badge className="bg-white text-[#0d47a1] font-semibold">
            Demandeur
          </Badge>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        {/* Statistiques de la base de données */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Échantillons
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.samples_count}</div>
              <p className="text-xs text-muted-foreground">Total dans la BDD</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Database className="h-4 w-4" />
                Formulaires
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.forms_count}</div>
              <p className="text-xs text-muted-foreground">Formulaires uniques</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Database className="h-4 w-4" />
                Échantillons R1
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.r1_samples}</div>
              <p className="text-xs text-muted-foreground">Site R1</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Database className="h-4 w-4" />
                Échantillons R2
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.r2_samples}</div>
              <p className="text-xs text-muted-foreground">Site R2</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Database className="h-4 w-4" />
                Échantillons BAIKO
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.baiko_samples}</div>
              <p className="text-xs text-muted-foreground">Site BAIKO</p>
            </CardContent>
          </Card>
        </div>

        {/* Actions d'administration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5" />
                Gestion des données
              </CardTitle>
              <CardDescription>
                Outils pour gérer et nettoyer les données de l'application.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={loadDatabaseStats}
                disabled={loading}
                variant="outline"
                className="w-full"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Actualiser les statistiques
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={loading}
                    className="w-full border-yellow-500 text-yellow-600 hover:bg-yellow-50"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Supprimer les données de test
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-yellow-500" />
                      Supprimer les données de test
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action supprimera tous les formulaires commençant par "test-form-".
                      Les données de production ne seront pas affectées.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleCleanTestData}
                      className="bg-yellow-600 hover:bg-yellow-700"
                    >
                      Supprimer les données de test
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    disabled={loading}
                    className="w-full"
                  >
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Nettoyer toute la base de données
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                      Nettoyer complètement la base de données
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      ⚠️ <strong>ATTENTION :</strong> Cette action supprimera TOUTES les données de l'application :
                      <br />• {stats.samples_count} échantillons
                      <br />• {stats.forms_count} formulaires
                      <br />• {stats.r1_samples} échantillons R1
                      <br />• {stats.r2_samples} échantillons R2
                      <br />• {stats.baiko_samples} échantillons BAIKO
                      <br /><br />Cette action est irréversible !
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleCleanDatabase}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Nettoyer la base de données
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Navigation rapide
              </CardTitle>
              <CardDescription>
                Accès rapide aux différentes sections de l'application.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={() => navigate('/sample-entry')}
                variant="outline"
                className="w-full"
              >
                <FileText className="h-4 w-4 mr-2" />
                Saisie d'échantillons
              </Button>

              <Button
                onClick={() => navigate('/lectures-en-attente')}
                variant="outline"
                className="w-full"
              >
                <Users className="h-4 w-4 mr-2" />
                Lectures en attente
              </Button>

              <Button
                onClick={() => navigate('/quality-control')}
                variant="outline"
                className="w-full"
              >
                <Settings className="h-4 w-4 mr-2" />
                Contrôle qualité
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Informations système */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Informations système</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <strong>Utilisateur :</strong> {user?.name || 'Non défini'}
              </div>
              <div>
                <strong>Rôle :</strong> {user?.role || 'Non défini'}
              </div>
              <div>
                <strong>Dernière mise à jour :</strong> {new Date().toLocaleString('fr-FR')}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AdminPage;
