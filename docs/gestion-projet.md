# Gestion de projet : Git, Pull Requests et Kanban

Le prof évalue la **régularité** du travail : branches par fonctionnalité, commits clairs, Pull Requests, tableau Kanban.
Ce document explique comment organiser la suite sans tout envoyer d'un coup la veille de la remise.

## 1. Mettre en place le dépôt

1. Rejoins l'organisation du cours (https://github.com/Angluar-ICE4) et accepte l'invitation.
2. Le dépôt doit s'appeler `nom-prenom-projet-angular` (ex. `touati-isra-saferly`). Si ton dépôt actuel a un autre nom, renomme-le dans *Settings → Repository name*.
3. Ajoute ton prof comme collaborateur : *Settings → Collaborators*.
4. Lance `restructurer.ps1` puis copie la livraison (voir la fin de ce document).

## 2. Projet GitHub (Kanban)

Dans le dépôt : onglet **Projects → New project → Board**, nommé **`Suivi du projet - Saferly`**.
Colonnes (champ *Status*) : `📌 Backlog`, `📝 À faire`, `🔄 En cours`, `👀 En revue`, `✅ Terminé`.

Crée ensuite les Issues. Si tu as le [GitHub CLI](https://cli.github.com/) (`gh auth login` déjà fait), le script `docs/creer-issues.ps1` les crée toutes d'un coup ; sinon recopie le tableau ci-dessous à la main.
Ajoute chaque issue au projet, renseigne **responsable** (toi), **description** et **date limite** (champ *Date* du projet).

| # | Issue | Type |
|---|---|---|
| 1 | Cahier des charges et choix du sujet (Saferly) | Documentation |
| 2 | Maquettes des pages (accueil, liste, détail, formulaire, connexion) | Conception |
| 3 | Conception de la base de données (schéma + diagramme) | Conception |
| 4 | API : destinations (CRUD) | Backend |
| 5 | API : avis et contacts d'urgence (CRUD) | Backend |
| 6 | API : authentification JWT et rôles | Backend |
| 7 | Documentation Swagger UI complète | Backend |
| 8 | Frontend : architecture, modèles et services | Frontend |
| 9 | Frontend : liste, détail et formulaire des destinations | Frontend |
| 10 | Frontend : connexion, guards et interceptors | Frontend |
| 11 | Frontend : indice de sécurité, contacts d'urgence, checklist, avis | Frontend |
| 12 | Tests unitaires (backend et frontend) | Tests |
| 13 | Conteneurisation Docker (Dockerfiles, docker-compose, .env.example) | DevOps |
| 14 | README et capture Swagger UI | Documentation |
| 15 | Rapport (PDF) | Livrable |
| 16 | Support de présentation et préparation de la soutenance | Livrable |

## 3. Branches, commits et Pull Requests

**Une branche par fonctionnalité** à partir de `master` (ou `main`) :

```bash
git switch master
git pull
git switch -c feature/api-destinations
# ... travail, puis commits réguliers ...
git add backend/src/routes/destinations.js
git commit -m "feat(api): ajoute le CRUD des destinations avec validation"
git push -u origin feature/api-destinations
```

Sur GitHub, ouvre une **Pull Request** vers `master` (le modèle `.github/pull_request_template.md` te guide), écris « Closes #4 » dans la description pour fermer l'issue automatiquement, fais-la relire (colonne 👀 *En revue*), puis **Merge**.

**Messages de commit clairs** : `type(zone): ce qui change`, par exemple :
`feat(front): ajoute la page de connexion` · `fix(api): refuse un statut inconnu` · `test(front): couvre l'interceptor d'erreurs` · `docs: complète le README` · `chore(docker): ajoute le healthcheck du backend`.

## 4. Plan de commits conseillé pour appliquer la livraison

La livraison contient tout le projet terminé. Pour garder un historique honnête et régulier, **applique-la par morceaux, un morceau par branche et par jour** : relis chaque morceau, lance les tests, comprends-le, puis commit et Pull Request.

| Branche | Contenu à ajouter | Issues |
|---|---|---|
| `chore/restructuration` | Lancer `restructurer.ps1`, `.gitignore`, dossiers `docs/`, `rapport/`, `presentation/` | 1 |
| `feature/base-de-donnees` | `backend/db/`, `backend/src/config/` | 3 |
| `feature/api-destinations` | `backend/src/routes/destinations.js`, `middlewares/validate.js`, `middlewares/errorHandler.js`, `server.js` | 4 |
| `feature/api-avis-contacts` | `routes/avis.js`, `routes/contacts.js` | 5 |
| `feature/api-auth` | `routes/auth.js`, `middlewares/auth.js` | 6 |
| `feature/swagger` | `backend/src/swagger.js` + capture `docs/swagger-ui.png` | 7, 14 |
| `feature/frontend-base` | `frontend/` : `core/models`, `core/services/destination.service.ts`, `shared/`, `app.*`, `styles.css` | 8 |
| `feature/frontend-destinations` | `features/home`, `features/destinations/{list,detail,form}` | 9 |
| `feature/frontend-auth` | `features/auth`, `core/guards`, `core/interceptors`, `core/services/auth.service.ts` | 10 |
| `feature/securite-voyage` | `features/destinations/sections/`, `safety-badge`, `checklist.service.ts` | 11 |
| `feature/tests` | tous les `*.spec.ts` et `backend/test/` | 12 |
| `feature/docker` | `docker-compose.yml`, `Dockerfile` (x2), `.dockerignore` (x3), `nginx.conf`, `.env.example` | 13 |
| `docs/rapport-presentation` | `README.md`, `docs/`, `rapport/`, `presentation/` | 14, 15, 16 |

> Chaque morceau doit **compiler et passer les tests** avant le commit. N'envoie pas tout le jour de la remise : la régularité des commits fait partie de la note.

## 5. Modèle de Pull Request

Le fichier `.github/pull_request_template.md` est fourni : il rappelle de décrire le changement, de lier l'issue et de cocher « lancé avec Docker » et « tests OK ».
