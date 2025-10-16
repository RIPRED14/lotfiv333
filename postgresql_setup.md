# Guide d'Installation PostgreSQL

## 🎯 Installation PostgreSQL pour le Projet

Ce guide vous aide à installer et configurer PostgreSQL pour le système de contrôle qualité microbiologique.

## 🖥️ Installation par Système d'Exploitation

### Windows

#### Option 1 : Installateur Officiel (Recommandé)
```bash
# 1. Télécharger depuis https://www.postgresql.org/download/windows/
# 2. Exécuter l'installateur PostgreSQL 14+ 
# 3. Suivre l'assistant d'installation
# 4. Noter le mot de passe du superutilisateur 'postgres'
```

#### Option 2 : Chocolatey
```powershell
# Installer Chocolatey si pas déjà fait
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Installer PostgreSQL
choco install postgresql --params '/Password:password'
```

#### Option 3 : Scoop
```powershell
# Installer Scoop si pas déjà fait
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
irm get.scoop.sh | iex

# Installer PostgreSQL
scoop bucket add main
scoop install postgresql
```

### macOS

#### Option 1 : Homebrew (Recommandé)
```bash
# Installer Homebrew si pas déjà fait
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Installer PostgreSQL
brew install postgresql@14
brew services start postgresql@14

# Créer l'utilisateur postgres
createuser -s postgres
```

#### Option 2 : Postgres.app
```bash
# 1. Télécharger depuis https://postgresapp.com/
# 2. Glisser dans Applications
# 3. Lancer l'application
# 4. Cliquer sur "Initialize" pour créer un serveur
```

### Linux (Ubuntu/Debian)

```bash
# Mettre à jour les paquets
sudo apt update

# Installer PostgreSQL
sudo apt install postgresql postgresql-contrib

# Démarrer le service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Configurer l'utilisateur postgres
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'password';"
```

### Linux (CentOS/RHEL/Fedora)

```bash
# Installer PostgreSQL
sudo dnf install postgresql postgresql-server postgresql-contrib

# Initialiser la base
sudo postgresql-setup --initdb

# Démarrer le service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Configurer l'utilisateur postgres
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'password';"
```

## ⚙️ Configuration Post-Installation

### 1. Vérifier l'Installation
```bash
# Vérifier la version
psql --version

# Tester la connexion
psql -U postgres -h localhost -p 5432
```

### 2. Configuration de Base
```sql
-- Se connecter en tant que postgres
psql -U postgres

-- Créer une base de données pour le projet
CREATE DATABASE lotfi_quality_control;

-- Créer un utilisateur dédié
CREATE USER lotfi_user WITH PASSWORD 'lotfi_password_2024';

-- Accorder les privilèges
GRANT ALL PRIVILEGES ON DATABASE lotfi_quality_control TO lotfi_user;

-- Quitter
\q
```

### 3. Configuration des Connexions (pg_hba.conf)

#### Localiser le fichier
```bash
# Trouver le fichier de configuration
psql -U postgres -c "SHOW hba_file;"
```

#### Modifier pour autoriser les connexions locales
```bash
# Éditer le fichier (remplacer le chemin par le vôtre)
sudo nano /etc/postgresql/14/main/pg_hba.conf

# Ajouter ou modifier ces lignes :
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             postgres                                md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
```

### 4. Configuration du Serveur (postgresql.conf)

```bash
# Éditer le fichier de configuration
sudo nano /etc/postgresql/14/main/postgresql.conf

# Modifier ces paramètres :
listen_addresses = 'localhost'
port = 5432
max_connections = 100
shared_buffers = 128MB
```

### 5. Redémarrer PostgreSQL
```bash
# Linux
sudo systemctl restart postgresql

# macOS (Homebrew)
brew services restart postgresql@14

# Windows (Services ou ligne de commande)
net stop postgresql-x64-14
net start postgresql-x64-14
```

## 🔧 Configuration pour le Projet

### 1. Variables d'Environnement (.env)
```env
# PostgreSQL Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=password
DATABASE_URL=postgresql://postgres:password@localhost:5432/postgres

# Pour une base dédiée (optionnel)
# DB_NAME=lotfi_quality_control
# DB_USER=lotfi_user
# DB_PASSWORD=lotfi_password_2024
# DATABASE_URL=postgresql://lotfi_user:lotfi_password_2024@localhost:5432/lotfi_quality_control
```

### 2. Test de Connexion Node.js
```javascript
// test-connection.js
const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: 'password'
});

async function testConnection() {
  try {
    await client.connect();
    console.log('✅ Connexion PostgreSQL réussie !');
    
    const result = await client.query('SELECT version()');
    console.log('📊 Version PostgreSQL:', result.rows[0].version);
    
    await client.end();
  } catch (error) {
    console.error('❌ Erreur de connexion:', error.message);
  }
}

testConnection();
```

## 🛠️ Outils de Gestion Recommandés

### 1. pgAdmin (Interface Graphique)
```bash
# Installation
# Windows : Télécharger depuis https://www.pgadmin.org/
# macOS : brew install --cask pgadmin4
# Linux : sudo apt install pgadmin4

# Configuration
# URL : http://localhost/pgadmin4
# Serveur : localhost:5432
# Utilisateur : postgres
# Mot de passe : password
```

### 2. DBeaver (Client Universel)
```bash
# Installation
# Télécharger depuis https://dbeaver.io/
# Ou via gestionnaire de paquets :
# Windows : choco install dbeaver
# macOS : brew install --cask dbeaver-community
# Linux : sudo snap install dbeaver-ce
```

### 3. Ligne de Commande psql
```bash
# Connexion
psql -U postgres -h localhost -p 5432

# Commandes utiles
\l          # Lister les bases de données
\c dbname   # Se connecter à une base
\dt         # Lister les tables
\d table    # Décrire une table
\q          # Quitter
```

## 🔍 Vérification et Tests

### 1. Vérifier le Service
```bash
# Linux
sudo systemctl status postgresql

# macOS
brew services list | grep postgres

# Windows
sc query postgresql-x64-14
```

### 2. Tester les Performances
```sql
-- Test de performance basique
SELECT version();
SELECT current_timestamp;
SELECT COUNT(*) FROM information_schema.tables;
```

### 3. Vérifier les Connexions
```sql
-- Voir les connexions actives
SELECT pid, usename, application_name, client_addr, state 
FROM pg_stat_activity 
WHERE state = 'active';
```

## 🚨 Résolution des Problèmes Courants

### Erreur : "role 'postgres' does not exist"
```bash
# Créer l'utilisateur postgres
createuser -s postgres

# Ou via SQL
sudo -u postgres psql -c "CREATE ROLE postgres WITH LOGIN SUPERUSER;"
```

### Erreur : "password authentication failed"
```bash
# Réinitialiser le mot de passe
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'password';"

# Vérifier pg_hba.conf pour la méthode d'authentification
```

### Erreur : "could not connect to server"
```bash
# Vérifier que PostgreSQL est démarré
sudo systemctl status postgresql

# Vérifier le port
sudo netstat -tlnp | grep 5432

# Vérifier les logs
sudo tail -f /var/log/postgresql/postgresql-*.log
```

### Erreur : "database does not exist"
```sql
-- Se connecter à postgres (base par défaut)
psql -U postgres -d postgres

-- Créer la base manquante
CREATE DATABASE lotfi_quality_control;
```

## 📊 Optimisation pour le Projet

### 1. Configuration Mémoire
```sql
-- Ajuster selon votre RAM disponible
-- Pour 8GB RAM :
shared_buffers = 2GB
effective_cache_size = 6GB
work_mem = 64MB
maintenance_work_mem = 512MB
```

### 2. Configuration Connexions
```sql
-- Pour une application web
max_connections = 100
```

### 3. Configuration Logs
```sql
-- Activer les logs pour le debug
log_statement = 'all'
log_duration = on
log_min_duration_statement = 1000  -- Log queries > 1s
```

## 🔄 Sauvegarde et Restauration

### Sauvegarde
```bash
# Sauvegarde complète
pg_dump -U postgres -h localhost postgres > backup_$(date +%Y%m%d_%H%M%S).sql

# Sauvegarde avec compression
pg_dump -U postgres -h localhost -Fc postgres > backup_$(date +%Y%m%d_%H%M%S).dump
```

### Restauration
```bash
# Depuis un fichier SQL
psql -U postgres -h localhost postgres < backup_20241016_072023.sql

# Depuis un dump compressé
pg_restore -U postgres -h localhost -d postgres backup_20241016_072023.dump
```

## 📚 Ressources Supplémentaires

### Documentation Officielle
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Installation Guide](https://www.postgresql.org/docs/current/installation.html)
- [Configuration Guide](https://www.postgresql.org/docs/current/runtime-config.html)

### Outils et Extensions Utiles
- **pg_stat_statements** - Statistiques des requêtes
- **pgcrypto** - Fonctions de cryptographie
- **uuid-ossp** - Génération d'UUID
- **pg_trgm** - Recherche de similarité

### Commandes de Maintenance
```sql
-- Analyser les statistiques
ANALYZE;

-- Nettoyer l'espace
VACUUM;

-- Réindexer
REINDEX DATABASE postgres;
```

---

*Guide créé le 16 octobre 2025*  
*Version : 1.0*  
*Compatible : PostgreSQL 12+*