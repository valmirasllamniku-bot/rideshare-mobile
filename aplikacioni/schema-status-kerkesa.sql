-- Ekzekutoje një herë në Neon për statuset që ndryshon administratori.
ALTER TABLE public.kerkesa_oferta
  DROP CONSTRAINT IF EXISTS kerkesa_oferta_status_check;

ALTER TABLE public.kerkesa_oferta
  ADD CONSTRAINT kerkesa_oferta_status_check
  CHECK (status IN ('e_re', 'ne_shqyrtim', 'pranuar', 'refuzuar', 'perfunduar'));

ALTER TABLE public.kerkesa_kliente
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'e_re';

ALTER TABLE public.kerkesa_kliente
  DROP CONSTRAINT IF EXISTS kerkesa_kliente_status_check;

ALTER TABLE public.kerkesa_kliente
  ADD CONSTRAINT kerkesa_kliente_status_check
  CHECK (status IN ('e_re', 'ne_shqyrtim', 'pranuar', 'refuzuar', 'perfunduar'));
