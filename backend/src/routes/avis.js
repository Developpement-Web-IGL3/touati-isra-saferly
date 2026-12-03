const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authentifier } = require('../middlewares/auth');
const { validerAvis, refuser, verifierId } = require('../middlewares/validate');

const COLONNES = 'id, destination_id, user_id, author, content, rating, created_at';

/** Un avis ne peut être modifié ou supprimé que par son auteur ou par un administrateur. */
const peutModifier = (user, avis) => user.role === 'admin' || avis.user_id === user.id;

// Lister les avis (filtre optionnel : destination_id), les plus récents d'abord
router.get('/', async (req, res) => {
    const { destination_id } = req.query;

    if (destination_id !== undefined) {
        const id = Number(destination_id);
        if (!Number.isInteger(id) || id < 1) {
            return refuser(res, ['destination_id : entier positif']);
        }
        const result = await pool.query(
            `SELECT ${COLONNES} FROM avis WHERE destination_id = $1 ORDER BY created_at DESC, id DESC`,
            [id]
        );
        return res.json(result.rows);
    }

    const result = await pool.query(`SELECT ${COLONNES} FROM avis ORDER BY created_at DESC, id DESC`);
    res.json(result.rows);
});

// Afficher un avis
router.get('/:id', verifierId, async (req, res) => {
    const result = await pool.query(`SELECT ${COLONNES} FROM avis WHERE id = $1`, [req.id]);

    if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Avis introuvable' });
    }
    res.json(result.rows[0]);
});

// Ajouter un avis (l'auteur est l'utilisateur connecté)
router.post('/', authentifier, async (req, res) => {
    const { erreurs, donnees: d } = validerAvis(req.body);
    if (erreurs.length > 0) {
        return refuser(res, erreurs);
    }

    const result = await pool.query(
        `INSERT INTO avis (destination_id, user_id, author, content, rating)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING ${COLONNES}`,
        [d.destination_id, req.user.id, req.user.username, d.content, d.rating]
    );
    res.status(201).json(result.rows[0]);
});

// Modifier un avis (auteur ou administrateur)
router.put('/:id', authentifier, verifierId, async (req, res) => {
    const { erreurs, donnees: d } = validerAvis(req.body);
    if (erreurs.length > 0) {
        return refuser(res, erreurs);
    }

    const existant = await pool.query('SELECT user_id FROM avis WHERE id = $1', [req.id]);
    if (existant.rows.length === 0) {
        return res.status(404).json({ message: 'Avis introuvable' });
    }
    if (!peutModifier(req.user, existant.rows[0])) {
        return res.status(403).json({ message: 'Tu ne peux modifier que tes propres avis' });
    }

    const result = await pool.query(
        `UPDATE avis SET destination_id = $1, content = $2, rating = $3
         WHERE id = $4
         RETURNING ${COLONNES}`,
        [d.destination_id, d.content, d.rating, req.id]
    );
    res.json(result.rows[0]);
});

// Supprimer un avis (auteur ou administrateur)
router.delete('/:id', authentifier, verifierId, async (req, res) => {
    const existant = await pool.query('SELECT user_id FROM avis WHERE id = $1', [req.id]);
    if (existant.rows.length === 0) {
        return res.status(404).json({ message: 'Avis introuvable' });
    }
    if (!peutModifier(req.user, existant.rows[0])) {
        return res.status(403).json({ message: 'Tu ne peux supprimer que tes propres avis' });
    }

    await pool.query('DELETE FROM avis WHERE id = $1', [req.id]);
    res.json({ message: 'Avis supprimé avec succès' });
});

module.exports = router;
