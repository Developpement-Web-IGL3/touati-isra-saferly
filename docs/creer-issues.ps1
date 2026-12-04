# Crée les issues du projet avec le GitHub CLI (https://cli.github.com/).
# Prérequis : « gh auth login » déjà fait. À lancer depuis la racine du dépôt cloné :
#     powershell -ExecutionPolicy Bypass -File .\docs\creer-issues.ps1
# Ensuite, ajoute les issues au projet « Suivi du projet - Saferly » (bouton « Add item » du Kanban)
# et renseigne la date limite de chacune.

$ErrorActionPreference = 'Stop'

$issues = @(
    @{ t = 'Cahier des charges et choix du sujet (Saferly)';                         l = 'documentation'; b = "Décrire le besoin, les utilisateurs, les fonctionnalités et les contraintes du projet." },
    @{ t = 'Maquettes des pages';                                                    l = 'conception';    b = "Maquetter accueil, liste, détail, formulaire et connexion." },
    @{ t = 'Conception de la base de données';                                       l = 'conception';    b = "Schéma SQL (users, destinations, avis, contacts) et diagramme dans docs/architecture.md." },
    @{ t = 'API : destinations (CRUD)';                                              l = 'backend';       b = "GET/POST/PUT/DELETE /api/destinations avec validation et filtres." },
    @{ t = "API : avis et contacts d'urgence (CRUD)";                                l = 'backend';       b = "Routes /api/avis et /api/contacts." },
    @{ t = 'API : authentification JWT et rôles';                                    l = 'backend';       b = "Inscription, connexion, middleware d'authentification et de rôle." },
    @{ t = 'Documentation Swagger UI complète';                                      l = 'backend';       b = "Documenter chaque endpoint : description, paramètres, corps, codes de réponse." },
    @{ t = 'Frontend : architecture, modèles et services';                           l = 'frontend';      b = "Structure core/shared/features, modèles, services avec signals et HttpClient." },
    @{ t = 'Frontend : liste, détail et formulaire des destinations';                l = 'frontend';      b = "Pages principales, routage, formulaire réactif avec validateurs personnalisés." },
    @{ t = 'Frontend : connexion, guards et interceptors';                           l = 'frontend';      b = "Page de connexion, authGuard, authInterceptor, errorInterceptor." },
    @{ t = "Frontend : indice de sécurité, contacts d'urgence, checklist, avis";     l = 'frontend';      b = "Fonctionnalités propres à Saferly." },
    @{ t = 'Tests unitaires (backend et frontend)';                                  l = 'tests';         b = "Services, interceptors, validateurs, pipes, composants, validation API." },
    @{ t = 'Conteneurisation Docker';                                                l = 'devops';        b = "Dockerfiles, docker-compose.yml, .dockerignore, .env.example." },
    @{ t = 'README et capture Swagger UI';                                           l = 'documentation'; b = "Prérequis, commande de lancement, URL d'accès, capture docs/swagger-ui.png." },
    @{ t = 'Rapport (PDF)';                                                          l = 'livrable';      b = "Rédiger et exporter le rapport dans rapport/." },
    @{ t = 'Support de présentation et préparation de la soutenance';                l = 'livrable';      b = "Diaporama dans presentation/ et démonstration répétée." }
)

foreach ($etiquette in ($issues | ForEach-Object { $_.l } | Select-Object -Unique)) {
    gh label create $etiquette --force | Out-Null
}
foreach ($issue in $issues) {
    gh issue create --title $issue.t --body $issue.b --label $issue.l
}
Write-Host "Issues créées."
