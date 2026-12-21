# Java 14 — Testimi dhe publikimi përfundimtar

## Projekti dhe adresa e demonstrimit

- Projekti: **Ndërtimtari**, aplikacion Next.js me kërkesa për ekipe pune.
- Adresa e njohur e demonstrimit: <https://rideshare-mobile-eight.vercel.app/>.
- Gjendja e deployment-it me ndryshimet e këtij raporti: **nuk është verifikuar**. Ndryshimet janë lokale dhe nuk janë bërë push; prandaj adresa publike mund të shfaqë commit-in e mëparshëm.
- Pajisja për kontrollet lokale: Windows, PowerShell, Node.js `v24.21.0`, npm `11.19.0`.

## Ndryshimet e Javës 14

- U shtuan tri prova automatike të parakushteve të pranimit: admini me ekip të lirë, mungesa e ekipeve dhe klienti pa lejen e administratorit.
- API-ja e pranimit i kontrollon statusin e kërkesës dhe ekipet para veprimit. Shkrimi SQL mbetet kontrolli përfundimtar atomik: ul kapacitetin vetëm kur `vende > 0`, ndryshon statusin dhe regjistron njoftimin.
- U shtua GitHub Actions që në çdo `push` dhe `pull_request` ekzekuton testet, lint-in dhe build-in nga dosja `aplikacioni/`.

## Provat lokale

| Prova | Komanda | Rezultati i vërejtur |
| --- | --- | --- |
| Pranim i lejuar: admin, kërkesë e re, 2 ekipe | `npm test` | Kaloi. Rezultati: 3 teste kaluan, 0 dështuan. |
| Pa kapacitet: admin, kërkesë e re, 0 ekipe | `npm test` | Kaloi. Politika kthen `409` dhe arsyen `pa_ekipe`. |
| Veprim pa leje: klienti tenton pranim | `npm test` | Kaloi. Politika kthen `403` dhe arsyen `pa_leje`. |
| Lint | `npm run lint` nga `aplikacioni/` | Kaloi pa gabime. |
| Build i prodhimit | `npm run build` nga `aplikacioni/` | Kaloi. Next.js përfundoi kompilimin, kontrollin TypeScript dhe gjenerimin e faqeve. |
| Pastërtia e patch-it | `git diff --check` | Kaloi pa gabime hapësirash. |

Testet automatike provojnë funksionin e politikës që përdor API-ja. Ato nuk lidhen me Neon dhe nuk provojnë vetë ruajtjen në databazë.

## Provat e integrimit dhe publikimit

Këto prova **nuk u ekzekutuan** në këtë workspace:

1. **Kërkesë e pranuar dhe rilexim në Neon:** nuk u provua, sepse `DATABASE_URL` nuk është konfiguruar këtu. Testi lokal nuk krijoi ose ndryshoi të dhëna.
2. **Rifreskimi në dy sesione/telefon:** nuk u provua me versionin e ri, sepse ndryshimet nuk janë publikuar në Vercel.
3. **CI dhe krahasimi i commit-it me Vercel:** GitHub Actions u konfigurua në kod, por ende s’ka ekzekutim për këtë ndryshim; push/deployment nuk u krye.

Për testin manual pas publikimit, përdor të dhëna fiktive: vendos një ekip të disponueshëm, prano një kërkesë si admin, pastaj kontrollo statusin dhe numrin e ekipeve në panelin e klientit pas rifreskimit. Për rastin pa kapacitet vendos `0` ekipe dhe prit përgjigjen `409`; për veprimin pa leje dërgo pranim si klient dhe prit `403`. Rilexo databazën pas çdo prove për të konfirmuar që statusi dhe kapaciteti nuk ndryshuan kur veprimi u bllokua.

## Versioni dhe dorëzimi

- SHA-ja bazë para këtyre ndryshimeve: `583886a62b173ce7930b7d5053cbd5ce2264ba76`.
- SHA e re, commit, push, deployment dhe numri i dorëzimit: nuk ekzistojnë ende; nuk u kryen nga ky workspace.
- Instalimi lokal: `cd aplikacioni`, pastaj `npm ci`.
- Testet: `npm test`.
- Lint: `npm run lint`.
- Build: `npm run build`.
- Nisja lokale: `npm run dev`.
- Mjedisi: `DATABASE_URL`, OAuth dhe çelësat e njoftimeve vendosen në `.env.local` lokalisht dhe te Vercel Environment Variables për deployment. Vlerat private nuk përfshihen në këtë raport dhe skedarët `.env`/`.env.local` nuk janë shtuar në Git.

## Kufizimet e njohura

- Ky është testim njësie i rregullave të pranimit dhe verifikim lokal i kodit; nuk zëvendëson provën e API-së kundër Neon-it.
- Vercel deployment-i dhe përdorimi real në telefon duhet verifikuar pas push-it, kundrejt commit-it që kalon GitHub Actions.
- CI kontrollon testet, lint-in dhe build-in; nuk publikon vetë në Vercel dhe nuk kryen testim me llogari reale.
