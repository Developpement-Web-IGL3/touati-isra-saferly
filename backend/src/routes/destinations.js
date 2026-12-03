const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authentifier, exigerRole } = require('../middlewares/auth');
const { STATUTS, validerDestination, refuser, verifierId } = require('../middlewares/validate');

const COLONNES = `id, city, country, continent, description, budget, duration, status,
                  rating, is_favorite, emoji, departure_date, image_url, safety_score`;

// 1. Lister les destinations (filtres optionnels : status, continent, search, min_safety)
router.get('/', async (req, res) => {
    const { status, continent, search, min_safety } = req.query;
    const conditions = [];
    const params = [];

    if (status) {
        if (!STATUTS.includes(status)) {
            return refuser(res, [`status : une valeur parmi ${STATUTS.join(', ')}`]);
        }
        params.push(status);
        conditions.push(`status = $${params.length}`);
    }
    if (continent) {
        params.push(continent);
        conditions.push(`continent = $${params.length}`);
    }
    if (search) {
        params.push(`%${search}%`);
        conditions.push(`(city ILIKE $${params.length} OR country ILIKE $${params.length})`);
    }
    if (min_safety) {
        const min = Number(min_safety);
        if (!Number.isInteger(min) || min < 1 || min > 5) {
            return refuser(res, ['min_safety : entier compris entre 1 et 5']);
        }
        params.push(min);
        conditions.push(`safety_score >= $${params.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query(`SELECT ${COLONNES} FROM destinations ${where} ORDER BY id`, params);
    res.json(result.rows);
});

// 2. Afficher une destination
router.get('/:id', verifierId, async (req, res) => {
    const result = await pool.query(`SELECT ${COLONNES} FROM destinations WHERE id = $1`, [req.id]);

    if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Destination introuvable' });
    }
    res.json(result.rows[0]);
});

// 3. Ajouter une destination (connexion obligatoire)
router.post('/', authentifier, async (req, res) => {
    const { erreurs, donnees: d } = validerDestination(req.body);
    if (erreurs.length > 0) {
        return refuser(res, erreurs);
    }

    const result = await pool.query(
        `INSERT INTO destinations
            (city, country, continent, description, budget, duration, status,
             rating, is_favorite, emoji, departure_date, image_url, safety_score)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         RETURNING ${COLONNES}`,
        [d.city, d.country, d.continent, d.description, d.budget, d.duration, d.status,
         d.rating, d.is_favorite, d.emoji, d.departure_date, d.image_url, d.safety_score]
    );
    res.status(201).json(result.rows[0]);
});

// 4. Modifier une destination (connexion obligatoire)
router.put('/:id', authentifier, verifierId, async (req, res) => {
    const { erreurs, donnees: d } = validerDestination(req.body);
    if (erreurs.length > 0) {
        return refuser(res, erreurs);
    }

    const result = await pool.query(
        `UPDATE destinations SET
            city=$1, country=$2, continent=$3, description=$4, budget=$5, duration=$6,
            status=$7, rating=$8, is_favorite=$9, emoji=$10, departure_date=$11,
            image_url=$12, safety_score=$13
         WHERE id=$14
         RETURNING ${COLONNES}`,
        [d.city, d.country, d.continent, d.description, d.budget, d.duration, d.status,
         d.rating, d.is_favorite, d.emoji, d.departure_date, d.image_url, d.safety_score, req.id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Destination introuvable' });
    }
    res.json(result.rows[0]);
});

// 5. Supprimer une destination (réservé aux administrateurs)
router.delete('/:id', authentifier, exigerRole('admin'), verifierId, async (req, res) => {
    const result = await pool.query('DELETE FROM destinations WHERE id = $1 RETURNING id', [req.id]);

    if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Destination introuvable' });
    }
    res.json({ message: 'Destination supprimée avec succès' });
});

module.exports = router;
