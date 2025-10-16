# V17 - Application de Contrôle Qualité Microbiologique

## Description

Application web de gestion des analyses microbiologiques pour le contrôle qualité alimentaire. Permet la saisie, le suivi et la validation des échantillons avec gestion des délais bactériologiques.

## Fonctionnalités

### 🔬 Gestion des Échantillons
- Saisie des échantillons alimentaires
- Contrôles organoleptiques (odeur, texture, goût, aspect)
- Mesure du pH
- Suivi par site (R1, R2, etc.)

### 🦠 Analyses Microbiologiques
- Support de 9+ types de bactéries
- Gestion des délais d'incubation (24h, 48h, 72h, 96h, 120h)
- Calcul automatique des jours de lecture
- Statuts en temps réel (prêt, en attente, en retard)

### 👥 Gestion des Rôles
- **Coordinateur** : Création et modification des formulaires
- **Technicien** : Saisie des analyses et résultats microbiologiques

### 📊 Workflow Complet
1. **Brouillon** : Création et modification des échantillons
2. **Analyses en cours** : Saisie des contrôles organoleptiques
3. **Lectures en attente** : Planification des lectures microbiologiques
4. **Archivé** : Formulaires terminés avec historique

## Technologies

- **Frontend** : React 18, TypeScript, Tailwind CSS
- **UI Components** : Shadcn/ui
- **Backend** : Supabase (PostgreSQL)
- **Build** : Vite
- **État** : Hooks React personnalisés

## Installation

### Prérequis
- Node.js 18+
- npm ou yarn
- Compte Supabase

### Configuration

1. Cloner le repository :
```bash
git clone https://github.com/RIPRED14/V17.git
cd V17
```

2. Installer les dépendances :
```bash
npm install
```

3. Configurer les variables d'environnement :
```bash
cp .env.example .env.local
```

Éditer `.env.local` avec vos clés Supabase :
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Lancer l'application :
```bash
npm run dev
```

L'application sera disponible sur `http://localhost:8080`

## Structure de la Base de Données

### Tables Principales

#### `samples`
- Stockage des échantillons et résultats
- Champs organoleptiques et microbiologiques
- Gestion des statuts et traçabilité

#### `form_bacteria_selections`
- Association formulaires ↔ bactéries
- Gestion des délais et jours de lecture
- Suivi des statuts de completion

## Types de Bactéries Supportées

| Bactérie | Délai | Code |
|----------|-------|------|
| Entérobactéries | 24h | `entero` |
| Escherichia coli | 24h | `ecoli` |
| Coliformes totaux | 24h | `coliformes` |
| Staphylocoques | 24h | `staphylocoques` |
| Listeria | 48h | `listeria` |
| Levures/Moisissures (3j) | 72h | `levures3j` |
| Flore totales | 72h | `flores` |
| Leuconostoc | 96h | `leuconostoc` |
| Levures/Moisissures (5j) | 120h | `levures5j` |

## Utilisation

### Créer un Nouveau Formulaire
1. Aller sur "Contrôle Qualité"
2. Cliquer sur "Nouveau Formulaire"
3. Ajouter des échantillons
4. Sélectionner les bactéries à analyser
5. Enregistrer

### Effectuer les Analyses
1. Remplir les contrôles organoleptiques
2. Mesurer et saisir le pH
3. Envoyer aux "Lectures en attente"

### Lectures Microbiologiques
1. Aller sur "Lectures en attente"
2. Sélectionner la bactérie à lire
3. Saisir les résultats (UFC/g)
4. Sauvegarder les résultats

## Développement

### Scripts Disponibles
```bash
npm run dev          # Serveur de développement
npm run build        # Build de production
npm run preview      # Aperçu du build
npm run type-check   # Vérification TypeScript
```

### Structure du Projet
```
src/
├── components/          # Composants React
├── hooks/              # Hooks personnalisés
├── pages/              # Pages de l'application
├── types/              # Types TypeScript
├── utils/              # Utilitaires
└── integrations/       # Configuration Supabase
```

## Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit les changements (`git commit -m 'Ajout nouvelle fonctionnalité'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Ouvrir une Pull Request

## Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## Support

Pour toute question ou problème, ouvrir une issue sur GitHub.

---

**Version** : 17.0
**Dernière mise à jour** : Juin 2025
