# Documentation de la Base de Données - Système de Contrôle Qualité Microbiologique

## Vue d'ensemble

Cette documentation décrit la structure complète de la base de données PostgreSQL pour le système de contrôle qualité microbiologique. La base contient **13 tables principales** avec un total de **276 enregistrements** (au moment de l'extraction).

## Architecture de la Base de Données

### Extensions PostgreSQL Utilisées
- **uuid-ossp** : Génération d'UUID
- **pgcrypto** : Fonctions cryptographiques

### Séquences Automatiques
- `air_static_locations_id_seq`
- `audit_logs_id_seq`
- `bacteries_types_id_seq`
- `notifications_id_seq`
- `product_thresholds_id_seq`
- `samples_id_seq`

## Tables Principales

### 1. **samples** (25 enregistrements)
**Description** : Table centrale contenant tous les échantillons analysés
**Colonnes** : 48 colonnes

#### Colonnes principales :
- `id` (SERIAL PRIMARY KEY)
- `sample_id` (VARCHAR(255) UNIQUE) - Identifiant unique de l'échantillon
- `product_name` (VARCHAR(255)) - Nom du produit analysé
- `batch_number` (VARCHAR(255)) - Numéro de lot
- `site` (VARCHAR(255)) - Site de prélèvement
- `location` (VARCHAR(255)) - Localisation précise
- `sampling_date` (DATE) - Date de prélèvement
- `analysis_date` (DATE) - Date d'analyse

#### Paramètres physico-chimiques :
- `ph_value` (DECIMAL(4,2)) - Valeur du pH
- `temperature` (DECIMAL(5,2)) - Température
- `humidity` (DECIMAL(5,2)) - Humidité
- `water_activity` (DECIMAL(4,3)) - Activité de l'eau

#### Analyses microbiologiques (présence) :
- `salmonella_presence` (BOOLEAN)
- `listeria_presence` (BOOLEAN)
- `ecoli_presence` (BOOLEAN)
- `staphylococcus_presence` (BOOLEAN)
- `bacillus_presence` (BOOLEAN)
- `clostridium_presence` (BOOLEAN)
- `campylobacter_presence` (BOOLEAN)
- `yersinia_presence` (BOOLEAN)
- `shigella_presence` (BOOLEAN)

#### Analyses microbiologiques (comptage) :
- `salmonella_count` (INTEGER)
- `listeria_count` (INTEGER)
- `ecoli_count` (INTEGER)
- `staphylococcus_count` (INTEGER)
- `bacillus_count` (INTEGER)
- `clostridium_count` (INTEGER)
- `campylobacter_count` (INTEGER)
- `yersinia_count` (INTEGER)
- `shigella_count` (INTEGER)
- `total_bacteria_count` (INTEGER)

#### Validation et suivi :
- `conformity_status` (VARCHAR(50)) - Statut de conformité
- `analyst_name` (VARCHAR(255)) - Nom de l'analyste
- `validation_status` (VARCHAR(50)) - Statut de validation
- `validator_name` (VARCHAR(255)) - Nom du validateur
- `is_validated` (BOOLEAN) - Échantillon validé
- `validation_level` (INTEGER) - Niveau de validation
- `validation_date` (TIMESTAMP) - Date de validation

#### Métadonnées :
- `created_at` (TIMESTAMP) - Date de création
- `updated_at` (TIMESTAMP) - Date de mise à jour
- `archived` (BOOLEAN) - Échantillon archivé

### 2. **produits** (0 enregistrements)
**Description** : Catalogue des produits analysés
**Colonnes** : 13 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `nom` (VARCHAR(255) NOT NULL) - Nom du produit
- `gamme` (VARCHAR(255)) - Gamme de produits
- `type_produit` (VARCHAR(255)) - Type de produit
- `description` (TEXT) - Description détaillée
- `ph_min` (DECIMAL(4,2)) - pH minimum acceptable
- `ph_max` (DECIMAL(4,2)) - pH maximum acceptable
- `temperature_stockage` (DECIMAL(5,2)) - Température de stockage
- `duree_conservation` (INTEGER) - Durée de conservation
- `unite_conservation` (VARCHAR(50)) - Unité de conservation
- `allergenes` (TEXT[]) - Liste des allergènes
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 3. **bacteries_types** (9 enregistrements)
**Description** : Types de bactéries recherchées
**Colonnes** : 7 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `nom` (VARCHAR(255) NOT NULL UNIQUE) - Nom de la bactérie
- `nom_scientifique` (VARCHAR(255)) - Nom scientifique
- `description` (TEXT) - Description
- `seuil_alerte` (INTEGER) - Seuil d'alerte
- `seuil_critique` (INTEGER) - Seuil critique
- `unite` (VARCHAR(50)) - Unité de mesure (défaut: UFC/g)
- `created_at` (TIMESTAMP)

### 4. **product_thresholds** (62 enregistrements)
**Description** : Seuils spécifiques par produit et bactérie
**Colonnes** : 10 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `product_name` (VARCHAR(255) NOT NULL) - Nom du produit
- `bacteria_type` (VARCHAR(255) NOT NULL) - Type de bactérie
- `alert_threshold` (INTEGER) - Seuil d'alerte
- `critical_threshold` (INTEGER) - Seuil critique
- `unit` (VARCHAR(50)) - Unité (défaut: UFC/g)
- `ph_min` (DECIMAL(4,2)) - pH minimum
- `ph_max` (DECIMAL(4,2)) - pH maximum
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 5. **sites** (3 enregistrements)
**Description** : Sites de production/prélèvement
**Colonnes** : 4 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `nom` (VARCHAR(255) NOT NULL UNIQUE) - Nom du site
- `adresse` (TEXT) - Adresse du site
- `created_at` (TIMESTAMP)

### 6. **air_static_locations** (33 enregistrements)
**Description** : Emplacements de prélèvement d'air statique
**Colonnes** : 10 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `site` (VARCHAR(255) NOT NULL) - Site
- `zone` (VARCHAR(255) NOT NULL) - Zone
- `location_name` (VARCHAR(255) NOT NULL) - Nom de l'emplacement
- `location_type` (VARCHAR(100)) - Type d'emplacement
- `description` (TEXT) - Description
- `risk_level` (VARCHAR(50)) - Niveau de risque
- `sampling_frequency` (VARCHAR(100)) - Fréquence d'échantillonnage
- `active` (BOOLEAN) - Emplacement actif
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 7. **notifications** (142 enregistrements)
**Description** : Système de notifications
**Colonnes** : 7 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `type` (VARCHAR(100) NOT NULL) - Type de notification
- `title` (VARCHAR(255) NOT NULL) - Titre
- `message` (TEXT NOT NULL) - Message
- `read` (BOOLEAN) - Notification lue
- `created_at` (TIMESTAMP)
- `user_id` (VARCHAR(255)) - ID utilisateur

### 8. **audit_logs** (0 enregistrements)
**Description** : Journal d'audit des modifications
**Colonnes** : 14 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `table_name` (VARCHAR(255) NOT NULL) - Nom de la table
- `record_id` (VARCHAR(255) NOT NULL) - ID de l'enregistrement
- `action` (VARCHAR(50) NOT NULL) - Action effectuée
- `old_values` (JSONB) - Anciennes valeurs
- `new_values` (JSONB) - Nouvelles valeurs
- `changed_fields` (TEXT[]) - Champs modifiés
- `user_id` (VARCHAR(255)) - ID utilisateur
- `user_name` (VARCHAR(255)) - Nom utilisateur
- `timestamp` (TIMESTAMP) - Horodatage
- `ip_address` (INET) - Adresse IP
- `user_agent` (TEXT) - Agent utilisateur
- `session_id` (VARCHAR(255)) - ID de session
- `additional_info` (JSONB) - Informations supplémentaires

### 9. **change_history** (0 enregistrements)
**Description** : Historique des modifications d'échantillons
**Colonnes** : 16 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `sample_id` (VARCHAR(255) NOT NULL) - ID échantillon
- `field_name` (VARCHAR(255) NOT NULL) - Nom du champ
- `old_value` (TEXT) - Ancienne valeur
- `new_value` (TEXT) - Nouvelle valeur
- `change_type` (VARCHAR(50) NOT NULL) - Type de modification
- `changed_by` (VARCHAR(255)) - Modifié par
- `change_reason` (TEXT) - Raison du changement
- `timestamp` (TIMESTAMP) - Horodatage
- `validation_status` (VARCHAR(50)) - Statut de validation
- `validated_by` (VARCHAR(255)) - Validé par
- `validation_date` (TIMESTAMP) - Date de validation
- `batch_id` (VARCHAR(255)) - ID du lot
- `change_category` (VARCHAR(100)) - Catégorie de changement
- `impact_level` (VARCHAR(50)) - Niveau d'impact
- `additional_notes` (TEXT) - Notes supplémentaires

### 10. **batch_numbers** (0 enregistrements)
**Description** : Numéros de lots de production
**Colonnes** : 10 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `batch_number` (VARCHAR(255) NOT NULL UNIQUE) - Numéro de lot
- `product_name` (VARCHAR(255) NOT NULL) - Nom du produit
- `production_date` (DATE) - Date de production
- `expiry_date` (DATE) - Date d'expiration
- `quantity` (INTEGER) - Quantité
- `unit` (VARCHAR(50)) - Unité
- `status` (VARCHAR(50)) - Statut (défaut: active)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 11. **sample_forms** (0 enregistrements)
**Description** : Formulaires d'échantillonnage
**Colonnes** : 6 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `form_type` (VARCHAR(100) NOT NULL) - Type de formulaire
- `form_data` (JSONB NOT NULL) - Données du formulaire
- `status` (VARCHAR(50)) - Statut (défaut: draft)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 12. **form_samples** (0 enregistrements)
**Description** : Échantillons liés aux formulaires
**Colonnes** : 5 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `form_id` (INTEGER) - Référence vers sample_forms
- `sample_data` (JSONB NOT NULL) - Données de l'échantillon
- `created_at` (TIMESTAMP)

### 13. **form_bacteria_selections** (2 enregistrements)
**Description** : Sélections de bactéries pour les formulaires
**Colonnes** : 9 colonnes

#### Structure :
- `id` (SERIAL PRIMARY KEY)
- `form_id` (INTEGER) - Référence vers sample_forms
- `bacteria_type` (VARCHAR(255) NOT NULL) - Type de bactérie
- `selected` (BOOLEAN) - Bactérie sélectionnée
- `threshold_alert` (INTEGER) - Seuil d'alerte
- `threshold_critical` (INTEGER) - Seuil critique
- `unit` (VARCHAR(50)) - Unité (défaut: UFC/g)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Relations entre Tables

### Relations Principales :
1. **samples** ↔ **produits** : Liaison par `product_name`
2. **samples** ↔ **sites** : Liaison par `site`
3. **product_thresholds** ↔ **produits** : Liaison par `product_name`
4. **product_thresholds** ↔ **bacteries_types** : Liaison par `bacteria_type`
5. **air_static_locations** ↔ **sites** : Liaison par `site`
6. **form_samples** → **sample_forms** : Clé étrangère `form_id`
7. **form_bacteria_selections** → **sample_forms** : Clé étrangère `form_id`
8. **change_history** ↔ **samples** : Liaison par `sample_id`
9. **batch_numbers** ↔ **produits** : Liaison par `product_name`

## Statistiques de la Base

### Répartition des Données :
- **notifications** : 142 enregistrements (51.4%)
- **product_thresholds** : 62 enregistrements (22.5%)
- **air_static_locations** : 33 enregistrements (12.0%)
- **samples** : 25 enregistrements (9.1%)
- **bacteries_types** : 9 enregistrements (3.3%)
- **sites** : 3 enregistrements (1.1%)
- **form_bacteria_selections** : 2 enregistrements (0.7%)

### Tables Vides :
- `produits`
- `audit_logs`
- `change_history`
- `batch_numbers`
- `sample_forms`
- `form_samples`

## Types de Données Utilisés

### Types PostgreSQL :
- **SERIAL** : Clés primaires auto-incrémentées
- **VARCHAR(n)** : Chaînes de caractères de longueur variable
- **TEXT** : Texte de longueur illimitée
- **INTEGER** : Nombres entiers
- **DECIMAL(p,s)** : Nombres décimaux avec précision
- **BOOLEAN** : Valeurs booléennes
- **DATE** : Dates
- **TIMESTAMP** : Horodatage avec timezone
- **JSONB** : Données JSON binaires (optimisées)
- **TEXT[]** : Tableaux de texte
- **INET** : Adresses IP

## Contraintes et Index

### Contraintes UNIQUE :
- `samples.sample_id`
- `produits.nom`
- `bacteries_types.nom`
- `sites.nom`
- `batch_numbers.batch_number`

### Clés Étrangères :
- `form_samples.form_id` → `sample_forms.id`
- `form_bacteria_selections.form_id` → `sample_forms.id`

## Recommandations

### Performance :
1. Ajouter des index sur les colonnes fréquemment recherchées
2. Optimiser les requêtes JSONB avec des index GIN
3. Partitionner la table `samples` si le volume augmente

### Sécurité :
1. Implémenter des triggers pour `audit_logs`
2. Chiffrer les données sensibles
3. Mettre en place des politiques RLS (Row Level Security)

### Maintenance :
1. Archiver régulièrement les anciens échantillons
2. Nettoyer les notifications lues
3. Sauvegarder quotidiennement la base

---

*Documentation générée automatiquement le 16 octobre 2025*
*Base de données : PostgreSQL*
*Total des tables : 13*
*Total des enregistrements : 276*