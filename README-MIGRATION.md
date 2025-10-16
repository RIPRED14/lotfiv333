# Guide de Migration Supabase vers PostgreSQL

## 🎯 Objectif

Ce guide vous permet de migrer facilement votre application de contrôle qualité microbiologique de **Supabase** vers **PostgreSQL local** à tout moment, avec tous les outils et scripts nécessaires.

## 📋 Contenu du Repository

### 📁 Fichiers de Schéma
- `postgresql-complete-schema-*.json` - Schéma complet au format JSON
- `postgresql-schema-*.sql` - Script SQL de création des tables
- `database-documentation.md` - Documentation complète de la base

### 🔧 Scripts de Migration
- `migrate-supabase-to-postgresql-complete.cjs` - Migration automatisée complète
- `extract-complete-postgresql-schema.cjs` - Extraction du schéma PostgreSQL
- `verify-migration-integrity.cjs` - Vérification de l'intégrité après migration

### 📚 Documentation
- `README-MIGRATION.md` - Ce guide de migration
- `database-documentation.md` - Documentation technique détaillée
- `postgresql_setup.md` - Guide d'installation PostgreSQL

## 🚀 Migration Rapide (3 étapes)

### Étape 1 : Prérequis
```bash
# 1. PostgreSQL installé et démarré
# 2. Node.js installé
# 3. Dépendances installées
npm install
```

### Étape 2 : Configuration
```bash
# Copier et configurer les variables d'environnement
cp server/.env.example server/.env

# Éditer server/.env avec vos paramètres :
# - DB_PASSWORD=votre_mot_de_passe_postgres
# - SUPABASE_URL=votre_url_supabase
# - SUPABASE_ANON_KEY=votre_clé_supabase
```

### Étape 3 : Migration
```bash
# Lancer la migration complète
node migrate-supabase-to-postgresql-complete.cjs
```

## 📊 Structure de la Base de Données

### Tables Principales (13 tables)
1. **samples** (25 enregistrements) - Échantillons analysés
2. **produits** (0 enregistrements) - Catalogue produits
3. **bacteries_types** (9 enregistrements) - Types de bactéries
4. **product_thresholds** (62 enregistrements) - Seuils par produit
5. **sites** (3 enregistrements) - Sites de production
6. **air_static_locations** (33 enregistrements) - Emplacements air statique
7. **notifications** (142 enregistrements) - Système notifications
8. **audit_logs** (0 enregistrements) - Journal d'audit
9. **change_history** (0 enregistrements) - Historique modifications
10. **batch_numbers** (0 enregistrements) - Numéros de lots
11. **sample_forms** (0 enregistrements) - Formulaires
12. **form_samples** (0 enregistrements) - Échantillons formulaires
13. **form_bacteria_selections** (2 enregistrements) - Sélections bactéries

**Total : 276 enregistrements**

## 🔧 Scripts Disponibles

### 1. Migration Complète
```bash
node migrate-supabase-to-postgresql-complete.cjs
```
**Fonctionnalités :**
- ✅ Création automatique des tables
- ✅ Migration de toutes les données
- ✅ Rapport détaillé de migration
- ✅ Gestion des erreurs
- ✅ Sauvegarde des logs

### 2. Extraction du Schéma
```bash
node extract-complete-postgresql-schema.cjs
```
**Génère :**
- `postgresql-complete-schema-*.json` - Schéma JSON
- `postgresql-schema-*.sql` - Script SQL
- Statistiques détaillées

### 3. Vérification d'Intégrité
```bash
node verify-migration-integrity.cjs
```
**Vérifie :**
- Nombre d'enregistrements
- Intégrité des données
- Cohérence entre Supabase et PostgreSQL

## ⚙️ Configuration Détaillée

### Variables d'Environnement (.env)
```env
# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=password
DATABASE_URL=postgresql://postgres:password@localhost:5432/postgres

# Supabase (pour migration)
SUPABASE_URL=https://votre-projet.supabase.co
SUPABASE_ANON_KEY=votre_clé_anon
SUPABASE_SERVICE_KEY=votre_clé_service

# Serveur
PORT=3001
NODE_ENV=development
JWT_SECRET=votre_jwt_secret
```

### Configuration PostgreSQL
```sql
-- Créer une base dédiée (optionnel)
CREATE DATABASE lotfi_quality_control;
CREATE USER lotfi_user WITH PASSWORD 'lotfi_password_2024';
GRANT ALL PRIVILEGES ON DATABASE lotfi_quality_control TO lotfi_user;
```

## 📈 Processus de Migration

### Phase 1 : Préparation
1. ✅ Vérification des prérequis
2. ✅ Connexion à PostgreSQL
3. ✅ Connexion à Supabase
4. ✅ Création des tables

### Phase 2 : Migration des Données
1. ✅ Extraction depuis Supabase
2. ✅ Transformation des données
3. ✅ Insertion dans PostgreSQL
4. ✅ Vérification des contraintes

### Phase 3 : Validation
1. ✅ Comptage des enregistrements
2. ✅ Vérification de l'intégrité
3. ✅ Tests de cohérence
4. ✅ Génération du rapport

## 🔍 Vérification Post-Migration

### Tests Automatiques
```bash
# Vérifier l'intégrité complète
node verify-migration-integrity.cjs

# Vérifier les tables PostgreSQL
node check-postgres-tables.cjs

# Lister les données PostgreSQL
node check-postgresql-data.cjs
```

### Tests Manuels
```sql
-- Vérifier le nombre total d'enregistrements
SELECT 
  schemaname,
  tablename,
  n_tup_ins as "Rows"
FROM pg_stat_user_tables 
ORDER BY n_tup_ins DESC;

-- Vérifier les tables principales
SELECT COUNT(*) FROM samples;
SELECT COUNT(*) FROM notifications;
SELECT COUNT(*) FROM product_thresholds;
```

## 🚨 Résolution des Problèmes

### Erreur de Connexion PostgreSQL
```bash
# Vérifier que PostgreSQL est démarré
sudo systemctl status postgresql  # Linux
brew services list | grep postgres  # macOS
# Services Windows : postgresql-x64-14

# Vérifier les paramètres de connexion
psql -U postgres -h localhost -p 5432
```

### Erreur de Connexion Supabase
```bash
# Vérifier les clés dans .env
echo $SUPABASE_URL
echo $SUPABASE_ANON_KEY

# Tester la connexion
curl -H "apikey: $SUPABASE_ANON_KEY" "$SUPABASE_URL/rest/v1/"
```

### Tables Manquantes
```bash
# Recréer les tables
node fix-missing-tables.cjs

# Ou relancer la migration complète
node migrate-supabase-to-postgresql-complete.cjs
```

### Données Incohérentes
```bash
# Vérifier l'intégrité
node verify-migration-integrity-complete.cjs

# Nettoyer et remigrer
node reset-and-migrate-supabase.cjs
```

## 📊 Rapports de Migration

### Rapport JSON
```json
{
  "timestamp": "2025-10-16T07:20:23.301Z",
  "tables": {
    "samples": {
      "success": true,
      "migrated": 25,
      "total": 25
    }
  },
  "summary": {
    "total_tables": 13,
    "successful_tables": 13,
    "failed_tables": 0,
    "total_records_migrated": 276
  }
}
```

### Logs Détaillés
- ✅ Connexions établies
- ✅ Tables créées/vérifiées
- ✅ Données migrées par table
- ✅ Erreurs et avertissements
- ✅ Statistiques finales

## 🔄 Migration Récurrente

### Automatisation
```bash
# Script de migration quotidienne
#!/bin/bash
cd /path/to/project
node migrate-supabase-to-postgresql-complete.cjs
node verify-migration-integrity.cjs
```

### Sauvegarde Avant Migration
```bash
# Sauvegarder PostgreSQL
pg_dump -U postgres -h localhost postgres > backup_$(date +%Y%m%d_%H%M%S).sql

# Sauvegarder le schéma
node extract-complete-postgresql-schema.cjs
```

## 📚 Ressources Supplémentaires

### Documentation Technique
- `database-documentation.md` - Structure complète
- `postgresql_setup.md` - Installation PostgreSQL
- Code source commenté dans chaque script

### Outils de Développement
- **pgAdmin** - Interface graphique PostgreSQL
- **DBeaver** - Client universel de base de données
- **Supabase Dashboard** - Interface Supabase

### Commandes Utiles
```bash
# PostgreSQL
psql -U postgres -c "SELECT version();"
pg_isready -h localhost -p 5432

# Node.js
node --version
npm list pg @supabase/supabase-js

# Logs PostgreSQL
tail -f /var/log/postgresql/postgresql-*.log
```

## 🎯 Prochaines Étapes

1. **Tester la migration** sur un environnement de développement
2. **Valider les données** avec les utilisateurs métier
3. **Planifier la migration** en production
4. **Former les équipes** sur PostgreSQL
5. **Mettre en place la surveillance** et les sauvegardes

---

## 📞 Support

Pour toute question ou problème :
1. Consulter les logs de migration
2. Vérifier la documentation technique
3. Tester sur un environnement isolé
4. Contacter l'équipe de développement

---

*Guide créé le 16 octobre 2025*  
*Version : 1.0*  
*Système : Contrôle Qualité Microbiologique*