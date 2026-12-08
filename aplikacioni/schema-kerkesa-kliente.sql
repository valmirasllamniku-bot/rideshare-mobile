-- Ekzekutoje një herë në Neon SQL Editor para se të përdorësh formularin.
CREATE TABLE IF NOT EXISTS kerkesa_kliente (
  id BIGSERIAL PRIMARY KEY,
  projekt_id INTEGER NOT NULL REFERENCES projektet(id),
  emri TEXT NOT NULL,
  email TEXT NOT NULL,
  telefoni TEXT NOT NULL,
  pershkrimi TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'e_re'
    CHECK (status IN ('e_re', 'ne_shqyrtim', 'pranuar', 'refuzuar', 'perfunduar')),
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.kerkesa_kliente
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'e_re';

ALTER TABLE public.kerkesa_kliente
  DROP CONSTRAINT IF EXISTS kerkesa_kliente_status_check;

ALTER TABLE public.kerkesa_kliente
  ADD CONSTRAINT kerkesa_kliente_status_check
  CHECK (status IN ('e_re', 'ne_shqyrtim', 'pranuar', 'refuzuar', 'perfunduar'));

CREATE INDEX IF NOT EXISTS kerkesa_kliente_id_idx
  ON kerkesa_kliente (id DESC);
