
CREATE TABLE IF NOT EXISTS projektet (
  id INTEGER PRIMARY KEY,
  emri TEXT NOT NULL,
  lokacioni TEXT NOT NULL,
  cmimi TEXT NOT NULL,
  vende INTEGER NOT NULL CHECK (vende >= 0),
  pershkrimi TEXT NOT NULL
);

INSERT INTO projektet
  (id, emri, lokacioni, cmimi, vende, pershkrimi)
VALUES
  (1, 'Ndërtim shtëpie', 'Prishtinë', 'Nga 30,000 €', 3,
   'Projekt për ndërtimin e një shtëpie të re.'),
  (2, 'Ndërtim objekti afarist', 'Fushë Kosovë', 'Nga 50,000 €', 2,
   'Projekt për ndërtimin e një objekti afarist.'),
  (3, 'Renovim banese', 'Prishtinë', 'Nga 10,000 €', 0,
   'Projekt për renovimin e një banese ekzistuese.'),
  (4, 'Ndërtim vile moderne', 'Matiqan, Prishtinë', 'Nga 75,000 €', 2,
   'Vilë dykatëshe me oborr, izolim modern dhe planimetri sipas kërkesës.'),
  (5, 'Renovim i plotë i banesës', 'Ulpianë, Prishtinë', 'Nga 18,000 €', 3,
   'Renovim i kuzhinës, banjës, dyshemesë dhe instalimeve të brendshme.'),
  (6, 'Kulm dhe fasadë e re', 'Gjilan', 'Nga 22,000 €', 1,
   'Punime për ndërrimin e kulmit dhe vendosjen e fasadës termoizoluese.'),
  (7, 'Lokal afarist', 'Prizren', 'Nga 35,000 €', 2,
   'Ndërtim dhe përfundim i një lokali afarist me hapësirë fleksibile.'),
  (8, 'Shtesë e shtëpisë', 'Pejë', 'Nga 16,000 €', 2,
   'Shtesë njëkatëshe me hyrje të veçantë dhe lidhje me shtëpinë ekzistuese.')
ON CONFLICT (id) DO NOTHING;

SELECT * FROM projektet ORDER BY id;
