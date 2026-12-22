#!/usr/bin/env python3
# Armado en México — Copyright (C) 2026 Saulo Flores León
# SPDX-License-Identifier: AGPL-3.0-or-later
# Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
# (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

"""Autochequeo: la guardia de saltos (paso 3b) también corre en cartuchos y
accesorios (22-dic-2026).
Uso (desde la raiz del repo):
  python3 .claude/skills/conciliar-inventario/scripts/test_guardia_cartuchos_accesorios.py

Caso real: la 2023 (Cartucho .308 Win Águila, dcamRef «CART. CAL. 308 WIN AGUILA
150GR SP») se retuvo el 18-dic en revisarPrecio con 24.14, pero la referencia
guardó el renglón «CART.CALI.308WIN150GR,SOFTPOIN.AGUI» a 57.78 con fichaId 2023.
El 21-dic ese renglón vino a 58.27, encadenó contra la referencia y se publicó
x2.41: `cargar_catalogo` solo leía armas y el pipeline pasaba --catalogo solo en
armas, así que en cartuchos/accesorios no había guardia (solo verificar-cierre).

Corre el script por la línea de comandos, como el pipeline, sobre un src/data
mínimo. Con el script de antes la 2023 sale a 58.27 y la prueba falla.
"""
import json, os, re, subprocess, sys, tempfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SCRIPT = AQUI / "mapear-existencias.py"
REPO = AQUI.parents[3]
F = 1.0085   # factor del día (21-dic: 1.008223 / 1.010348)


def correr(tmp, cat, ref_rows, hoy, extra=()):
    ref = tmp / f"referencia-{cat}.json"           # el nombre decide la categoría
    ref.write_text(json.dumps({"pdfDate": "2026-12-18", "rows": ref_rows}))
    pdf = tmp / f"{cat}.json"
    pdf.write_text(json.dumps({"items": hoy}))
    r = subprocess.run([sys.executable, str(SCRIPT), str(pdf), "--ref", str(ref),
                        "--regresos", "src/data", "--antes-de", "2026-12-21", *extra],
                       cwd=tmp, capture_output=True, text=True)
    assert r.returncode == 0, r.stderr[-800:]
    return json.loads(r.stdout)


def fondo(base_id, prefijo, n=6, p0=10.0):
    ref = [{"idx": i, "name": f"{prefijo} FONDO {i}", "priceN": round(p0 + 3 * i, 2), "qty": 100,
            "fichaId": base_id + i} for i in range(n)]
    hoy = [{"idx": r["idx"], "name": r["name"], "priceN": round(r["priceN"] * F, 2), "qty": 100} for r in ref]
    return ref, hoy


with tempfile.TemporaryDirectory() as d:
    tmp = Path(d)
    (tmp / "src/data").mkdir(parents=True)

    # ---------- cartuchos: el caso 2023 ----------
    ref_c, hoy_c = fondo(2100, "CART")
    ref_c.append({"idx": 16, "name": "CART.CALI.308WIN150GR,SOFTPOIN.AGUI", "priceN": 57.78, "qty": 3000,
                  "fichaId": 2023})
    hoy_c.append({"idx": 16, "name": "CART.CALI.308WIN150GR,SOFTPOIN.AGUI", "priceN": 58.27, "qty": 3000})
    mun = [{"id": r["fichaId"], "dcamRef": r["name"]} for r in ref_c[:-1]]
    mun.append({"id": 2023, "dcamRef": "CART. CAL. 308 WIN AGUILA 150GR SP"})
    hist = {r["fichaId"]: [{"manualId": "man_mun_dcam_2026_12_18", "price": f"${r['priceN']:.2f} MXN",
                            "date": "2026-12-18", "qty": 100}] for r in ref_c[:-1]}
    hist[2023] = [{"manualId": "man_mun_dcam_2026_12_17", "price": "$57.31 MXN", "date": "2026-12-17", "qty": 3000},
                  {"manualId": "man_mun_dcam_2026_12_18", "price": "$24.14 MXN", "date": "2026-12-18", "qty": 3000},
                  # Un registro OTCA (otra sucursal) posterior no cuenta como «último publicado» DCAM.
                  {"manualId": "man_mun_otca_2026_12_19", "price": "$60.00 MXN", "date": "2026-12-19", "qty": 10}]
    (tmp / "src/data/data-municiones.js").write_text(
        f"window.MUNICIONES = {json.dumps(mun)};\nwindow.MUNICIONES_PRICE_HISTORY = {json.dumps(hist)};\n")

    # ---------- accesorios: liga a una ficha cuyo último DCAM es más viejo que un OTCA ----------
    ref_a, hoy_a = fondo(300, "ACC", p0=500.0)
    ref_a.append({"idx": 40, "name": "CARGADOR GENERICO X", "priceN": 980.0, "qty": 5, "fichaId": 150})
    hoy_a.append({"idx": 40, "name": "CARGADOR GENERICO X", "priceN": round(980.0 * F, 2), "qty": 5})
    acc = [{"id": r["fichaId"], "dcamRef": r["name"]} for r in ref_a[:-1]]
    acc.append({"id": 150, "dcamRef": "CARGADOR MARCA Y CAL 9"})
    hist_a = {r["fichaId"]: [{"manualId": "man_acc_2026_12_18", "price": f"${r['priceN']:.2f} MXN",
                              "date": "2026-12-18", "qty": 100}] for r in ref_a[:-1]}
    # El último DCAM (por fecha) es 450.00; el array no está en orden y hay un OTCA a 979.00 posterior.
    hist_a[150] = [{"manualId": "man_acc_2026_12_18", "price": "$450.00 MXN", "date": "2026-12-18", "qty": 5},
                   {"manualId": "man_acc_2026_12_10", "price": "$975.00 MXN", "date": "2026-12-10", "qty": 5},
                   {"manualId": "man_acc_otca_2026_12_19", "price": "$979.00 MXN", "date": "2026-12-19", "qty": 1}]
    (tmp / "src/data/data-accesorios.js").write_text(
        f"window.ACCESORIOS = {json.dumps(acc)};\nwindow.ACCESORIOS_PRICE_HISTORY = {json.dumps(hist_a)};\n")

    # Sin --catalogo (pipeline de antes): se publica el salto. Documenta el bug.
    sin = correr(tmp, "cartuchos", ref_c, hoy_c)
    assert sin["precios"]["2023"] == 58.27, sin["precios"].get("2023")

    # Con --catalogo: la 2023 no publica x2.41, se queda en 24.14 y va a revisión.
    m = correr(tmp, "cartuchos", ref_c, hoy_c, ["--catalogo", "src/data"])
    rev = {x["fichaId"]: x for x in m["revisarPrecio"]}
    assert m["precios"].get("2023") == 24.14, ("2023 debe retener 24.14", m["precios"].get("2023"))
    assert 2023 in rev and rev[2023]["precio"] == 58.27 and rev[2023]["ultimo"] == 24.14, m["revisarPrecio"]
    assert m["existencias"]["2023"] == 3000                     # la existencia sí se publica
    # El fondo encadena con el factor del día: publica y no va a revisión.
    for r in hoy_c[:-1]:
        fid = 2100 + r["idx"]
        assert m["precios"][str(fid)] == r["priceN"] and fid not in rev, (fid, m["precios"].get(str(fid)))

    a = correr(tmp, "accesorios", ref_a, hoy_a, ["--catalogo", "src/data"])
    rev_a = {x["fichaId"]: x for x in a["revisarPrecio"]}
    # Último DCAM por FECHA = 450.00 (no el último del array, ni el OTCA): 988.33/450 no encadena.
    assert a["precios"].get("150") == 450.0, a["precios"].get("150")
    assert 150 in rev_a and rev_a[150]["ultimo"] == 450.0, a["revisarPrecio"]
    assert not set(rev_a) - {150}, a["revisarPrecio"]

# ---------- fichas retenidas: su precio del PDF sigue contando para medir el catálogo ----------
# A y B vuelven por liga tras faltar desde el 03-nov con x1.06 (su línea subió más que la
# mediana): la guardia las retiene. C vuelve sin liga (regreso por dcamRef) con el mismo x1.06:
# su tramo son A y B. Si para medir se usara el último precio retenido de A y B (x1.00), C
# perdería su tramo y caería en sinFicha (27-nov-2026: Sprint/Bullet tras retener Saga/Eley).
with tempfile.TemporaryDirectory() as d:
    tmp = Path(d)
    (tmp / "src/data").mkdir(parents=True)
    ref_t, hoy_t = fondo(2100, "CART")
    vuelven = {2201: ("LINEA X A", 10.00), 2202: ("LINEA X B", 20.00), 2203: ("LINEA X C", 30.00)}
    for fid, (n, p) in vuelven.items():
        hoy_t.append({"idx": fid, "name": n, "priceN": round(p * 1.06, 2), "qty": 50})
    mun = [{"id": r["fichaId"], "dcamRef": r["name"]} for r in ref_t] + \
          [{"id": fid, "dcamRef": n} for fid, (n, _) in vuelven.items()]
    reg = lambda f, p: {"manualId": "man_mun_dcam_" + f.replace("-", "_"), "price": f"${p:.2f} MXN", "date": f, "qty": 1}
    hist = {r["fichaId"]: [reg("2026-11-03", round(r["priceN"] / F, 2)), reg("2026-12-18", r["priceN"])] for r in ref_t}
    hist.update({fid: [reg("2026-11-03", p)] for fid, (_, p) in vuelven.items()})
    (tmp / "src/data/data-municiones.js").write_text(
        f"window.MUNICIONES = {json.dumps(mun)};\nwindow.MUNICIONES_PRICE_HISTORY = {json.dumps(hist)};\n")
    (tmp / "ligas-cartuchos.json").write_text(json.dumps({"LINEA X A": 2201, "LINEA X B": 2202}))
    t = correr(tmp, "cartuchos", ref_t, hoy_t, ["--catalogo", "src/data", "--ligas", "ligas-cartuchos.json"])
    rev_t = {x["fichaId"] for x in t["revisarPrecio"]}
    assert rev_t == {2201, 2202}, t["revisarPrecio"]
    assert t["precios"]["2201"] == 10.00 and t["precios"]["2202"] == 20.00
    assert [r["fichaId"] for r in t["regresos"]] == [2203], (t["regresos"], t["regresosRechazados"])
    assert t["precios"]["2203"] == 31.80 and not t["sinFicha"], t["sinFicha"]

# El pipeline (paso 1) y verificar-cierre pasan --catalogo en las tres categorías.
pipe = (REPO / "scripts/dcam/conciliar-pipeline.sh").read_text()
paso1 = pipe[pipe.index("step_mapeo() {"):pipe.index("\n}\n", pipe.index("step_mapeo() {"))]
for cat in ("armas", "cartuchos", "accesorios"):
    llamada = re.search(r'mapear-existencias\.py" "\$WORKDIR/' + cat + r'\.json"(.*?)> "\$WORKDIR/mapeo-' + cat,
                        paso1, re.S)
    assert llamada and "--catalogo src/data" in llamada.group(1) and "--antes-de" in llamada.group(1), cat
vc = (AQUI / "verificar-cierre.py").read_text()
remap = vc[vc.index("def remapear"):vc.index("def main")]
assert '"--catalogo", "src/data"' in remap and 'if cat == "armas"' not in remap, "verificar-cierre sin --catalogo"

print("test_guardia_cartuchos_accesorios: OK")
