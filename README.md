# 🛡️ Saferly

Carnet de voyages sécurisé : on rêve, on planifie et on garde le souvenir de ses voyages, avec un **indice de sécurité**, les **contacts d'urgence**, une **checklist de départ** et les **avis** des voyageurs.

Projet individuel Angular — **Isra Touati, IGL3** — Enseignant : Mohamed Slim KASSIS

## Lancer le projet

**Prérequis** : Docker Desktop.

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| Application Angular | http://localhost:4200 |
| Swagger UI | http://localhost:5000/swagger |

Compte administrateur de démonstration : `admin@saferly.local` / `Admin1234`
(modifiable en copiant `.env.example` vers `.env`).

## Swagger UI

![Swagger UI](docs/swagger-ui.png)
![Endpoints](docs/swagger-endpoints.png)

## Technologies

- **Frontend** : Angular 22, TypeScript, Signals, Nginx
- **Backend** : Node.js, Express, JWT, Swagger UI (OpenAPI 3)
- **Base de données** : PostgreSQL
- **Déploiement** : Docker Compose (3 conteneurs : frontend, backend, base)

## Structure

```
frontend/   Angular + Dockerfile (Node puis Nginx)
backend/    API + Dockerfile
docs/       architecture, gestion de projet
rapport/    rapport PDF
presentation/  support de soutenance
```

## Sources

[angular.dev](https://angular.dev) · [expressjs.com](https://expressjs.com) · [swagger.io](https://swagger.io/docs/) · [docs.docker.com](https://docs.docker.com) · Assistance d'une IA générative (Claude) pour la rédaction du code, relu et compris par l'étudiante.
