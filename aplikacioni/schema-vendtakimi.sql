-- Ruaje adresen e zgjedhur te vendtakimit me kerkesen e klientit.
ALTER TABLE public.kerkesa_oferta
  ADD COLUMN IF NOT EXISTS vendtakimi TEXT NOT NULL DEFAULT '';
