const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const pool = require('./db');

const lireSql = (nom) => fs.readFileSync(path.join(__dirname, '..', '..', 'db', nom), 'utf8');

/** Crée les tables manquantes et insère des données de démonstration si la base est vide. */
async function initialiserBase() {
    await pool.query(lireSql('schema.sql'));

    const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM destinations');
    if (rows[0].n === 0) {
        await pool.query(lireSql('seed.sql'));
        console.log('Données de démonstration insérées.');
    }

    await creerAdministrateur();
    console.log('Base de données prête.');
}

/** Crée le compte administrateur à partir des variables ADMIN_* s'il n'existe pas encore. */
async function creerAdministrateur() {
    const { ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_USERNAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
        return;
    }

    const existe = await pool.query('SELECT 1 FROM users WHERE email = $1', [ADMIN_EMAIL.toLowerCase()]);
    if (existe.rows.length > 0) {
        return;
    }

    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await pool.query(
        `INSERT INTO users (username, email, password_hash, role)
         VALUES ($1, $2, $3, 'admin')
         ON CONFLICT DO NOTHING`,
        [ADMIN_USERNAME, ADMIN_EMAIL.toLowerCase(), hash]
    );
    console.log(`Compte administrateur créé : ${ADMIN_EMAIL}`);
}

module.exports = { initialiserBase };
