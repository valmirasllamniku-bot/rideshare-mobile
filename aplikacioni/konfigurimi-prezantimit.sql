-- Llogari të ndara për demonstrim: GitHub si admin, Google si klient.
-- Roli caktohet në databazë dhe nuk mund të zgjidhet nga ekrani i hyrjes.
INSERT INTO public.profilet (github_id, emri, roli)
VALUES ('330626656', 'Administratori', 'admin')
ON CONFLICT (github_id) DO UPDATE SET roli = 'admin';

INSERT INTO public.profilet (github_id, emri, roli)
VALUES ('google:115873841020938469299', 'Klienti Valmira', 'klient')
ON CONFLICT (github_id) DO UPDATE SET roli = 'klient';

SELECT github_id, emri, roli
FROM public.profilet
WHERE github_id IN ('330626656', 'google:115873841020938469299')
ORDER BY roli;
