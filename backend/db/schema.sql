-- Schéma de la base Saferly.
-- Script IDEMPOTENT : il peut être exécuté à chaque démarrage du backend.
-- Il crée les tables qui manquent et ajoute les colonnes qui manquent
-- (utile si ta base locale contient déjà les tables destinations et avis).

CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(30)  NOT NULL UNIQUE,
    email         VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(10)  NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS destinations (
    id          SERIAL PRIMARY KEY,
    city        VARCHAR(100)  NOT NULL,
    country     VARCHAR(100)  NOT NULL,
    continent   VARCHAR(30)   NOT NULL DEFAULT 'Europe',
    description TEXT          NOT NULL DEFAULT '',
    budget      NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (budget >= 0),
    duration    INTEGER       NOT NULL DEFAULT 1 CHECK (duration BETWEEN 1 AND 90),
    status      VARCHAR(10)   NOT NULL DEFAULT 'dream' CHECK (status IN ('dream', 'planned', 'visited')),
    rating      INTEGER       CHECK (rating BETWEEN 0 AND 5),
    is_favorite BOOLEAN       NOT NULL DEFAULT FALSE
);

-- Colonnes ajoutées pour Saferly (ignorées si elles existent déjà)
ALTER TABLE destinations ADD COLUMN IF NOT EXISTS emoji          VARCHAR(16) NOT NULL DEFAULT '🌍';
ALTER TABLE destinations ADD COLUMN IF NOT EXISTS departure_date DATE;
ALTER TABLE destinations ADD COLUMN IF NOT EXISTS image_url      TEXT;
ALTER TABLE destinations ADD COLUMN IF NOT EXISTS safety_score   INTEGER NOT NULL DEFAULT 3 CHECK (safety_score BETWEEN 1 AND 5);

CREATE TABLE IF NOT EXISTS avis (
    id             SERIAL PRIMARY KEY,
    destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    content        TEXT    NOT NULL,
    rating         INTEGER
);

ALTER TABLE avis ADD COLUMN IF NOT EXISTS user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE avis ADD COLUMN IF NOT EXISTS author     VARCHAR(80) NOT NULL DEFAULT 'Anonyme';
ALTER TABLE avis ADD COLUMN IF NOT EXISTS created_at TIMESTAMP   NOT NULL DEFAULT NOW();

-- Contacts d'urgence propres à une destination (police, ambulance, ambassade...)
CREATE TABLE IF NOT EXISTS contacts (
    id             SERIAL PRIMARY KEY,
    destination_id INTEGER     NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
    label          VARCHAR(80) NOT NULL,
    phone          VARCHAR(30) NOT NULL,
    category       VARCHAR(12) NOT NULL DEFAULT 'autre' CHECK (category IN ('police', 'ambulance', 'pompiers', 'ambassade', 'autre'))
);

CREATE INDEX IF NOT EXISTS idx_avis_destination     ON avis(destination_id);
CREATE INDEX IF NOT EXISTS idx_contacts_destination ON contacts(destination_id);
