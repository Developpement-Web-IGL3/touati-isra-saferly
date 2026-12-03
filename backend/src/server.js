require('dotenv').config();

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const pool = require('./config/db');
const swaggerDocument = require('./swagger');
const { initialiserBase } = require('./config/initDb');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET est manquant : ajoute-le dans backend/.env (voir .env.example).');
    process.exit(1);
}

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true }));
app.use(express.json());

// Documentation Swagger UI : /swagger (et /api-docs redirige vers /swagger)
app.get('/', (req, res) => res.redirect('/swagger'));
app.get('/api-docs', (req, res) => res.redirect('/swagger'));
app.get('/swagger.json', (req, res) => res.json(swaggerDocument));
app.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerDocument, { customSiteTitle: 'Saferly API' }));

// Routes de l'API
app.get('/api', (req, res) => {
    res.json({ message: "Bienvenue dans l'API Saferly !" });
});

app.get('/api/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'ok', database: 'connected' });
    } catch {
        res.status(503).json({ status: 'error', database: 'unreachable' });
    }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/destinations', require('./routes/destinations'));
app.use('/api/avis', require('./routes/avis'));
app.use('/api/contacts', require('./routes/contacts'));

app.use('/api', notFound);
app.use(errorHandler);

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function demarrer() {
    // La base peut mettre quelques secondes à être prête (surtout avec Docker) : on réessaie.
    for (let essai = 1; essai <= 10; essai++) {
        try {
            await initialiserBase();
            break;
        } catch (error) {
            console.error(`Initialisation de la base impossible (essai ${essai}/10) : ${error.message}`);
            if (essai < 10) {
                await pause(2000);
            }
        }
    }

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Serveur lancé sur http://localhost:${PORT}  (Swagger : /swagger)`);
    });
}

demarrer();
