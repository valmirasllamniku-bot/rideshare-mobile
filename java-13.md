# Java 13 — Performanca dhe auditimi mobile

## Përmbledhja e punës

Java 13 u përshtat për projektin Ndërtimtari. Faqja kryesore lexon projektet nga Neon në server dhe i përfshin në HTML-in fillestar, para ekzekutimit të JavaScript-it në shfletues. Në klient mbeten rifreskimi automatik çdo 10 sekonda, rifreskimi kur rikthehet interneti dhe kopja offline në `localStorage`.

Ndryshimi synon ta paraqesë listën më herët dhe të shmangë boshllëkun fillestar para se të mbërrijnë kartat. Efekti në CLS/LCP duhet matur me Lighthouse; rezultat numerik nuk u regjistrua në këtë provë.

## Pika e nisjes

- Faqja: `https://rideshare-mobile-eight.vercel.app/` — faqja kryesore me projektet e Ndërtimtarisë.
- Versioni bazë në repository: `3628a75`.
- Pajisja e matjes: Google Chrome në kompjuter; emulimi Mobile i Lighthouse nuk u ekzekutua.
- Mënyra e nisjes së versionit të ndryshuar: aplikacion Next.js, `npm run build`; faqja është server-rendered dhe dinamike.
- Problemi i synuar: para ndryshimit, lista merrej nga API vetëm pasi ngarkohej JavaScript-i i klientit. Parashikimi: HTML-i fillestar do t’i përmbajë kartat dhe do të shmangë shfaqjen e listës bosh gjatë pritjes.

## Ndryshimi në kod

- `aplikacioni/src/app/page.tsx`: faqja e serverit i merr projektet dhe ia kalon komponentit të ndërfaqes.
- `aplikacioni/src/lib/udhetimet.ts`: u shtua leximi i listës nga Neon dhe normalizimi i emrave.
- `aplikacioni/src/components/FaqjaKryesore.tsx`: shfaq listën fillestare nga serveri dhe vazhdon rifreskimin automatik, ruajtjen offline dhe rifreskimin pas rikthimit të lidhjes.

## Matjet Lighthouse

Tri matjet para dhe tri matjet pas **nuk u realizuan**. Lighthouse nuk ishte i instaluar në workspace; nisja e tij përmes npm nuk përfundoi. Po ashtu, kopja e re në këtë workspace nuk ka `DATABASE_URL`, prandaj nuk mund ta nisa këtu me të dhënat e Neon-it për auditim krahasues. Nuk po paraqes vlera të sajuara si matje.

| Varianti | Commit | Lighthouse Mobile · Performance | CLS | Mediana CLS |
| --- | --- | --- | --- | --- |
| Para | `3628a75` | Auditimi nuk u ekzekutua | Nuk u mat | Nuk u llogarit |
| Pas | Ndryshimet lokale, pa commit | Auditimi nuk u ekzekutua | Nuk u mat | Nuk u llogarit |

Pa gjashtë auditime Lighthouse në të njëjtin shfletues, rrjet dhe faqe, nuk ka krahasim numerik të vlefshëm për të raportuar.

## Provat e kryera

| Prova | Rezultati | Dëshmia |
| --- | --- | --- |
| Kontrolli i lint-it | Kaloi | `npm run lint` përfundoi pa gabime. |
| Ndërtimi i prodhimit | Kaloi | `npm run build` përfundoi me sukses; faqja `/` u shënua dinamike. |
| Kontrolli i ndryshimeve | Kaloi | `git diff --check` nuk gjeti gabime hapësirash. |
| Hapja e faqes së publikuar | Kaloi për versionin që është në Vercel | Në `https://rideshare-mobile-eight.vercel.app/` u shfaqën 8 projektet dhe kartat e tyre. Kjo provë i përket versionit të publikuar, jo ndryshimeve lokale Java 13. |
| Filtrimi dhe hapja e detajeve në telefon | Nuk u provua | Projekti Ndërtimtari nuk ka skenarin e udhëtimit 103 dhe filtrin Gjilan të modelit RideShare. |
| Stabiliteti vizual në Lighthouse Mobile | Nuk u provua | Auditimi Lighthouse nuk u ekzekutua. |
| Kërkesë e re, pranim/refuzim dhe rifreskim në dy llogari | Nuk u provua në këtë auditim | Kërkon sesione testuese dhe të dhëna të ndara në databazën e provës. Nuk u krijuan ose u ndryshuan të dhëna në Neon gjatë këtij auditimi. |

## Përfundimi i provave

Kodi kalon lint-in dhe ndërtimin e prodhimit. Faqja aktuale e Vercel-it shfaq projektet. Matjet e performancës dhe provat mobile të rrjedhës së kërkesës mbeten të paverifikuara në këtë mjedis; për këtë arsye nuk mund të thuhet se Java 13 është provuar plotësisht, as të pretendohet përmirësim i CLS/LCP.

## Dorëzimi

- Raporti ruhet në rrënjën e repository-t me emrin `java-13.md`.
- Commit-i i ndryshimeve të Java 13: nuk është krijuar.
- Push në GitHub dhe deploy në Vercel: nuk janë kryer.
- Issue i dorëzimit për Java 13: nuk është hapur.
