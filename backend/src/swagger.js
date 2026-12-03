// Documentation OpenAPI 3 de l'API Saferly (affichée par Swagger UI sur /swagger)

// ----- Petites fonctions pour éviter de répéter les mêmes blocs -----
const ref = (nom) => ({ $ref: `#/components/schemas/${nom}` });
const json = (schema) => ({ 'application/json': { schema } });
const ok = (description, schema) => ({ description, content: json(schema) });
const erreur = (description, exemple) => ({
    description,
    content: {
        'application/json': {
            schema: ref('Erreur'),
            example: { message: exemple }
        }
    }
});
const invalide = erreur('Données invalides (le champ « details » liste les problèmes)', 'Données invalides');
const nonConnecte = erreur('Token manquant, invalide ou expiré', 'Authentification requise');
const interdit = (exemple) => erreur('Droits insuffisants', exemple);
const securise = [{ bearerAuth: [] }];

const idParam = (objet) => ({
    name: 'id',
    in: 'path',
    required: true,
    description: `Identifiant ${objet}`,
    schema: { type: 'integer', minimum: 1, example: 1 }
});

const destinationQuery = {
    name: 'destination_id',
    in: 'query',
    required: false,
    description: 'Ne renvoie que les éléments de cette destination',
    schema: { type: 'integer', minimum: 1, example: 1 }
};

const swaggerDocument = {
    openapi: '3.0.3',

    info: {
        title: 'Saferly API',
        version: '1.0.0',
        description:
            "API REST de **Saferly**, le carnet de voyages sécurisé : destinations avec indice de sécurité, " +
            "avis des voyageurs et contacts d'urgence.\n\n" +
            "**Authentification** : crée un compte (`POST /api/auth/register`) ou connecte-toi (`POST /api/auth/login`), " +
            "puis clique sur **Authorize** et colle le token. La lecture est publique ; l'écriture demande d'être connecté. " +
            "La suppression d'une destination est réservée au rôle `admin`."
    },

    servers: [{ url: 'http://localhost:5000', description: 'Serveur local (Docker ou npm)' }],

    tags: [
        { name: 'Système', description: "État du service" },
        { name: 'Authentification', description: 'Inscription, connexion et profil (JWT)' },
        { name: 'Destinations', description: 'Gestion des destinations de voyage' },
        { name: 'Avis', description: 'Avis des voyageurs sur les destinations' },
        { name: 'Contacts', description: "Contacts d'urgence par destination" }
    ],

    paths: {
        // ---------------------------------------------------------------- Système
        '/api/health': {
            get: {
                tags: ['Système'],
                summary: "Vérifier l'état de l'API et de la base de données",
                description: "Utilisé par Docker pour savoir si le backend est prêt.",
                responses: {
                    200: ok('Le service et la base de données répondent', ref('Sante')),
                    503: erreur('La base de données est injoignable', 'Base injoignable')
                }
            }
        },

        // --------------------------------------------------------- Authentification
        '/api/auth/register': {
            post: {
                tags: ['Authentification'],
                summary: 'Créer un compte',
                description: "Crée un utilisateur avec le rôle `user` et renvoie directement un token JWT valable 2 heures. " +
                    'Le mot de passe doit contenir au moins 8 caractères dont une lettre et un chiffre.',
                requestBody: { required: true, content: json(ref('InscriptionInput')) },
                responses: {
                    201: ok('Compte créé', ref('ReponseAuth')),
                    400: invalide,
                    409: erreur("Nom d'utilisateur ou e-mail déjà utilisé", "Ce nom d'utilisateur ou cet e-mail est déjà utilisé")
                }
            }
        },
        '/api/auth/login': {
            post: {
                tags: ['Authentification'],
                summary: 'Se connecter',
                description: 'Vérifie l\'e-mail et le mot de passe puis renvoie un token JWT valable 2 heures.',
                requestBody: { required: true, content: json(ref('ConnexionInput')) },
                responses: {
                    200: ok('Connexion réussie', ref('ReponseAuth')),
                    400: invalide,
                    401: erreur('E-mail ou mot de passe incorrect', 'E-mail ou mot de passe incorrect')
                }
            }
        },
        '/api/auth/me': {
            get: {
                tags: ['Authentification'],
                summary: "Afficher le profil de l'utilisateur connecté",
                security: securise,
                responses: {
                    200: ok('Profil de l\'utilisateur', ref('Utilisateur')),
                    401: nonConnecte
                }
            }
        },

        // ------------------------------------------------------------ Destinations
        '/api/destinations': {
            get: {
                tags: ['Destinations'],
                summary: 'Lister les destinations',
                description: 'Renvoie toutes les destinations, triées par identifiant. Les filtres sont facultatifs et combinables.',
                parameters: [
                    { name: 'status', in: 'query', description: 'Filtrer par statut', schema: { type: 'string', enum: ['dream', 'planned', 'visited'] } },
                    { name: 'continent', in: 'query', description: 'Filtrer par continent', schema: { type: 'string', enum: ['Europe', 'Asie', 'Afrique', 'Amérique', 'Océanie'] } },
                    { name: 'search', in: 'query', description: 'Recherche dans la ville ou le pays', schema: { type: 'string', example: 'rom' } },
                    { name: 'min_safety', in: 'query', description: 'Indice de sécurité minimal (1 à 5)', schema: { type: 'integer', minimum: 1, maximum: 5 } }
                ],
                responses: {
                    200: ok('Liste des destinations', { type: 'array', items: ref('Destination') }),
                    400: invalide
                }
            },
            post: {
                tags: ['Destinations'],
                summary: 'Ajouter une destination',
                description: 'Crée une destination. Si `status` vaut `planned`, `departure_date` est obligatoire.',
                security: securise,
                requestBody: { required: true, content: json(ref('DestinationInput')) },
                responses: {
                    201: ok('Destination créée', ref('Destination')),
                    400: invalide,
                    401: nonConnecte
                }
            }
        },
        '/api/destinations/{id}': {
            parameters: [idParam('de la destination')],
            get: {
                tags: ['Destinations'],
                summary: 'Afficher une destination',
                responses: {
                    200: ok('Destination trouvée', ref('Destination')),
                    400: erreur("L'identifiant n'est pas un entier positif", "L'identifiant doit être un entier positif"),
                    404: erreur('Destination introuvable', 'Destination introuvable')
                }
            },
            put: {
                tags: ['Destinations'],
                summary: 'Modifier une destination',
                description: 'Remplace tous les champs de la destination (les champs facultatifs absents reprennent leur valeur par défaut).',
                security: securise,
                requestBody: { required: true, content: json(ref('DestinationInput')) },
                responses: {
                    200: ok('Destination modifiée', ref('Destination')),
                    400: invalide,
                    401: nonConnecte,
                    404: erreur('Destination introuvable', 'Destination introuvable')
                }
            },
            delete: {
                tags: ['Destinations'],
                summary: 'Supprimer une destination',
                description: 'Réservé au rôle `admin`. Supprime aussi les avis et contacts rattachés à la destination.',
                security: securise,
                responses: {
                    200: ok('Destination supprimée', ref('Message')),
                    401: nonConnecte,
                    403: interdit('Accès refusé : droits insuffisants'),
                    404: erreur('Destination introuvable', 'Destination introuvable')
                }
            }
        },

        // -------------------------------------------------------------------- Avis
        '/api/avis': {
            get: {
                tags: ['Avis'],
                summary: 'Lister les avis',
                description: 'Renvoie les avis, les plus récents d\'abord. Utilise `destination_id` pour ne garder que ceux d\'une destination.',
                parameters: [destinationQuery],
                responses: {
                    200: ok('Liste des avis', { type: 'array', items: ref('Avis') }),
                    400: invalide
                }
            },
            post: {
                tags: ['Avis'],
                summary: 'Publier un avis',
                description: "L'auteur de l'avis est l'utilisateur connecté (il n'est pas envoyé dans le corps de la requête).",
                security: securise,
                requestBody: { required: true, content: json(ref('AvisInput')) },
                responses: {
                    201: ok('Avis publié', ref('Avis')),
                    400: invalide,
                    401: nonConnecte
                }
            }
        },
        '/api/avis/{id}': {
            parameters: [idParam("de l'avis")],
            get: {
                tags: ['Avis'],
                summary: 'Afficher un avis',
                responses: {
                    200: ok('Avis trouvé', ref('Avis')),
                    400: erreur("L'identifiant n'est pas un entier positif", "L'identifiant doit être un entier positif"),
                    404: erreur('Avis introuvable', 'Avis introuvable')
                }
            },
            put: {
                tags: ['Avis'],
                summary: 'Modifier un avis',
                description: "Réservé à l'auteur de l'avis ou à un administrateur.",
                security: securise,
                requestBody: { required: true, content: json(ref('AvisInput')) },
                responses: {
                    200: ok('Avis modifié', ref('Avis')),
                    400: invalide,
                    401: nonConnecte,
                    403: interdit('Tu ne peux modifier que tes propres avis'),
                    404: erreur('Avis introuvable', 'Avis introuvable')
                }
            },
            delete: {
                tags: ['Avis'],
                summary: 'Supprimer un avis',
                description: "Réservé à l'auteur de l'avis ou à un administrateur.",
                security: securise,
                responses: {
                    200: ok('Avis supprimé', ref('Message')),
                    401: nonConnecte,
                    403: interdit('Tu ne peux supprimer que tes propres avis'),
                    404: erreur('Avis introuvable', 'Avis introuvable')
                }
            }
        },

        // ---------------------------------------------------------------- Contacts
        '/api/contacts': {
            get: {
                tags: ['Contacts'],
                summary: "Lister les contacts d'urgence",
                description: 'Utilise `destination_id` pour ne garder que les contacts d\'une destination.',
                parameters: [destinationQuery],
                responses: {
                    200: ok('Liste des contacts', { type: 'array', items: ref('Contact') }),
                    400: invalide
                }
            },
            post: {
                tags: ['Contacts'],
                summary: "Ajouter un contact d'urgence",
                security: securise,
                requestBody: { required: true, content: json(ref('ContactInput')) },
                responses: {
                    201: ok('Contact créé', ref('Contact')),
                    400: invalide,
                    401: nonConnecte
                }
            }
        },
        '/api/contacts/{id}': {
            parameters: [idParam('du contact')],
            get: {
                tags: ['Contacts'],
                summary: 'Afficher un contact',
                responses: {
                    200: ok('Contact trouvé', ref('Contact')),
                    400: erreur("L'identifiant n'est pas un entier positif", "L'identifiant doit être un entier positif"),
                    404: erreur('Contact introuvable', 'Contact introuvable')
                }
            },
            put: {
                tags: ['Contacts'],
                summary: 'Modifier un contact',
                security: securise,
                requestBody: { required: true, content: json(ref('ContactInput')) },
                responses: {
                    200: ok('Contact modifié', ref('Contact')),
                    400: invalide,
                    401: nonConnecte,
                    404: erreur('Contact introuvable', 'Contact introuvable')
                }
            },
            delete: {
                tags: ['Contacts'],
                summary: 'Supprimer un contact',
                security: securise,
                responses: {
                    200: ok('Contact supprimé', ref('Message')),
                    401: nonConnecte,
                    404: erreur('Contact introuvable', 'Contact introuvable')
                }
            }
        }
    },

    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Token obtenu avec /api/auth/login ou /api/auth/register'
            }
        },

        schemas: {
            Erreur: {
                type: 'object',
                properties: {
                    message: { type: 'string', example: 'Destination introuvable' },
                    details: { type: 'array', items: { type: 'string' }, example: ['city : texte de 2 à 100 caractères obligatoire'] }
                }
            },
            Message: {
                type: 'object',
                properties: { message: { type: 'string', example: 'Opération réussie' } }
            },
            Sante: {
                type: 'object',
                properties: {
                    status: { type: 'string', example: 'ok' },
                    database: { type: 'string', example: 'connected' }
                }
            },

            Utilisateur: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    username: { type: 'string', example: 'sarra' },
                    email: { type: 'string', format: 'email', example: 'sarra@example.com' },
                    role: { type: 'string', enum: ['user', 'admin'], example: 'user' }
                }
            },
            InscriptionInput: {
                type: 'object',
                required: ['username', 'email', 'password'],
                properties: {
                    username: { type: 'string', minLength: 3, maxLength: 30, example: 'sarra' },
                    email: { type: 'string', format: 'email', example: 'sarra@example.com' },
                    password: { type: 'string', format: 'password', minLength: 8, example: 'Voyage2027' }
                }
            },
            ConnexionInput: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: { type: 'string', format: 'email', example: 'admin@saferly.local' },
                    password: { type: 'string', format: 'password', example: 'Admin1234' }
                }
            },
            ReponseAuth: {
                type: 'object',
                properties: {
                    token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                    user: ref('Utilisateur')
                }
            },

            Destination: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    city: { type: 'string', example: 'Rome' },
                    country: { type: 'string', example: 'Italie' },
                    continent: { type: 'string', enum: ['Europe', 'Asie', 'Afrique', 'Amérique', 'Océanie'], example: 'Europe' },
                    description: { type: 'string', example: 'Colisée, fontaine de Trevi et pâtes délicieuses.' },
                    budget: { type: 'number', example: 750 },
                    duration: { type: 'integer', description: 'Durée en jours', example: 5 },
                    status: { type: 'string', enum: ['dream', 'planned', 'visited'], example: 'visited' },
                    rating: { type: 'integer', nullable: true, minimum: 0, maximum: 5, example: 5 },
                    is_favorite: { type: 'boolean', example: true },
                    emoji: { type: 'string', example: '🏛️' },
                    departure_date: { type: 'string', format: 'date', nullable: true, example: '2027-04-10' },
                    image_url: { type: 'string', nullable: true, example: 'https://exemple.com/rome.jpg' },
                    safety_score: { type: 'integer', minimum: 1, maximum: 5, description: 'Indice de sécurité : 1 = déconseillée, 5 = très sûre', example: 4 }
                }
            },
            DestinationInput: {
                type: 'object',
                required: ['city', 'country'],
                properties: {
                    city: { type: 'string', minLength: 2, maxLength: 100, example: 'Lisbonne' },
                    country: { type: 'string', minLength: 2, maxLength: 100, example: 'Portugal' },
                    continent: { type: 'string', enum: ['Europe', 'Asie', 'Afrique', 'Amérique', 'Océanie'], default: 'Europe' },
                    description: { type: 'string', maxLength: 200, example: 'Tramways jaunes et pasteis de nata.' },
                    budget: { type: 'number', minimum: 0, maximum: 100000, default: 0, example: 800 },
                    duration: { type: 'integer', minimum: 1, maximum: 90, default: 1, example: 4 },
                    status: { type: 'string', enum: ['dream', 'planned', 'visited'], default: 'dream' },
                    rating: { type: 'integer', nullable: true, minimum: 0, maximum: 5 },
                    is_favorite: { type: 'boolean', default: false },
                    emoji: { type: 'string', default: '🌍', example: '🌅' },
                    departure_date: { type: 'string', format: 'date', nullable: true, description: 'Obligatoire si status = planned', example: '2027-09-12' },
                    image_url: { type: 'string', nullable: true, example: 'https://exemple.com/lisbonne.jpg' },
                    safety_score: { type: 'integer', minimum: 1, maximum: 5, default: 3, example: 4 }
                }
            },

            Avis: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    destination_id: { type: 'integer', example: 2 },
                    user_id: { type: 'integer', nullable: true, example: 3 },
                    author: { type: 'string', example: 'Sarra' },
                    content: { type: 'string', example: 'Ville magnifique et très agréable à pied.' },
                    rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
                    created_at: { type: 'string', format: 'date-time', example: '2026-11-29T10:30:00.000Z' }
                }
            },
            AvisInput: {
                type: 'object',
                required: ['destination_id', 'content', 'rating'],
                properties: {
                    destination_id: { type: 'integer', minimum: 1, example: 2 },
                    content: { type: 'string', minLength: 3, maxLength: 1000, example: 'Très belle ville, attention aux pickpockets à la gare.' },
                    rating: { type: 'integer', minimum: 1, maximum: 5, example: 4 }
                }
            },

            Contact: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    destination_id: { type: 'integer', example: 1 },
                    label: { type: 'string', example: 'Police secours' },
                    phone: { type: 'string', example: '17' },
                    category: { type: 'string', enum: ['police', 'ambulance', 'pompiers', 'ambassade', 'autre'], example: 'police' }
                }
            },
            ContactInput: {
                type: 'object',
                required: ['destination_id', 'label', 'phone'],
                properties: {
                    destination_id: { type: 'integer', minimum: 1, example: 1 },
                    label: { type: 'string', minLength: 2, maxLength: 80, example: 'Ambassade de Tunisie' },
                    phone: { type: 'string', example: '+33 1 45 53 88 10' },
                    category: { type: 'string', enum: ['police', 'ambulance', 'pompiers', 'ambassade', 'autre'], default: 'autre', example: 'ambassade' }
                }
            }
        }
    }
};

module.exports = swaggerDocument;
