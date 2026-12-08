-- Shto projekte te reja ne Neon pa i fshire projektet ekzistuese.
INSERT INTO public.projektet
  (id, emri, lokacioni, cmimi, vende, pershkrimi)
VALUES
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

SELECT id, emri, lokacioni, cmimi, vende, pershkrimi
FROM public.projektet
ORDER BY id;
