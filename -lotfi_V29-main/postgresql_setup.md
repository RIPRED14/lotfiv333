# Configuration PostgreSQL Local

Ce guide explique comment configurer PostgreSQL en local pour remplacer Supabase dans l'application de contrôle qualité microbiologique.

## Prérequis

1. **PostgreSQL 14+** installé localement
2. **Node.js** et **npm** pour l'application
3. Accès administrateur pour créer la base de données

## Installation PostgreSQL

### Windows
1. Télécharger PostgreSQL depuis https://www.postgresql.org/download/windows/
2. Installer avec les paramètres par défaut
3. Noter le mot de passe du superutilisateur `postgres`

### Configuration de base

1. **Créer la base de données**
```sql
-- Se connecter en tant que postgres
psql -U postgres

-- Créer la base de données
CREATE DATABASE lotfi_quality_control;

-- Créer un utilisateur dédié
CREATE USER lotfi_user WITH PASSWORD 'lotfi_password_2024';

-- Donner les privilèges
GRANT ALL PRIVILEGES ON DATABASE lotfi_quality_control TO lotfi_user;

-- Se connecter à la nouvelle base
\c lotfi_quality_control

-- Donner les privilèges sur le schéma public
GRANT ALL ON SCHEMA public TO lotfi_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO lotfi_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO lotfi_user;

-- Pour les futures tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO lotfi_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO lotfi_user;
```

2. **Exécuter le schéma**
```bash
# Depuis le répertoire du projet
psql -U lotfi_user -d lotfi_quality_control -f postgresql_schema.sql
```

## Configuration de l'application

### 1. Variables d'environnement

Créer un fichier `.env.local` :

```env
# Configuration PostgreSQL
DATABASE_URL=postgresql://lotfi_user:lotfi_password_2024@localhost:5432/lotfi_quality_control
DB_HOST=localhost
DB_PORT=5432
DB_NAME=lotfi_quality_control
DB_USER=lotfi_user
DB_PASSWORD=lotfi_password_2024

# Configuration de l'application
VITE_APP_NAME="Contrôle Qualité Microbiologique"
VITE_APP_VERSION="2.9.0"
VITE_APP_COMPANY="Laiterie Collet"
VITE_DEV_MODE=true

# API locale (sera créée)
VITE_API_URL=http://localhost:3001/api
```

### 2. Installation des dépendances PostgreSQL

```bash
npm install pg @types/pg
npm install express cors helmet morgan
npm install --save-dev @types/express @types/cors
```

## Structure des données

### Tables principales

1. **samples** - Échantillons principaux
2. **sites** - Sites de production
3. **produits** - Produits analysés
4. **bacteries_types** - Types de bactéries
5. **product_thresholds** - Seuils par produit
6. **analyses_planifiees** - Analyses planifiées
7. **analyses_en_cours** - Analyses en cours
8. **notifications** - Notifications système
9. **audit_logs** - Logs d'audit

### Relations importantes

- `samples.site` → `sites.nom`
- `samples.product` → `produits.nom`
- `produits.site_id` → `sites.id`
- `analyses_planifiees.sample_id` → `samples.id`
- `analyses_en_cours.sample_id` → `samples.id`

## Données de test

Pour insérer des données de test :

```sql
-- Insérer un site de test
INSERT INTO sites (nom, adresse, responsable) 
VALUES ('Site Principal', '123 Rue de la Laiterie', 'Jean Dupont');

-- Insérer des types de bactéries
INSERT INTO bacteries_types (nom, nom_technique, unite) VALUES
('Entérobactéries', 'Enterobacteriaceae', 'UFC/g'),
('Levures et Moisissures', 'Yeasts and Molds', 'UFC/g'),
('Flore Totale', 'Total Flora', 'UFC/g');

-- Insérer des seuils de produits
INSERT INTO product_thresholds (site, product_brand, enterobacteria_threshold, yeast_mold_threshold) VALUES
('Site Principal', 'Fromage Blanc', '100', '50'),
('Site Principal', 'Yaourt Nature', '10', '10');
```

## Vérification de l'installation

```sql
-- Vérifier les tables créées
\dt

-- Vérifier les données
SELECT COUNT(*) FROM samples;
SELECT COUNT(*) FROM sites;
SELECT COUNT(*) FROM product_thresholds;

-- Tester une requête complexe
SELECT s.number, s.product, s.status, pt.enterobacteria_threshold
FROM samples s
LEFT JOIN product_thresholds pt ON s.brand = pt.product_brand AND s.site = pt.site
LIMIT 5;
```

## Sécurité

### Configuration recommandée pour la production

1. **Changer les mots de passe par défaut**
2. **Configurer pg_hba.conf** pour limiter les connexions
3. **Activer SSL** si nécessaire
4. **Configurer les sauvegardes automatiques**

```bash
# Exemple de sauvegarde
pg_dump -U lotfi_user -d lotfi_quality_control > backup_$(date +%Y%m%d).sql
```

## Dépannage

### Problèmes courants

1. **Erreur de connexion**
   - Vérifier que PostgreSQL est démarré
   - Vérifier les paramètres de connexion dans `.env.local`

2. **Erreur de permissions**
   - Vérifier les privilèges de l'utilisateur
   - Réexécuter les commandes GRANT

3. **Tables manquantes**
   - Réexécuter le script `postgresql_schema.sql`

### Logs PostgreSQL

```bash
# Localisation des logs (Windows)
C:\Program Files\PostgreSQL\14\data\log\

# Voir les connexions actives
SELECT * FROM pg_stat_activity WHERE datname = 'lotfi_quality_control';
```

## Migration depuis Supabase

Si vous avez des données existantes dans Supabase :

1. **Exporter les données** depuis Supabase
2. **Adapter le format** si nécessaire
3. **Importer dans PostgreSQL** avec `COPY` ou `INSERT`

```sql
-- Exemple d'import depuis un CSV
COPY samples FROM '/path/to/samples.csv' WITH CSV HEADER;
```

## Prochaines étapes

1. ✅ Configuration PostgreSQL terminée
2. 🔄 Création de l'API REST locale
3. 🔄 Modification du code client
4. 🔄 Tests et validation