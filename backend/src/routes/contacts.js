const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authentifier } = require('../middlewares/auth');
const { validerContact, refuser, verifierId } = require('../middlewares/validate');

const COLONNES = 'id, destination_id, label, phone, category';

// Lister les contacts d'urgence (filtre optionnel : destination_id)
router.get('/', async (req, res) => {
    const { destination_id } = req.query;

    if (destination_id !== undefined) {
        const id = Number(destination_id);
        if (!Number.isInteger(id) || id < 1) {
            return refuser(res, ['destination_id : entier positif']);
        }
        const result = await pool.query(
            `SELECT ${COLONNES} FROM contacts WHERE destination_id = $1 ORDER BY category, id`,
            [id]
        );
        return res.json(result.rows);
    }

    const result = await pool.query(`SELECT ${COLONNES} FROM contacts ORDER BY destination_id, id`);
    res.json(result.rows);
});

// Afficher un contact
router.get('/:id', verifierId, async (req, res) => {
    const result = await pool.query(`SELECT ${COLONNES} FROM contacts WHERE id = $1`, [req.id]);

    if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Contact introuvable' });
    }
    res.json(result.rows[0]);
});

// Ajouter un contact (connexion obligatoire)
router.post('/', authentifier, async (req, res) => {
    const { erreurs, donnees: d } = validerContact(req.body);
    if (erreurs.length > 0) {
        return refuser(res, erreurs);
    }

    const result = await pool.query(
        `INSERT INTO contacts (destination_id, label, phone, category)
         VALUES ($1, $2, $3, $4)
         RETURNING ${COLONNES}`,
        [d.destination_id, d.label, d.phone, d.category]
    );
    res.status(201).json(result.rows[0]);
});

// Modifier un contact (connexion obligatoire)
router.put('/:id', authentifier, verifierId, async (req, res) => {
    const { erreurs, donnees: d } = validerContact(req.body);
    if (erreurs.length > 0) {
        return refuser(res, erreurs);
    }

    const result = await pool.query(
        `UPDATE contacts SET destination_id = $1, label = $2, phone = $3, category = $4
         WHERE id = $5
         RETURNING ${COLONNES}`,
        [d.destination_id, d.label, d.phone, d.category, req.id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Contact introuvable' });
    }
    res.json(result.rows[0]);
});

// Supprimer un contact (connexion obligatoire)
router.delete('/:id', authentifier, verifierId, async (req, res) => {
    const result = await pool.query('DELETE FROM contacts WHERE id = $1 RETURNING id', [req.id]);

    if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Contact introuvable' });
    }
    res.json({ message: 'Contact supprimé avec succès' });
});

module.exports = router;
