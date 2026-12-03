const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const pool = require('../config/db');
const { authentifier, creerToken } = require('../middlewares/auth');
const { validerInscription, refuser } = require('../middlewares/validate');

const publicUser = (u) => ({ id: u.id, username: u.username, email: u.email, role: u.role });

// Inscription : crée un compte « user » et renvoie directement un token
router.post('/register', async (req, res) => {
    const { erreurs, donnees } = validerInscription(req.body);
    if (erreurs.length > 0) {
        return refuser(res, erreurs);
    }

    const hash = await bcrypt.hash(donnees.password, 10);

    try {
        const result = await pool.query(
            `INSERT INTO users (username, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, username, email, role`,
            [donnees.username, donnees.email, hash]
        );
        const user = result.rows[0];
        res.status(201).json({ token: creerToken(user), user: publicUser(user) });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ message: "Ce nom d'utilisateur ou cet e-mail est déjà utilisé" });
        }
        throw error;
    }
});

// Connexion
router.post('/login', async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
        return refuser(res, ['email et password obligatoires']);
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    // Même message dans les deux cas pour ne pas révéler si l'e-mail existe
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ message: 'E-mail ou mot de passe incorrect' });
    }

    res.json({ token: creerToken(user), user: publicUser(user) });
});

// Profil de l'utilisateur connecté
router.get('/me', authentifier, async (req, res) => {
    const result = await pool.query('SELECT id, username, email, role FROM users WHERE id = $1', [req.user.id]);
    if (result.rows.length === 0) {
        return res.status(401).json({ message: 'Utilisateur introuvable' });
    }
    res.json(result.rows[0]);
});

module.exports = router;
