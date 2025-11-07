# Docker Setup (Optionnel)

Pour faciliter le développement, vous pouvez utiliser Docker pour démarrer PostgreSQL et Redis.

## Docker Compose

Créez un fichier `docker-compose.yml` :

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: neoori
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

## Démarrage

```bash
docker-compose up -d
```

## Arrêt

```bash
docker-compose down
```

