// Uji regresi: saran "faktor yang bisa diubah" harus mengikuti jawaban pengguna, bukan tanda SHAP.
// Jalankan: npm test  (Node >= 22.18 untuk menjalankan TypeScript langsung)
import { test } from "node:test";
import assert from "node:assert/strict";
import { modifiableAdvice } from "../lib/rekomendasi.ts";

const base = { tinggi_cm: 170, berat_kg: 60, aktivitas_fisik: "Ya", status_merokok: "Tidak pernah merokok" };
// Pola nyata model: non-perokok mendapat SHAP merokok positif, perokok aktif negatif.
const shap = (smoke) => [
  { feature: "_SMOKER3", contribution: smoke },
  { feature: "_BMI5", contribution: -0.3 },
  { feature: "_TOTINDA", contribution: -0.05 },
];
const smoking = (r) => r.find((x) => x.feature === "_SMOKER3");

test("tidak pernah merokok: tidak ada saran merokok walaupun SHAP merokok positif", () => {
  const r = modifiableAdvice(base, shap(+0.0586));
  assert.equal(smoking(r), undefined);
});

test("perokok setiap hari: saran berhenti walaupun SHAP merokok negatif", () => {
  const r = smoking(modifiableAdvice({ ...base, status_merokok: "Merokok setiap hari" }, shap(-0.15)));
  assert.equal(r.kind, "ubah");
  assert.match(r.advice.id, /berhenti merokok/);
  assert.equal(r.contribution, -0.15);
});

test("perokok kadang-kadang: saran berhenti", () => {
  const r = smoking(modifiableAdvice({ ...base, status_merokok: "Merokok kadang-kadang" }, shap(-0.1)));
  assert.equal(r.kind, "ubah");
});

test("mantan perokok: saran mempertahankan, bukan berhenti", () => {
  const r = smoking(modifiableAdvice({ ...base, status_merokok: "Mantan perokok" }, shap(0.01)));
  assert.equal(r.kind, "pertahankan");
  assert.doesNotMatch(r.advice.id, /Pertimbangkan berhenti/);
});

test("aktivitas fisik dan BMI mengikuti jawaban, bukan SHAP", () => {
  assert.equal(modifiableAdvice({ ...base, aktivitas_fisik: "Ya" }, shap(0)).some((x) => x.feature === "_TOTINDA"), false);
  assert.equal(modifiableAdvice({ ...base, aktivitas_fisik: "Tidak" }, shap(0)).some((x) => x.feature === "_TOTINDA"), true);
  // BMI 20,8 dengan SHAP BMI positif buatan: tetap tanpa saran BMI
  assert.equal(modifiableAdvice(base, [{ feature: "_BMI5", contribution: 0.4 }]).some((x) => x.feature === "_BMI5"), false);
  // BMI 27,7 dengan SHAP BMI negatif: tetap ada saran BMI
  assert.equal(modifiableAdvice({ ...base, berat_kg: 80 }, [{ feature: "_BMI5", contribution: -0.2 }]).some((x) => x.feature === "_BMI5"), true);
  // batas BMI tepat 25
  assert.equal(modifiableAdvice({ ...base, tinggi_cm: 200, berat_kg: 100 }, []).some((x) => x.feature === "_BMI5"), true);
});
