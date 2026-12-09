-- Pastron kërkesat e vjetra dhe i kthen vendet e lira në gjendjen fillestare.
-- Profilet, projektet dhe abonimet për njoftime mbeten të paprekura.
BEGIN;

DELETE FROM public.njoftimet;
DELETE FROM public.kerkesa_oferta;

UPDATE public.projektet AS p
SET vende = gjendja.vende
FROM (VALUES
  (1, 3),
  (2, 2),
  (3, 0),
  (4, 3),
  (5, 2),
  (6, 2),
  (7, 3),
  (8, 2)
) AS gjendja(id, vende)
WHERE p.id = gjendja.id;

SELECT setval(
  pg_get_serial_sequence('public.kerkesa_oferta', 'id'),
  1,
  false
);

COMMIT;

SELECT id, emri, vende AS "Vende të lira"
FROM public.projektet
ORDER BY id;

SELECT COUNT(*) AS "Kërkesa të mbetura"
FROM public.kerkesa_oferta;
