const { Pool, types } = require('pg');

// Par défaut, pg renvoie NUMERIC et DATE sous forme de texte / objet Date.
// On veut des vrais nombres et des dates « AAAA-MM-JJ » pour le frontend.
types.setTypeParser(1700, (valeur) => parseFloat(valeur)); // NUMERIC -> number
types.setTypeParser(1082, (valeur) => valeur); // DATE -> '2027-04-10'

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT) || 5432
});

pool.on('error', (err) => {
    console.error('Erreur PostgreSQL :', err.message);
});

module.exports = pool;
