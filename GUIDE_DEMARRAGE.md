# 🚀 Guide de Démarrage Rapide - NEOORI Backend

## 📋 Checklist de Démarrage

### Étape 1 : Vérifier les Prérequis

Avant de commencer, assurez-vous d'avoir :

- [ ] **Node.js 20+** installé
  ```bash
  node --version  # Doit afficher v20.x.x ou supérieur
  ```

- [ ] **npm** installé
  ```bash
  npm --version  # Doit afficher 9.x.x ou supérieur
  ```

- [ ] **PostgreSQL 15+** installé et démarré
  ```bash
  psql --version  # Vérifier la version
  ```

- [ ] **Redis 7+** installé et démarré
  ```bash
  redis-cli ping  # Doit répondre "PONG"
  ```

---

### Étape 2 : Installation du Projet

```bash
# 1. Aller dans le dossier du projet
cd NEOORI_backend

# 2. Installer toutes les dépendances
npm install

# Cela va installer ~100 packages (NestJS, TypeORM, etc.)
# Prend environ 2-3 minutes
```

---

### Étape 3 : Configuration de l'Environnement

```bash
# 1. Créer le fichier .env
cp .env.example .env

# 2. Éditer le fichier .env avec vos informations
nano .env  # ou utiliser votre éditeur préféré
```

**Configuration minimale requise :**

```bash
# Application
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1

# Base de données PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres        # Votre username PostgreSQL
DB_PASSWORD=postgres        # Votre password PostgreSQL
DB_DATABASE=neoori          # Nom de la base de données

# JWT (Changez ces valeurs en production !)
JWT_SECRET=changez-moi-en-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=changez-moi-aussi
JWT_REFRESH_EXPIRES_IN=30d

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=              # Laisser vide si pas de password

# CORS (URL de votre frontend)
CORS_ORIGIN=http://localhost:3001
```

---

### Étape 4 : Créer la Base de Données

```bash
# 1. Se connecter à PostgreSQL
psql -U postgres

# 2. Créer la base de données
CREATE DATABASE neoori;

# 3. Quitter
\q
```

**Alternative avec ligne de commande :**
```bash
createdb -U postgres neoori
```

---

### Étape 5 : Lancer les Migrations

```bash
# Créer les tables dans la base de données
npm run migration:run
```

**Ce que ça fait :**
- Crée toutes les tables (users, profiles, contents, etc.)
- Configure les relations entre tables
- Ajoute les index pour performance

---

### Étape 6 : Démarrer le Serveur

```bash
# Mode développement (avec hot-reload)
npm run start:dev
```

**Vous devriez voir :**
```
🚀 Application is running on: http://localhost:3000/api/v1
📚 Swagger documentation: http://localhost:3000/api/docs
```

---

### Étape 7 : Tester l'API

#### Option 1 : Swagger (Recommandé)

1. Ouvrir votre navigateur
2. Aller sur : `http://localhost:3000/api/docs`
3. Vous verrez tous les endpoints disponibles
4. Cliquer sur "Try it out" pour tester

#### Option 2 : curl (Ligne de commande)

```bash
# Test du health check
curl http://localhost:3000/api/v1/health

# Test de création de compte
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234!"
  }'
```

---

## 🧪 Créer un Premier Utilisateur

### Via Swagger :

1. Aller sur `http://localhost:3000/api/docs`
2. Trouver `POST /api/v1/auth/register`
3. Cliquer sur "Try it out"
4. Remplir :
   ```json
   {
     "email": "admin@neoori.com",
     "password": "Admin1234!",
     "firstName": "Admin",
     "lastName": "NEOORI"
   }
   ```
5. Cliquer sur "Execute"
6. Copier le `accessToken` retourné

### Tester avec le token :

1. Trouver `GET /api/v1/auth/me`
2. Cliquer sur "Authorize" (en haut)
3. Entrer : `Bearer <votre-token>`
4. Cliquer sur "Authorize"
5. Tester l'endpoint

---

## 📊 Structure des Données (Exemple)

### Table Users
```sql
id: uuid
email: "user@example.com"
password: "$2b$10$hashed..." (jamais en clair)
role: "user" | "partner_admin" | "admin"
status: "active" | "pending" | "suspended"
```

### Table Profiles
```sql
userId: uuid (référence à Users)
firstName: "Jean"
lastName: "Dupont"
interests: {
  "jobs": ["développeur", "designer"],
  "themes": ["tech", "design"]
}
completenessPercentage: 75
```

---

## 🔧 Commandes Utiles

### Développement
```bash
npm run start:dev      # Démarre avec hot-reload
npm run start:debug    # Démarre en mode debug
```

### Build
```bash
npm run build          # Compile TypeScript → JavaScript
npm run start:prod     # Démarre la version compilée
```

### Tests
```bash
npm run test           # Tests unitaires
npm run test:watch     # Tests en mode watch
npm run test:cov       # Tests avec coverage
```

### Code Quality
```bash
npm run lint           # Vérifie le code
npm run format         # Formate le code automatiquement
```

### Base de données
```bash
npm run migration:generate  # Génère une nouvelle migration
npm run migration:run      # Applique les migrations
npm run migration:revert   # Annule la dernière migration
```

---

## 🐛 Dépannage

### Erreur : "Cannot connect to database"

**Solution :**
1. Vérifier que PostgreSQL est démarré :
   ```bash
   # Linux/Mac
   sudo service postgresql status
   
   # Ou vérifier les processus
   ps aux | grep postgres
   ```

2. Vérifier les credentials dans `.env`
3. Tester la connexion :
   ```bash
   psql -U postgres -d neoori
   ```

---

### Erreur : "Cannot connect to Redis"

**Solution :**
1. Vérifier que Redis est démarré :
   ```bash
   redis-cli ping  # Doit répondre "PONG"
   ```

2. Démarrer Redis :
   ```bash
   # Linux
   sudo service redis-server start
   
   # Mac (Homebrew)
   brew services start redis
   ```

---

### Erreur : "Port 3000 already in use"

**Solution :**
1. Changer le port dans `.env` :
   ```bash
   PORT=3001
   ```

2. Ou arrêter le processus qui utilise le port :
   ```bash
   # Trouver le processus
   lsof -i :3000
   
   # Arrêter le processus
   kill -9 <PID>
   ```

---

### Erreur : "Module not found"

**Solution :**
```bash
# Réinstaller les dépendances
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Prochaines Étapes

1. **Tester tous les endpoints** via Swagger
2. **Créer quelques utilisateurs de test**
3. **Créer du contenu** (articles, formations)
4. **Tester le feed personnalisé**
5. **Intégrer avec votre frontend**

---

## 🆘 Besoin d'Aide ?

- 📖 Lire `ARCHITECTURE.md` pour comprendre l'architecture
- 📖 Lire `README.md` pour la documentation complète
- 🔍 Vérifier les logs dans `logs/` en cas d'erreur
- 📝 Vérifier la documentation Swagger sur `/api/docs`

---

## ✅ Checklist de Vérification

Avant de considérer que tout fonctionne :

- [ ] Le serveur démarre sans erreur
- [ ] Swagger est accessible sur `/api/docs`
- [ ] Le health check retourne "ok"
- [ ] Je peux créer un compte via `/auth/register`
- [ ] Je peux me connecter via `/auth/login`
- [ ] Je peux récupérer mon profil via `/auth/me`
- [ ] PostgreSQL est connecté
- [ ] Redis est connecté

**Si toutes ces cases sont cochées → 🎉 Votre backend est prêt !**

