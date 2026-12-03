const jwt = require('jsonwebtoken');

/** Exige un token JWT valide dans l'en-tête « Authorization: Bearer <token> ». */
function authentifier(req, res, next) {
    const [type, token] = (req.headers.authorization || '').split(' ');

    if (type !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Authentification requise' });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({ message: 'Token invalide ou expiré' });
    }
}

/** Exige que l'utilisateur connecté ait l'un des rôles donnés (à utiliser après authentifier). */
function exigerRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Accès refusé : droits insuffisants' });
        }
        next();
    };
}

/** Crée un token valable 2 heures. */
function creerToken(utilisateur) {
    return jwt.sign(
        { id: utilisateur.id, username: utilisateur.username, role: utilisateur.role },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
    );
}

module.exports = { authentifier, exigerRole, creerToken };
