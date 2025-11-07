# NEOORI Backend

Backend NestJS pour la plateforme NEOORI - Accompagnement intelligent vers l'emploi et la montée en compétences.

## 🚀 Architecture

- **Framework**: NestJS
- **Base de données**: PostgreSQL
- **Cache**: Redis
- **Recherche**: OpenSearch
- **Authentification**: JWT
- **Documentation API**: Swagger

## 📋 Prérequis

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- OpenSearch (optionnel pour le MVP)

## 🛠️ Installation

1. **Cloner le projet et installer les dépendances**

```bash
npm install
```

2. **Configurer les variables d'environnement**

Copier `.env.example` vers `.env` et remplir les valeurs :

```bash
cp .env.example .env
```

3. **Démarrer les services**

```bash
# PostgreSQL et Redis doivent être démarrés
# PostgreSQL sur localhost:5432
# Redis sur localhost:6379
```

4. **Exécuter les migrations**

```bash
npm run migration:run
```

5. **Démarrer l'application**

```bash
# Développement
npm run start:dev

# Production
npm run build
npm run start:prod
```

## 📚 Documentation API

Une fois l'application démarrée, la documentation Swagger est disponible sur :

```
http://localhost:3000/api/docs
```

## 🏗️ Structure du projet

```
src/
├── common/           # Utilitaires communs
│   ├── entities/     # Entités de base
│   ├── health/        # Health checks
│   ├── logger/        # Logging
│   └── services/      # Services communs (Redis, etc.)
├── config/            # Configurations (DB, Redis, OpenSearch)
├── modules/           # Modules métier
│   ├── auth/          # Authentification (Sprint 1)
│   ├── users/         # Gestion des utilisateurs
│   ├── profiles/      # Profils (Sprint 2)
│   ├── feed/          # Feed personnalisé (Sprint 3)
│   ├── contents/      # Contenus (Sprint 4)
│   ├── job-offers/    # Offres d'emploi (Sprint 5)
│   ├── interactions/  # Interactions (Sprint 6)
│   ├── rewards/       # Récompenses (Sprint 6)
│   ├── rooms/         # Rooms (Sprint 7)
│   ├── notifications/ # Notifications
│   └── settings/      # Paramètres & RGPD
└── main.ts            # Point d'entrée
```

## 🧪 Tests

```bash
# Tests unitaires
npm run test

# Tests e2e
npm run test:e2e

# Coverage
npm run test:cov
```

## 🔒 Sécurité

- Rate limiting configuré
- JWT pour l'authentification
- Validation des données avec class-validator
- CORS configuré
- Helmet pour la sécurité HTTP

## 📦 Déploiement

Le pipeline CI/CD est configuré avec GitHub Actions (`.github/workflows/ci.yml`).

### Variables d'environnement de production

- `NODE_ENV=production`
- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`
- `JWT_SECRET`, `JWT_REFRESH_SECRET`
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`
- `CORS_ORIGIN`

## 🎯 Modules implémentés

### ✅ Sprint 0: Pré-requis & Environnement
- [x] CI/CD (GitHub Actions)
- [x] Logging structuré (Winston)
- [x] Health checks
- [x] Rate limiting
- [x] CORS & sécurité

### ✅ Sprint 1: Authentification & Gestion des Comptes
- [x] Inscription
- [x] Connexion
- [x] JWT tokens (access + refresh)
- [x] Rôles (user, partner_admin, admin)
- [x] Historique de connexion

### ✅ Sprint 2: Profils & Préférences
- [x] CRUD profil
- [x] Calcul de complétude
- [x] Intérêts et préférences

### ✅ Sprint 3: Feed personnalisé
- [x] Scoring algorithmique
- [x] Cache Redis
- [x] Pagination
- [x] Mix contenus/offres/rooms

### ✅ Sprint 4: Contenus
- [x] Articles, formations, vidéos
- [x] Filtres (type, tags, niveau)
- [x] Recherche

### ✅ Sprint 5: Offres d'emploi
- [x] Intégration API France Travail
- [x] Cache
- [x] Recherche et filtres
- [x] Sauvegarde

### ✅ Sprint 6: Interactions & Récompenses
- [x] Enregistrement des interactions
- [x] Système de points
- [x] Badges
- [x] Niveaux

### ✅ Sprint 7: Rooms
- [x] Création/gestion de rooms
- [x] Adhésion
- [x] Rôles (member, moderator, admin)

### ✅ Modules additionnels
- [x] Notifications
- [x] Settings & RGPD

## 📝 Scripts disponibles

- `npm run start:dev` - Démarrage en mode développement
- `npm run build` - Build de production
- `npm run start:prod` - Démarrage en production
- `npm run lint` - Linting
- `npm run format` - Formatage du code
- `npm run test` - Tests unitaires
- `npm run migration:generate` - Générer une migration
- `npm run migration:run` - Exécuter les migrations
- `npm run migration:revert` - Revenir en arrière

## 🔄 Prochaines étapes

- [ ] Intégration OpenSearch pour recherche avancée
- [ ] Orchestrateur IA (FastAPI)
- [ ] Intégration PostHog pour analytics
- [ ] Webhooks pour événements
- [ ] Tests e2e complets

## 📄 Licence

UNLICENSED

