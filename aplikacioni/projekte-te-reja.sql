-- Shto projekte te reja ne Neon pa i fshire projektet ekzistuese.
INSERT INTO public.projektet
  (id, emri, lokacioni, cmimi, vende, pershkrimi)
VALUES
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

SELECT id, emri, lokacioni, cmimi, vende, pershkrimi
FROM public.projektet
ORDER BY id;
