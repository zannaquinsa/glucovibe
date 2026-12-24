"""Uji regresi saran 'faktor yang bisa diubah' (temuan audit MY-04).

Respons /predict untuk 36 profil non-perokok (usia x kesehatan umum x berat) dan keempat status merokok
diteruskan ke fungsi modifiableAdvice di web/lib/rekomendasi.ts melalui Node.js. Pengguna yang tidak
pernah merokok tidak boleh menerima saran merokok walaupun kontribusi SHAP merokoknya positif.
Tes dilewati jika Node.js >= 22.18 tidak tersedia.
"""

from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import app

WEB = Path(__file__).resolve().parents[2] / "web"
BASE = {
    "jenis_kelamin": "Laki-laki", "umur": 30, "tinggi_cm": 170, "berat_kg": 70,
    "status_merokok": "Tidak pernah merokok", "aktivitas_fisik": "Ya", "kesehatan_umum": "Baik",
    "hari_kesehatan_fisik_tidak_baik": 0, "pendidikan": "SMA/SMK/GED", "pekerjaan": "Bekerja (upah)",
    "pendapatan": "35k-<50k USD",
}
SMOKING = ["Tidak pernah merokok", "Mantan perokok", "Merokok kadang-kadang", "Merokok setiap hari"]


def _node_ok() -> bool:
    node = shutil.which("node")
    if not node:
        return False
    major, minor = map(int, subprocess.run([node, "-v"], capture_output=True, text=True).stdout.strip("v\n").split(".")[:2])
    return (major, minor) >= (22, 18)


@pytest.mark.skipif(not _node_ok(), reason="Node.js >= 22.18 diperlukan untuk menjalankan web/lib/rekomendasi.ts")
def test_saran_merokok_mengikuti_status_pengguna(tmp_path):
    cases = []
    with TestClient(app) as client:
        for age in (25, 45, 65, 80):
            for gh in ("Sangat baik", "Baik", "Buruk"):
                for w in (55, 80, 110):
                    for smoke in SMOKING:
                        req = {**BASE, "umur": age, "kesehatan_umum": gh, "berat_kg": w, "status_merokok": smoke}
                        resp = client.post("/predict", json=req)
                        assert resp.status_code == 200
                        cases.append({"request": req, "response": resp.json()})
    path = tmp_path / "cases.json"
    path.write_text(json.dumps(cases))
    out = subprocess.run(["node", str(WEB / "tests" / "terapkan_saran.mjs"), str(path)], capture_output=True,
                         text=True, cwd=WEB, check=True).stdout
    advice = json.loads(out)
    never_positive = 0
    for case, items in zip(cases, advice):
        smoke = case["request"]["status_merokok"]
        shap = {c["feature"]: c["contribution"] for c in case["response"]["shap_contributions"]}
        s = [x for x in items if x["feature"] == "_SMOKER3"]
        if smoke == "Tidak pernah merokok":
            never_positive += shap["_SMOKER3"] > 0
            assert s == [], case["request"]
        elif smoke == "Mantan perokok":
            assert s == [{"feature": "_SMOKER3", "kind": "pertahankan"}]
        else:
            assert s == [{"feature": "_SMOKER3", "kind": "ubah"}]
        bmi = case["request"]["berat_kg"] / (case["request"]["tinggi_cm"] / 100) ** 2
        assert any(x["feature"] == "_BMI5" for x in items) == (bmi >= 25)
        assert not any(x["feature"] == "_TOTINDA" for x in items)  # semua profil aktif
    # Kondisi pemicu bug lama masih ada pada model (SHAP merokok positif untuk non-perokok),
    # tetapi tidak lagi menghasilkan saran merokok.
    print(f"Profil non-perokok dengan SHAP merokok > 0: {never_positive}/36; saran merokok: 0")
    assert never_positive == 36
