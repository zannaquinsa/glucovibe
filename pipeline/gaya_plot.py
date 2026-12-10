"""Gaya visual seragam untuk seluruh gambar Bab 4.

- Palet biru profesional (satu keluarga warna) dengan aksen merah redup hanya
  untuk penanda khusus (ambang terpilih, kontribusi SHAP positif).
- Tanpa judul di dalam gambar karena judul sudah ada pada caption naskah.
- Desimal ditulis dengan koma (format Indonesia).
"""

from __future__ import annotations

import re

import matplotlib
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.ticker import FuncFormatter, ScalarFormatter

# Palet utama
NAVY = "#123B6D"        # warna utama / model final / kelas diabetes
BIRU = "#2F6CA8"        # batang tunggal (proporsi, kontribusi)
BIRU_MUDA = "#5B8DC9"   # seri kedua
ABU_BIRU = "#9AA9BC"    # seri pembanding / kelas non-diabetes
ABU = "#8C8C8C"         # garis acuan
GRID = "#E3E7ED"
MERAH = "#B03A2E"       # aksen: ambang terpilih, SHAP positif

# Skala warna untuk nilai variabel (rendah = biru, tinggi = merah redup)
CMAP_NILAI = LinearSegmentedColormap.from_list("biru_merah", [NAVY, "#7FA3CC", "#E6E8EC", "#D99A8F", MERAH])

_DESIMAL = re.compile(r"(?<=\d)\.(?=\d)")


def _koma(teks: str) -> str:
    """Titik desimal -> koma; di dalam mathtext ($...$) dipakai {,} agar tidak muncul spasi."""
    return _DESIMAL.sub("{,}" if "$" in teks else ",", teks)


def terapkan_rc() -> None:
    matplotlib.rcParams.update({
        "axes.titlesize": 12,
        "axes.edgecolor": "#333333",
        "axes.labelcolor": "#222222",
        "xtick.color": "#333333",
        "ytick.color": "#333333",
        "legend.frameon": False,
    })


def dec(x: float, d: int = 4) -> str:
    """Angka desimal dengan koma."""
    return f"{x:.{d}f}".replace(".", ",")


def ribuan(n: float) -> str:
    """Bilangan bulat dengan titik pemisah ribuan."""
    return f"{n:,.0f}".replace(",", ".")


class KomaFormatter(ScalarFormatter):
    def __call__(self, x, pos=None):
        return super().__call__(x, pos).replace(".", ",")


def rapikan_sumbu(ax, grid_axis: str = "both") -> None:
    """Hilangkan garis tepi atas/kanan dan tambahkan grid tipis."""
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    if grid_axis:
        ax.grid(axis=grid_axis, color=GRID, linewidth=0.8)
        ax.set_axisbelow(True)


def sumbu_koma(ax, d: int | None = None, sumbu: str = "xy") -> None:
    """Angka pada sumbu numerik ditulis dengan koma desimal (sumbu kategorik jangan disertakan)."""
    for axis in [a for n, a in (("x", ax.xaxis), ("y", ax.yaxis)) if n in sumbu]:
        if d is None:
            axis.set_major_formatter(KomaFormatter())
        else:
            axis.set_major_formatter(FuncFormatter(lambda v, _, d=d: f"{v:.{d}f}".replace(".", ",")))


def koma_seluruh_gambar(fig) -> None:
    """Ubah titik desimal menjadi koma pada semua teks dan label sumbu gambar
    (dipakai untuk plot bawaan SHAP). Pemisah ribuan tidak terpengaruh karena
    hanya angka desimal pada label/teks yang diganti."""
    fig.canvas.draw()
    for ax in fig.axes:
        for axis in (ax.xaxis, ax.yaxis):
            f = axis.get_major_formatter()
            if isinstance(f, KomaFormatter):
                continue
            if isinstance(f, ScalarFormatter):
                axis.set_major_formatter(KomaFormatter())
            else:   # label teks tetap (mis. "44.1 = BMI", "$ = 2.761$")
                axis.set_major_formatter(FuncFormatter(lambda v, pos, f=f: _koma(f(v, pos))))
        for t in ax.texts:
            t.set_text(_koma(t.get_text()))


def hapus_judul(fig) -> None:
    fig.suptitle("")
    for ax in fig.axes:
        ax.set_title("")


def simpan(fig, path, **kw) -> None:
    fig.savefig(path, dpi=300, **kw)
    plt.close(fig)
