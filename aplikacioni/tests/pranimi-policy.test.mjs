import test from "node:test";
import assert from "node:assert/strict";
import { kontrolloPranimin } from "../src/lib/pranimi-policy.mjs";

test("admini e pranon kërkesën kur ka ekipe të disponueshme", () => {
  assert.deepEqual(
    kontrolloPranimin({ roli: "admin", status: "e_re", ekipe: 2 }),
    { lejohet: true, statusHttp: 200, arsye: "gati" }
  );
});

test("pranimi ndalet kur projekti nuk ka ekipe të disponueshme", () => {
  assert.deepEqual(
    kontrolloPranimin({ roli: "admin", status: "e_re", ekipe: 0 }),
    { lejohet: false, statusHttp: 409, arsye: "pa_ekipe" }
  );
});

test("klienti nuk mund ta pranojë kërkesën si administrator", () => {
  assert.deepEqual(
    kontrolloPranimin({ roli: "klient", status: "e_re", ekipe: 2 }),
    { lejohet: false, statusHttp: 403, arsye: "pa_leje" }
  );
});
