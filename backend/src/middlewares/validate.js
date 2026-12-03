// Validation des données reçues par l'API (fonctions pures, testables sans base de données).

const STATUTS = ['dream', 'planned', 'visited'];
const CONTINENTS = ['Europe', 'Asie', 'Afrique', 'Amérique', 'Océanie'];
const CATEGORIES = ['police', 'ambulance', 'pompiers', 'ambassade', 'autre'];

const estTexte = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
const estEntierEntre = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const estDateIso = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Valide un corps de requête « destination » et renvoie les données nettoyées. */
function validerDestination(body) {
    const b = body && typeof body === 'object' ? body : {};
    const erreurs = [];

    if (!estTexte(b.city, 2, 100)) erreurs.push('city : texte de 2 à 100 caractères obligatoire');
    if (!estTexte(b.country, 2, 100)) erreurs.push('country : texte de 2 à 100 caractères obligatoire');

    const continent = b.continent ?? 'Europe';
    if (!CONTINENTS.includes(continent)) erreurs.push(`continent : une valeur parmi ${CONTINENTS.join(', ')}`);

    const description = b.description ?? '';
    if (typeof description !== 'string' || description.length > 200) erreurs.push('description : texte de 200 caractères maximum');

    const budget = b.budget ?? 0;
    if (typeof budget !== 'number' || !Number.isFinite(budget) || budget < 0 || budget > 100000) {
        erreurs.push('budget : nombre compris entre 0 et 100000');
    }

    const duration = b.duration ?? 1;
    if (!estEntierEntre(duration, 1, 90)) erreurs.push('duration : entier compris entre 1 et 90');

    const status = b.status ?? 'dream';
    if (!STATUTS.includes(status)) erreurs.push(`status : une valeur parmi ${STATUTS.join(', ')}`);

    const rating = b.rating ?? null;
    if (rating !== null && !estEntierEntre(rating, 0, 5)) erreurs.push('rating : entier compris entre 0 et 5 (ou null)');

    const isFavorite = b.is_favorite ?? false;
    if (typeof isFavorite !== 'boolean') erreurs.push('is_favorite : booléen');

    const emoji = b.emoji ?? '🌍';
    if (!estTexte(emoji, 1, 16)) erreurs.push('emoji : 1 à 16 caractères');

    const departureDate = b.departure_date ?? null;
    if (departureDate !== null && !estDateIso(departureDate)) erreurs.push('departure_date : date au format AAAA-MM-JJ (ou null)');
    if (status === 'planned' && departureDate === null) erreurs.push('departure_date : obligatoire pour un voyage planifié');

    const imageUrl = b.image_url ?? null;
    if (imageUrl !== null && !(typeof imageUrl === 'string' && /^https?:\/\/\S+$/.test(imageUrl) && imageUrl.length <= 500)) {
        erreurs.push('image_url : URL http(s) de 500 caractères maximum (ou null)');
    }

    const safetyScore = b.safety_score ?? 3;
    if (!estEntierEntre(safetyScore, 1, 5)) erreurs.push('safety_score : entier compris entre 1 et 5');

    return {
        erreurs,
        donnees: {
            city: typeof b.city === 'string' ? b.city.trim() : b.city,
            country: typeof b.country === 'string' ? b.country.trim() : b.country,
            continent,
            description,
            budget,
            duration,
            status,
            rating,
            is_favorite: isFavorite,
            emoji,
            departure_date: status === 'planned' ? departureDate : null,
            image_url: imageUrl,
            safety_score: safetyScore
        }
    };
}

/** Valide un avis (l'auteur vient du token, pas du corps de la requête). */
function validerAvis(body) {
    const b = body && typeof body === 'object' ? body : {};
    const erreurs = [];

    if (!estEntierEntre(b.destination_id, 1, 2147483647)) erreurs.push('destination_id : entier positif obligatoire');
    if (!estTexte(b.content, 3, 1000)) erreurs.push('content : texte de 3 à 1000 caractères obligatoire');
    if (!estEntierEntre(b.rating, 1, 5)) erreurs.push('rating : entier compris entre 1 et 5 obligatoire');

    return {
        erreurs,
        donnees: {
            destination_id: b.destination_id,
            content: typeof b.content === 'string' ? b.content.trim() : b.content,
            rating: b.rating
        }
    };
}

/** Valide un contact d'urgence. */
function validerContact(body) {
    const b = body && typeof body === 'object' ? body : {};
    const erreurs = [];

    if (!estEntierEntre(b.destination_id, 1, 2147483647)) erreurs.push('destination_id : entier positif obligatoire');
    if (!estTexte(b.label, 2, 80)) erreurs.push('label : texte de 2 à 80 caractères obligatoire');
    if (typeof b.phone !== 'string' || !/^\+?[0-9 ().-]{2,20}$/.test(b.phone.trim()) || (b.phone.match(/\d/g) || []).length < 2) {
        erreurs.push('phone : numéro de téléphone valide obligatoire (ex. 112 ou +33 1 23 45 67 89)');
    }

    const category = b.category ?? 'autre';
    if (!CATEGORIES.includes(category)) erreurs.push(`category : une valeur parmi ${CATEGORIES.join(', ')}`);

    return {
        erreurs,
        donnees: {
            destination_id: b.destination_id,
            label: typeof b.label === 'string' ? b.label.trim() : b.label,
            phone: typeof b.phone === 'string' ? b.phone.trim() : b.phone,
            category
        }
    };
}

/** Valide une inscription. */
function validerInscription(body) {
    const b = body && typeof body === 'object' ? body : {};
    const erreurs = [];

    if (typeof b.username !== 'string' || !/^[\w.-]{3,30}$/.test(b.username)) {
        erreurs.push('username : 3 à 30 caractères (lettres, chiffres, _ . -)');
    }
    if (typeof b.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email) || b.email.length > 120) {
        erreurs.push('email : adresse e-mail valide obligatoire');
    }
    if (typeof b.password !== 'string' || b.password.length < 8 || !/[A-Za-z]/.test(b.password) || !/\d/.test(b.password)) {
        erreurs.push('password : 8 caractères minimum avec au moins une lettre et un chiffre');
    }

    return {
        erreurs,
        donnees: {
            username: typeof b.username === 'string' ? b.username.trim() : b.username,
            email: typeof b.email === 'string' ? b.email.trim().toLowerCase() : b.email,
            password: b.password
        }
    };
}

/** Réponse standard pour des données invalides. */
function refuser(res, erreurs) {
    return res.status(400).json({ message: 'Données invalides', details: erreurs });
}

/** Middleware : vérifie que :id est un entier positif (évite les erreurs SQL). */
function verifierId(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ message: "L'identifiant doit être un entier positif" });
    }
    req.id = id;
    next();
}

module.exports = {
    STATUTS,
    CONTINENTS,
    CATEGORIES,
    validerDestination,
    validerAvis,
    validerContact,
    validerInscription,
    refuser,
    verifierId
};
