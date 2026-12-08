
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
  (4, 'Punime murature për ndërtimin e mureve të shtëpisë', 'Prishtinë', 'Nga 8,000 €', 3,
   'Punime murature për ndërtimin e mureve të shtëpisë me blloqe ndërtimore.'),
  (5, 'Punime murature për renovim banese', 'Fushë Kosovë', 'Nga 2,500 €', 2,
   'Ndërtim i ndarjeve të reja dhe riparim profesional i mureve ekzistuese.'),
  (6, 'Ndërtimi i murit rrethues', 'Gjilan', 'Nga 3,500 €', 2,
   'Zbatim i murit rrethues me blloqe ndërtimore dhe përgatitje për suvatim.'),
  (7, 'Punime fasade dhe termoizolim', 'Prizren', 'Nga 9,000 €', 3,
   'Vendosje e termoizolimit, rrjetës përforcuese dhe shtresës përfundimtare të fasadës.'),
  (8, 'Suvatimi i mureve të brendshme', 'Pejë', 'Nga 1,800 €', 2,
   'Suvatim dhe rrafshim i mureve të brendshme, të gatshme për ngjyrosje.')
ON CONFLICT (id) DO UPDATE SET
  emri = EXCLUDED.emri,
  lokacioni = EXCLUDED.lokacioni,
  cmimi = EXCLUDED.cmimi,
  pershkrimi = EXCLUDED.pershkrimi;

SELECT * FROM projektet ORDER BY id;
