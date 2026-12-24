// Dipakai oleh backend/tests/test_saran_faktor.py: membaca respons API + masukan dari JSON, mencetak saran.
import { readFileSync } from "node:fs";
import { modifiableAdvice } from "../lib/rekomendasi.ts";
const cases = JSON.parse(readFileSync(process.argv[2], "utf8"));
const out = cases.map(({ request, response }) =>
  modifiableAdvice(request, response.shap_contributions).map((x) => ({ feature: x.feature, kind: x.kind })));
process.stdout.write(JSON.stringify(out));
