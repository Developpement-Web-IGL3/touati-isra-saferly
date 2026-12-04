// Tests unitaires du backend : `npm test` (lanceur de tests intégré à Node, aucune dépendance)
const test = require('node:test');
const assert = require('node:assert/strict');
const {
    validerDestination,
    validerAvis,
    validerContact,
    validerInscription,
    verifierId
} = require('../src/middlewares/validate');

const destinationValide = {
    city: 'Lisbonne',
    country: 'Portugal',
    continent: 'Europe',
    description: 'Tramways jaunes',
    budget: 800,
    duration: 4,
    status: 'dream',
    safety_score: 4
};

test('destination valide : aucune erreur et valeurs par défaut appliquées', () => {
    const { erreurs, donnees } = validerDestination({ city: ' Lisbonne ', country: 'Portugal' });
    assert.deepEqual(erreurs, []);
    assert.equal(donnees.city, 'Lisbonne');
    assert.equal(donnees.status, 'dream');
    assert.equal(donnees.safety_score, 3);
    assert.equal(donnees.is_favorite, false);
});

test('destination : ville et pays obligatoires', () => {
    const { erreurs } = validerDestination({});
    assert.equal(erreurs.length, 2);
});

test('destination : statut, durée, budget et sécurité hors limites refusés', () => {
    const { erreurs } = validerDestination({ ...destinationValide, status: 'perdu', duration: 120, budget: -5, safety_score: 9 });
    assert.equal(erreurs.length, 4);
});

test('destination planifiée : la date de départ est obligatoire', () => {
    const sans = validerDestination({ ...destinationValide, status: 'planned' });
    assert.equal(sans.erreurs.length, 1);

    const avec = validerDestination({ ...destinationValide, status: 'planned', departure_date: '2027-04-10' });
    assert.deepEqual(avec.erreurs, []);
    assert.equal(avec.donnees.departure_date, '2027-04-10');
});

test("destination non planifiée : la date de départ est ignorée", () => {
    const { donnees } = validerDestination({ ...destinationValide, status: 'dream', departure_date: '2027-04-10' });
    assert.equal(donnees.departure_date, null);
});

test('destination : image_url doit être une URL http(s)', () => {
    assert.equal(validerDestination({ ...destinationValide, image_url: 'javascript:alert(1)' }).erreurs.length, 1);
    assert.deepEqual(validerDestination({ ...destinationValide, image_url: 'https://exemple.com/a.jpg' }).erreurs, []);
});

test('avis : destination, contenu et note 1 à 5 obligatoires', () => {
    assert.equal(validerAvis({}).erreurs.length, 3);
    assert.deepEqual(validerAvis({ destination_id: 1, content: 'Super voyage', rating: 5 }).erreurs, []);
    assert.equal(validerAvis({ destination_id: 1, content: 'Super voyage', rating: 6 }).erreurs.length, 1);
});

test("contact d'urgence : téléphone valide et catégorie connue", () => {
    assert.deepEqual(validerContact({ destination_id: 1, label: 'Police', phone: '17' }).erreurs, []);
    assert.deepEqual(validerContact({ destination_id: 1, label: 'Ambassade', phone: '+33 1 45 53 88 10', category: 'ambassade' }).erreurs, []);
    assert.equal(validerContact({ destination_id: 1, label: 'Police', phone: 'abc' }).erreurs.length, 1);
    assert.equal(validerContact({ destination_id: 1, label: 'Police', phone: '17', category: 'ovni' }).erreurs.length, 1);
});

test('inscription : mot de passe de 8 caractères avec lettre et chiffre', () => {
    const base = { username: 'sarra', email: 'Sarra@Example.com' };
    assert.deepEqual(validerInscription({ ...base, password: 'Voyage2027' }).erreurs, []);
    assert.equal(validerInscription({ ...base, password: 'court1' }).erreurs.length, 1);
    assert.equal(validerInscription({ ...base, password: 'sansaucunchiffre' }).erreurs.length, 1);
    assert.equal(validerInscription({ ...base, password: 'Voyage2027' }).donnees.email, 'sarra@example.com');
});

test('inscription : nom d\'utilisateur et e-mail valides', () => {
    assert.equal(validerInscription({ username: 'a', email: 'pas-un-mail', password: 'Voyage2027' }).erreurs.length, 2);
});

test('verifierId : accepte un entier positif et refuse le reste', () => {
    const reponse = () => {
        const r = { code: null, status(c) { r.code = c; return r; }, json() { return r; } };
        return r;
    };

    let suivant = false;
    const req = { params: { id: '12' } };
    verifierId(req, reponse(), () => { suivant = true; });
    assert.equal(suivant, true);
    assert.equal(req.id, 12);

    for (const mauvais of ['abc', '0', '-3', '1.5']) {
        const res = reponse();
        let appele = false;
        verifierId({ params: { id: mauvais } }, res, () => { appele = true; });
        assert.equal(appele, false, `id ${mauvais} devrait être refusé`);
        assert.equal(res.code, 400);
    }
});
