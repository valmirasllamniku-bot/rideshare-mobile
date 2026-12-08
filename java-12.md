# Java 12 — Pranimi i sigurt i kërkesave

## Përshtatja për Ndërtimtarinë

Ushtrimi i Javës 12 përshtatet me projektin ekzistues: administratori është roli i autorizuar që trajton kërkesat e klientëve për ekipet e punës. Këtu nuk ka role shoferi/pronari udhëtimi, prandaj nuk u shtua një model i ri udhëtimesh.

## Çfarë u forcua

- Rruga `POST /api/kerkesat` e merr identitetin dhe rolin vetëm nga sesioni dhe profili në databazë. Klienti nuk mund ta bëjë veten admin duke dërguar fusha `role`, `ownerId` ose `vende`.
- Trupi JSON kontrollohet në server. ID-ja duhet të jetë numër i plotë pozitiv i sigurt; veprimi duhet të jetë `prano` ose `refuzo`.
- Pranimi kërkon profilin admin, një kërkesë në pritje dhe së paku një ekip të disponueshëm.
- Një komandë e vetme SQL e lidh uljen e kapacitetit, kalimin e statusit dhe krijimin e njoftimit. Kushti `vende > 0` vlerësohet në shkrimin atomik; vetëm një kërkesë mund ta marrë ekipin e fundit. Nëse s’ka rresht të ndryshuar, serveri kthen `409` pa sukses.
- Përsëritja e së njëjtës kërkesë nuk e ul kapacitetin prapë, sepse statusi s’është më në pritje.
- Skema Java 12 shton kufizim që ndalon vlera negative.
- Pesë projektet tani kanë emra formalë të punimeve muratore dhe përshkrime në shqipe standarde. Përditësoji në Neon me `aplikacioni/projekte-te-reja.sql`.

## Provat që duhen plotësuar me llogaritë testuese

Provat e mëposhtme duhen ekzekutuar në mjedisin tënd me të dhëna fiktive. Rezultatet nuk janë shënuar paraprakisht si të kryera.

1. **Pranim dhe përsëritje:** vendos 2 ekipe dhe një kërkesë fiktive në pritje. Si admin pranoje; rilexo kërkesën dhe projektin. Përsërite të njëjtin ID dhe verifiko `409`, status të pandryshuar dhe vetëm një ekip të konsumuar.
2. **Refuzim serveri:** provo pa sesion (prit `401`) dhe si klient (prit `403`). Pastaj si admin dërgo ID të pavlefshme ose JSON të keq (prit `400`). Pas secilës, rilexo Neon dhe verifiko që statusi dhe kapaciteti nuk ndryshuan.
3. **Gara për ekipin e fundit:** krijo në Neon një projekt fiktiv me 1 ekip dhe dy kërkesa të ndryshme në pritje. Kyçu si admin dhe nis dy kërkesa pa pritur përgjigjen e tjetrës nga Console:

   ```js
   const body = (id) => ({
     method: "POST",
     headers: { "Content-Type": "application/json" },
     body: JSON.stringify({ id, veprimi: "prano" }),
   });

   const rezultatet = await Promise.all([
     fetch("/api/kerkesat", body(ID_KERKESA_1)),
     fetch("/api/kerkesat", body(ID_KERKESA_2)),
   ]);
   console.log(await Promise.all(
     rezultatet.map(async (r) => ({ status: r.status, body: await r.json() }))
   ));
   ```

   Zëvendëso `ID_KERKESA_1` dhe `ID_KERKESA_2` me ID-të numerike të dy kërkesave fiktive. Pritet një `200`, një `409`, zero ekipe dhe vetëm një kërkesë e pranuar. Provoje edhe me rend tjetër.

### Shënimi i rezultateve

- Rasti 1 — ID, ekipe para/pas, kodet e përgjigjes: _plotëso pas provës_.
- Rasti 2 — sesioni, kodi i përgjigjes, gjendja para/pas: _plotëso pas provës_.
- Rasti 3 — dy ID-të, dy kodet, kërkesat e pranuara dhe ekipet pas leximit nga Neon: _plotëso pas provës_.

## Skema dhe publikimi

- Ekzekuto `aplikacioni/schema-java12.sql` në Neon për kontrollin `vende >= 0`.
- Ekzekuto `aplikacioni/projekte-te-reja.sql` në Neon për titujt dhe projektet.
- Dorëzimi kërkon commit/push të ndryshimeve dhe raportin `java-12.md` në repository. Mos përfshi `.env` ose sekrete.
