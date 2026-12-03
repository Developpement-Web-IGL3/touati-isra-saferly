-- Données de démonstration (insérées seulement si la table destinations est vide)

INSERT INTO destinations (city, country, continent, description, budget, duration, status, rating, is_favorite, emoji, departure_date, safety_score) VALUES
('Paris',     'France',     'Europe',   'La tour Eiffel, les quais de la Seine, les cafés et les musées à chaque coin de rue.', 900, 4, 'visited', 4, FALSE, '🗼', NULL, 4),
('Rome',      'Italie',     'Europe',   'Colisée, fontaine de Trevi et les meilleures pâtes du monde dans de petites ruelles.', 750, 5, 'visited', 5, TRUE,  '🏛️', NULL, 4),
('Istanbul',  'Turquie',    'Asie',     'Entre deux continents : mosquées, bazars colorés et balade en bateau sur le Bosphore.', 650, 6, 'visited', 5, FALSE, '🕌', NULL, 3),
('Marrakech', 'Maroc',      'Afrique',  'La place Jemaa el-Fna, les souks et un coucher de soleil dans le désert d''Agafay.', 500, 4, 'visited', 4, FALSE, '🐪', NULL, 3),
('Tokyo',     'Japon',      'Asie',     'Néons, temples, sushis et trains ultra ponctuels : un mélange unique de futur et de tradition.', 2800, 10, 'planned', NULL, TRUE, '🏯', '2027-04-10', 5),
('Santorin',  'Grèce',      'Europe',   'Maisons blanches, dômes bleus et le plus beau coucher de soleil de la Méditerranée.', 1200, 6, 'planned', NULL, TRUE, '🌅', '2027-06-20', 4),
('New York',  'États-Unis', 'Amérique', 'Times Square, Central Park, Brooklyn Bridge : la ville qui ne dort jamais.', 3200, 8, 'dream', NULL, FALSE, '🗽', NULL, 3),
('Bali',      'Indonésie',  'Asie',     'Rizières en terrasses, temples au bord de l''eau et plages de surf.', 1900, 12, 'dream', NULL, TRUE, '🌴', NULL, 3),
('Reykjavik', 'Islande',    'Europe',   'Aurores boréales, sources chaudes et cascades géantes à deux pas de la capitale.', 2300, 7, 'dream', NULL, FALSE, '🌌', NULL, 5),
('Sydney',    'Australie',  'Océanie',  'L''opéra, les plages de Bondi et les kangourous à une heure de la ville.', 4100, 14, 'dream', NULL, FALSE, '🦘', NULL, 4);

INSERT INTO avis (destination_id, author, content, rating)
SELECT d.id, a.author, a.content, a.rating
FROM (VALUES
    ('Rome',      'Sarra',  'Ville magnifique et très agréable à pied, même le soir. Attention aux pickpockets près de la gare.', 5),
    ('Istanbul',  'Ahmed',  'Accueil formidable. Bien négocier dans les bazars et utiliser les taxis officiels.', 4),
    ('Marrakech', 'Meriem', 'Dépaysement total. Les guides officiels ont un badge, évite ceux qui t''abordent dans la rue.', 4)
) AS a(city, author, content, rating)
JOIN destinations d ON d.city = a.city;

INSERT INTO contacts (destination_id, label, phone, category)
SELECT d.id, c.label, c.phone, c.category
FROM (VALUES
    ('Paris',     'Police secours',          '17',  'police'),
    ('Paris',     'SAMU',                    '15',  'ambulance'),
    ('Paris',     'Pompiers',                '18',  'pompiers'),
    ('Rome',      'Numéro d''urgence européen', '112', 'autre'),
    ('Rome',      'Carabinieri',             '112', 'police'),
    ('Istanbul',  'Police',                  '155', 'police'),
    ('Istanbul',  'Ambulance',               '112', 'ambulance'),
    ('Marrakech', 'Police',                  '19',  'police'),
    ('Marrakech', 'Ambulance',               '15',  'ambulance'),
    ('Tokyo',     'Police',                  '110', 'police'),
    ('Tokyo',     'Ambulance et pompiers',   '119', 'ambulance'),
    ('Santorin',  'Numéro d''urgence européen', '112', 'autre')
) AS c(city, label, phone, category)
JOIN destinations d ON d.city = c.city;
