# 🎨 Architecture Visuelle - NEOORI Backend

## 📐 Vue d'Ensemble Simplifiée

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                        │
│           (Application Web et Mobile)                        │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           │ HTTP Requests (REST API)
                           │ GET, POST, PUT, DELETE
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    NEOORI BACKEND (NestJS)                   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              COUCHE API (Controllers)                 │  │
│  │  /auth  /profiles  /feed  /contents  /job-offers     │  │
│  │  /interactions  /rewards  /rooms  /notifications      │  │
│  └───────────────────────┬──────────────────────────────┘  │
│                          │                                   │
│                          ▼                                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │          COUCHE LOGIQUE (Services)                    │  │
│  │  • Authentification  • Scoring  • Cache              │  │
│  │  • Validation  • Business Rules                       │  │
│  └───────────────────────┬──────────────────────────────┘  │
│                          │                                   │
│                          ▼                                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         COUCHE DONNÉES (Entities/Repositories)         │  │
│  │  User, Profile, Content, JobOffer, etc.              │  │
│  └───────────────────────┬──────────────────────────────┘  │
└──────────────────────────┼──────────────────────────────────┘
                           │
         ┌─────────────────┴─────────────────┐
         │                                   │
         ▼                                   ▼
┌──────────────────┐              ┌──────────────────┐
│   PostgreSQL     │              │      Redis      │
│   (Base de       │              │     (Cache)      │
│    données)      │              │                  │
│                  │              │                  │
│  • Users         │              │  • Feed cache    │
│  • Profiles      │              │  • Search cache  │
│  • Contents      │              │  • Session data  │
│  • Job Offers    │              │                  │
│  • Interactions  │              │                  │
│  • Rewards       │              │                  │
│  • Rooms         │              │                  │
│  • Notifications │              │                  │
│  • Settings      │              │                  │
└──────────────────┘              └──────────────────┘
```

---

## 🔄 Flux d'une Requête Complète

### Exemple : Utilisateur veut voir son feed personnalisé

```
┌─────────────┐
│  UTILISATEUR │
│  (Frontend) │
└──────┬──────┘
       │
       │ 1. GET /api/v1/feed
       │    Headers: Authorization: Bearer <JWT>
       │
       ▼
┌─────────────────────────────────────┐
│      FeedController                  │
│  (Route API)                         │
└──────────────┬───────────────────────┘
               │
               │ 2. Vérifie le JWT
               │    (JwtAuthGuard)
               │
               ▼
┌─────────────────────────────────────┐
│      FeedService                     │
│  (Logique Métier)                    │
│                                      │
│  3. Vérifie Redis Cache              │
│     ┌──────────────────┐            │
│     │  Redis:           │            │
│     │  feed:123:1       │            │
│     └──────────────────┘            │
│     Cache hit ? → Retourne           │
│     Cache miss ? → Continue         │
└──────────────┬───────────────────────┘
               │
               │ 4. Récupère le profil
               │
               ▼
┌─────────────────────────────────────┐
│      PostgreSQL                     │
│  Table: profiles                    │
│  WHERE userId = '123'               │
└──────────────┬───────────────────────┘
               │
               │ 5. Récupère contenus
               │
               ▼
┌─────────────────────────────────────┐
│      PostgreSQL                     │
│  Table: contents                    │
│  WHERE isPublished = true           │
│  ORDER BY publishedAt DESC         │
└──────────────┬───────────────────────┘
               │
               │ 6. Calcule le score
               │    pour chaque contenu
               │
               ▼
┌─────────────────────────────────────┐
│      FeedService (Scoring)          │
│                                      │
│  Score = (Tags × 40%) +              │
│          (Fraîcheur × 30%) +        │
│          (Engagement × 30%)         │
│                                      │
│  Trie par score décroissant          │
└──────────────┬───────────────────────┘
               │
               │ 7. Met en cache
               │
               ▼
┌─────────────────────────────────────┐
│      Redis                          │
│  SET feed:123:1 {data}             │
│  TTL: 300 secondes                  │
└──────────────┬───────────────────────┘
               │
               │ 8. Retourne le résultat
               │
               ▼
┌─────────────────────────────────────┐
│      FeedController                 │
│  Retourne JSON                       │
│  {                                   │
│    items: [...],                     │
│    page: 1,                          │
│    total: 50                         │
│  }                                   │
└──────────────┬───────────────────────┘
               │
               │ 9. Réponse HTTP 200
               │
               ▼
┌─────────────┐
│  UTILISATEUR │
│  (Frontend) │
│  Reçoit le  │
│  feed       │
└─────────────┘
```

**Temps total :**
- Avec cache : **~50ms** ⚡
- Sans cache : **~300ms**

---

## 🏛️ Architecture des Modules

```
                    APP_MODULE (Racine)
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
┌───────────────┐  ┌───────────────┐  ┌───────────────┐
│   AuthModule  │  │  UsersModule  │  │ ProfilesModule│
│               │  │               │  │               │
│ • Register    │  │ • CRUD Users │  │ • CRUD Profile│
│ • Login       │  │ • Find User  │  │ • Completeness│
│ • JWT         │  │               │  │               │
└───────────────┘  └───────────────┘  └───────────────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
┌───────────────┐  ┌───────────────┐  ┌───────────────┐
│   FeedModule  │  │ ContentsModule│  │ JobOffersModule│
│               │  │               │  │                │
│ • Scoring     │  │ • CRUD        │  │ • Sync FT API  │
│ • Cache       │  │ • Filters     │  │ • Search       │
│ • Personalize│  │ • Search      │  │ • Cache        │
└───────────────┘  └───────────────┘  └────────────────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
┌───────────────┐  ┌───────────────┐  ┌───────────────┐
│InteractionsMod│  │ RewardsModule │  │  RoomsModule  │
│               │  │               │  │                │
│ • Track       │  │ • Points      │  │ • Create      │
│ • Log         │  │ • Badges      │  │ • Join/Leave  │
│ • Analytics   │  │ • Levels     │  │ • Roles       │
└───────────────┘  └───────────────┘  └────────────────┘
```

---

## 🔐 Flux d'Authentification

```
┌─────────────┐
│ Utilisateur │
│  (Email +   │
│  Password)  │
└──────┬──────┘
       │
       │ POST /auth/register
       │ { email, password }
       │
       ▼
┌─────────────────────────────────────┐
│      AuthController                 │
│  (Reçoit la requête)                │
└──────────────┬───────────────────────┘
               │
               │ Appelle AuthService
               │
               ▼
┌─────────────────────────────────────┐
│      AuthService                    │
│                                      │
│  1. Vérifie si email existe          │
│  2. Hash le password (bcrypt)        │
│  3. Crée l'utilisateur               │
│  4. Crée le profil                   │
│  5. Génère les tokens JWT            │
└──────────────┬───────────────────────┘
               │
               │
       ┌───────┴────────┐
       │                │
       ▼                ▼
┌─────────────┐  ┌─────────────┐
│ PostgreSQL  │  │   JWT       │
│             │  │             │
│ INSERT user │  │ accessToken │
│ INSERT      │  │ refreshToken│
│ profile     │  │             │
└─────────────┘  └─────────────┘
       │                │
       └───────┬────────┘
               │
               │ Retourne tokens
               │
               ▼
┌─────────────┐
│ Utilisateur │
│  Reçoit :   │
│  {          │
│    accessToken,│
│    refreshToken,│
│    user     │
│  }          │
└─────────────┘
```

---

## 💾 Structure de la Base de Données

```
┌──────────────┐
│    USERS     │
│              │
│ id (PK)      │────┐
│ email        │    │
│ password     │    │
│ role         │    │
│ status       │    │
└──────────────┘    │
                    │ 1:1
                    │
                    ▼
┌──────────────┐    │
│   PROFILES   │    │
│              │    │
│ id (PK)      │    │
│ userId (FK)  │◄───┘
│ firstName    │
│ lastName     │
│ interests    │
│ preferences  │
└──────────────┘
       │
       │ 1:N
       │
       ▼
┌──────────────┐
│ INTERACTIONS │
│              │
│ id (PK)      │
│ userId (FK)  │
│ type         │
│ contentId    │
│ jobOfferId   │
│ createdAt    │
└──────────────┘
       │
       │ N:1
       │
       ▼
┌──────────────┐
│   CONTENTS   │
│              │
│ id (PK)      │
│ title        │
│ description  │
│ type         │
│ tags         │
│ likesCount   │
│ viewsCount   │
└──────────────┘

┌──────────────┐
│  JOB_OFFERS  │
│              │
│ id (PK)      │
│ franceTravail│
│ Id           │
│ title        │
│ description  │
│ city         │
│ keywords     │
└──────────────┘
```

---

## 🎯 Flux de Données : Feed Personnalisé

```
┌─────────────────────────────────────────────────────────┐
│                    FEED PERSONNALISÉ                     │
└─────────────────────────────────────────────────────────┘

1. REQUEST
   GET /api/v1/feed?page=1&limit=20
   Headers: Authorization: Bearer <token>

2. AUTHENTICATION
   JwtAuthGuard vérifie le token
   Extrait userId du token

3. CACHE CHECK
   Redis: GET feed:{userId}:1
   ┌────────────────────────┐
   │ Cache Hit ?             │
   │ YES → Retourne (50ms)   │
   │ NO  → Continue          │
   └────────────────────────┘

4. DATA FETCHING
   ├─ PostgreSQL: SELECT * FROM profiles WHERE userId = ?
   ├─ PostgreSQL: SELECT * FROM contents WHERE isPublished = true
   ├─ PostgreSQL: SELECT * FROM job_offers ORDER BY publishedAt DESC
   └─ PostgreSQL: SELECT * FROM rooms WHERE isPrivate = false

5. SCORING ALGORITHM
   Pour chaque item :
   ├─ Score Tags = Correspondance avec intérêts utilisateur (40%)
   ├─ Score Fraîcheur = Jours depuis publication (30%)
   └─ Score Engagement = Likes + Vues + Saves (30%)
   
   Score Total = Tags × 0.4 + Fraîcheur × 0.3 + Engagement × 0.3

6. SORTING & PAGINATION
   ├─ Trier par score décroissant
   ├─ Prendre les 20 premiers
   └─ Paginer (page 1, 20 items)

7. CACHE STORE
   Redis: SET feed:{userId}:1 {data} TTL 300

8. RESPONSE
   {
     "items": [
       {
         "type": "content",
         "data": { ... },
         "score": 85.5
       },
       {
         "type": "job_offer",
         "data": { ... },
         "score": 72.3
       }
     ],
     "page": 1,
     "limit": 20,
     "total": 150
   }
```

---

## 🔄 Système de Récompenses Automatique

```
┌─────────────────────────────────────┐
│  Utilisateur fait une action         │
│  (like, save, view, etc.)            │
└──────────────┬───────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  InteractionsService                 │
│  Enregistre l'interaction            │
└──────────────┬───────────────────────┘
               │
               │ Déclenche
               ▼
┌─────────────────────────────────────┐
│  RewardsService                      │
│  Vérifie les conditions              │
│                                      │
│  ┌──────────────────────────────┐   │
│  │ Première interaction ?        │   │
│  │ → Badge "Curieux"            │   │
│  │ → +50 points                 │   │
│  └──────────────────────────────┘   │
│                                      │
│  ┌──────────────────────────────┐   │
│  │ Profil 100% complet ?       │   │
│  │ → Badge "Profil complet"    │   │
│  │ → +100 points                │   │
│  └──────────────────────────────┘   │
│                                      │
│  ┌──────────────────────────────┐   │
│  │ Premier job sauvegardé ?     │   │
│  │ → Badge "Premier job"        │   │
│  │ → +100 points                │   │
│  └──────────────────────────────┘   │
└──────────────┬───────────────────────┘
               │
               │ Met à jour
               ▼
┌─────────────────────────────────────┐
│  PostgreSQL                         │
│  INSERT INTO user_rewards           │
│  UPDATE user_rewards SET            │
│    totalPoints = totalPoints + X    │
│    level = FLOOR(points/1000) + 1   │
└──────────────┬───────────────────────┘
               │
               │ Notifie
               ▼
┌─────────────────────────────────────┐
│  NotificationsService               │
│  Crée une notification               │
│  "🎉 Badge débloqué : Curieux!"      │
└─────────────────────────────────────┘
```

---

## 🛡️ Sécurité en Couches

```
┌─────────────────────────────────────┐
│         REQUÊTE HTTP                 │
└──────────────┬───────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Layer 1: Helmet                     │
│  • Headers sécurisés                 │
│  • Protection XSS                    │
└──────────────┬───────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Layer 2: CORS                       │
│  • Vérifie l'origine                 │
│  • Autorise uniquement les domaines │
│    configurés                        │
└──────────────┬───────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Layer 3: Rate Limiting              │
│  • Max 100 requêtes/minute           │
│  • Protège contre DDoS                │
└──────────────┬───────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Layer 4: JWT Auth                  │
│  • Vérifie le token                 │
│  • Extrait userId et role            │
└──────────────┬───────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Layer 5: Role Guard                │
│  • Vérifie les permissions          │
│  • Admin only ? Partner only ?      │
└──────────────┬───────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Layer 6: Validation                │
│  • Valide les données (DTO)          │
│  • Rejette les données invalides    │
└──────────────┬───────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  Controller                         │
│  (Route traitée)                    │
└─────────────────────────────────────┘
```

---

## 📊 Monitoring et Observabilité

```
┌─────────────────────────────────────┐
│         APPLICATION                 │
└───────┬─────────────────────────────┘
        │
        ├─────────────────┐
        │                 │
        ▼                 ▼
┌──────────────┐  ┌──────────────┐
│   WINSTON    │  │   TERMINUS   │
│   (Logging)  │  │  (Health)    │
│              │  │              │
│ • error.log  │  │ • /health    │
│ • combined.  │  │ • DB check   │
│   log        │  │ • Memory     │
│              │  │ • Disk       │
└──────────────┘  └──────────────┘
        │                 │
        └────────┬────────┘
                 │
                 ▼
        ┌──────────────┐
        │   GRAFANA    │
        │   (Future)   │
        │              │
        │ • Metrics    │
        │ • Dashboards │
        └──────────────┘
```

---

## 🎓 Résumé Visuel

```
┌─────────────────────────────────────────────────────────┐
│                    NEOORI PLATFORM                       │
│                                                           │
│  ┌──────────────┐         ┌──────────────┐               │
│  │   FRONTEND   │ ◄─────► │    BACKEND   │               │
│  │  (Next.js)   │  REST   │   (NestJS)   │               │
│  └──────────────┘   API   └──────┬───────┘               │
│                                  │                        │
│                         ┌────────┴────────┐              │
│                         │                 │              │
│                  ┌──────▼──────┐  ┌──────▼──────┐        │
│                  │ PostgreSQL  │  │    Redis    │        │
│                  │   (DB)      │  │   (Cache)   │        │
│                  └─────────────┘  └─────────────┘        │
│                                                           │
│  ✅ 10 Modules fonctionnels                              │
│  ✅ Architecture modulaire                                │
│  ✅ Sécurité intégrée                                    │
│  ✅ Performance optimisée                                 │
│  ✅ Prêt pour production                                 │
└───────────────────────────────────────────────────────────┘
```

---

**🎉 Cette architecture est scalable, maintenable et prête pour la croissance !**

