# Architecture de Saferly

## Vue d'ensemble

```mermaid
flowchart LR
    U[Navigateur] -->|http://localhost:4200| N[Nginx<br/>conteneur frontend]
    N -->|fichiers statiques| U
    N -->|/api/*| B[Express<br/>conteneur backend :5000]
    B -->|SQL paramétré| D[(PostgreSQL<br/>conteneur db)]
    U -->|http://localhost:5000/swagger| B
```

- **Nginx** sert l'application Angular compilée et transmet les appels `/api` au backend : le navigateur ne voit qu'une seule origine (pas de problème de CORS).
- **Express** valide les données, vérifie le token JWT et les rôles, puis interroge PostgreSQL.
- **PostgreSQL** conserve les données dans un volume Docker (`saferly_pgdata`).

## Base de données

```mermaid
erDiagram
    USERS ||--o{ AVIS : publie
    DESTINATIONS ||--o{ AVIS : recoit
    DESTINATIONS ||--o{ CONTACTS : possede
    USERS {
        int id PK
        string username UK
        string email UK
        string password_hash
        string role "user | admin"
    }
    DESTINATIONS {
        int id PK
        string city
        string country
        string continent
        numeric budget
        int duration
        string status "dream | planned | visited"
        int rating "0 a 5"
        bool is_favorite
        string emoji
        date departure_date
        int safety_score "1 a 5"
    }
    AVIS {
        int id PK
        int destination_id FK
        int user_id FK
        string author
        string content
        int rating "1 a 5"
        timestamp created_at
    }
    CONTACTS {
        int id PK
        int destination_id FK
        string label
        string phone
        string category "police | ambulance | pompiers | ambassade | autre"
    }
```

Le schéma est dans `backend/db/schema.sql`. Il est **idempotent** : le backend l'exécute à chaque démarrage (création des tables, ajout des colonnes manquantes), puis insère `seed.sql` seulement si la table `destinations` est vide.

## Frontend Angular

```
src/app/
├── core/                      # ce qui sert à toute l'application
│   ├── config/                # API_URL
│   ├── models/                # interfaces (Destination, Avis, Contact, Utilisateur) + conversions API ⇄ modèle
│   ├── services/              # logique métier et état (signals) + appels HttpClient
│   ├── interceptors/          # authInterceptor, errorInterceptor
│   ├── guards/                # authGuard, roleGuard, idValideGuard, sortieFormulaireGuard
│   └── validators/            # validateurs personnalisés
├── shared/                    # éléments réutilisables + SharedModule
│   ├── components/            # navbar, star-rating, stat-card, safety-badge, destination-card, toasts
│   ├── directives/            # hover-lift
│   └── pipes/                 # budget, duree
└── features/                  # une page = un dossier
    ├── home/
    ├── auth/                  # connexion / inscription
    ├── destinations/          # list, detail, form, sections (avis, contacts, checklist) + routes (lazy)
    └── not-found/
```

### Flux de données

1. Un service (`DestinationService`) appelle l'API avec `HttpClient` et range le résultat dans un `signal`.
2. Les composants lisent ce signal (et ses `computed`) : l'écran se met à jour tout seul.
3. Les écritures passent par le service : requête HTTP, puis mise à jour du signal en cas de succès.
4. `authInterceptor` ajoute le token ; `errorInterceptor` affiche les erreurs de l'API dans une notification.

### Conversion API ⇄ application

L'API utilise des noms anglais proches des colonnes SQL (`city`, `is_favorite`, `status = 'dream'`…).
L'application utilise des noms français (`ville`, `favori`, `statut = 'reve'`…).
Les fonctions `depuisApi()` et `versApi()` (dans `destination.model.ts`) font la traduction à un seul endroit.

## Sécurité

| Sujet | Mise en œuvre |
|---|---|
| Authentification | JWT signé (`JWT_SECRET`), durée 2 h, en-tête `Authorization: Bearer` |
| Mots de passe | bcrypt (coût 10), jamais renvoyés par l'API |
| Rôles | `user` : lecture + écriture ; `admin` : en plus, suppression de destinations et modération des avis |
| Entrées | Validation côté API (`validate.js`, testée) et côté Angular (formulaires réactifs) |
| SQL | Requêtes paramétrées (`$1, $2…`) |
| Erreurs | Gestionnaire central : les détails internes ne sont jamais renvoyés au client |
| Docker | Backend en utilisateur non-root, base non exposée, secrets via variables d'environnement |
