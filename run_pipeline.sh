#!/usr/bin/env bash
# Menjalankan seluruh pipeline penelitian secara berurutan.
# Pemakaian:  bash run_pipeline.sh          (tahap 01–11)
#             bash run_pipeline.sh 4        (mulai dari tahap 04, memakai hasil tahap sebelumnya)
set -euo pipefail
cd "$(dirname "$0")/pipeline"

START=${1:-1}
if [[ ! "$START" =~ ^([1-9]|1[01])$ ]]; then
  echo "Tahap awal harus 1 sampai 11." >&2
  exit 2
fi
STEPS=(
  01_pembersihan_data.py
  02_pembentukan_dataset.py
  03_pembagian_data.py
  04_eda.py
  05_model_baseline.py
  06_tuning_hyperparameter.py
  07_penentuan_ambang.py
  08_evaluasi_model.py
  09_interpretasi_shap.py
  10_analisis_tambahan.py
  11_interval_kepercayaan.py
)

for i in "${!STEPS[@]}"; do
  n=$((i + 1))
  if [ "$n" -lt "$START" ]; then continue; fi
  echo "=================== ${STEPS[$i]} ==================="
  python3 "${STEPS[$i]}"
done
echo "Selesai. Hasil ada di folder results/, model web di backend/model/."
