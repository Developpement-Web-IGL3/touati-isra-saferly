/** Route inconnue sous /api */
function notFound(req, res) {
    res.status(404).json({ message: `Route introuvable : ${req.method} ${req.originalUrl}` });
}

/**
 * Gestionnaire d'erreurs centralisé : toutes les erreurs non gérées dans les routes arrivent ici
 * (Express 5 transmet automatiquement les erreurs des fonctions async).
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    // Erreurs PostgreSQL les plus courantes
    if (err.code === '23503') {
        return res.status(400).json({ message: "L'élément référencé n'existe pas (clé étrangère invalide)" });
    }
    if (err.code === '23505') {
        return res.status(409).json({ message: 'Cette valeur existe déjà' });
    }
    if (err.code === '23514' || err.code === '22P02' || err.code === '22003' || err.code === '22001') {
        return res.status(400).json({ message: 'Valeur refusée par la base de données' });
    }

    // JSON mal formé dans le corps de la requête
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Corps de requête JSON invalide' });
    }

    console.error(err);
    res.status(500).json({ message: 'Erreur interne du serveur' });
}

module.exports = { notFound, errorHandler };
