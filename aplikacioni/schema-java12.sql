-- Java 12: sigurohu që numri i ekipeve të disponueshme të mos bëhet negativ.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.projektet'::regclass
      AND conname = 'projektet_vende_jonegative'
  ) THEN
    ALTER TABLE public.projektet
      ADD CONSTRAINT projektet_vende_jonegative CHECK (vende >= 0) NOT VALID;
  END IF;
END
$$;

ALTER TABLE public.projektet
  VALIDATE CONSTRAINT projektet_vende_jonegative;
