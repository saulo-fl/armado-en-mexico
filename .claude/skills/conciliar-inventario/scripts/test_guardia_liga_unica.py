#!/usr/bin/env python3
# Armado en México — Copyright (C) 2026 Saulo Flores León
# SPDX-License-Identifier: AGPL-3.0-or-later
# Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
# (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

"""Autochequeo de la guardia de saltos para fichas de renglón ÚNICO por liga
(paso 3b de mapear-existencias, 04-dic-2026).
Uso (desde la raiz del repo):  python3 .claude/skills/conciliar-inventario/scripts/test_guardia_liga_unica.py

Caso real: la liga de versión «PISTOLA 380" BROWNING 1911-380 BLACK LAB» → 14
era el único renglón de la ficha. La guardia solo miraba fichas con 2+ renglones,
así que publicaba x1.22 sobre su registro de 2025-10-03 y solo la atajó
verificar-cierre. Contracaso: una liga que vuelve tras faltar días con el mismo
aumento que el resto del catálogo (222/271 Winchester SX4, 02-dic) sí publica.
"""
import importlib.util, json, os, tempfile

_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mapear-existencias.py")
_spec = importlib.util.spec_from_file_location("mapear", _p)
m = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(m)

F = 1.002
# Referencia: 6 fichas «de fondo» que encadenan con el factor del día.
fondo = [{"idx": i, "name": f"FONDO {i}", "priceN": 10000.0 + 1000 * i, "qty": 1, "fichaId": 100 + i}
         for i in range(6)]
ref_file = tempfile.NamedTemporaryFile("w", suffix=".json", delete=False)
json.dump({"pdfDate": "2026-12-03", "rows": fondo}, ref_file)
ref_file.close()

hoy = [{"idx": r["idx"], "name": r["name"], "priceN": round(r["priceN"] * F, 2), "qty": 1} for r in fondo]
salto = {"idx": 50, "name": "VERSION NUEVA", "priceN": 25724.40, "qty": 30}       # x1.2209
regreso = {"idx": 51, "name": "VUELVE TRAS FALTAR", "priceN": 32344.42, "qty": 2}  # x1.0255 acumulado
hoy += [salto, regreso]

catalogo = {str(r["fichaId"]): {"dcamRef": r["name"], "ultimo": r["priceN"]} for r in fondo}
catalogo["14"] = {"dcamRef": "PISTOLA 380 ACP BROWNING 1911-380", "ultimo": 21070.90}
catalogo["222"] = {"dcamRef": "VUELVE TRAS FALTAR", "ultimo": 31540.47}

# Historial: el 24-nov todo el fondo valía 2.55 % menos que hoy (aumento general).
historial = {str(r["fichaId"]): {"dcamRef": r["name"], "regs": [
    ["2026-11-24", round(r["priceN"] * F / 1.0254895, 2)], ["2026-12-03", r["priceN"]]]} for r in fondo}
historial["14"] = {"dcamRef": "PISTOLA 380 ACP BROWNING 1911-380", "regs": [["2025-10-03", 21070.90]]}
historial["222"] = {"dcamRef": "VUELVE TRAS FALTAR", "regs": [["2026-11-24", 31540.47]]}

ligas = {"VERSION NUEVA": 14, "VUELVE TRAS FALTAR": 222}
r = m.map_existencias(ref_file.name, hoy, False, catalogo, ligas, historial)
os.unlink(ref_file.name)

rev = {x["fichaId"] for x in r["revisarPrecio"]}
# La liga única con salto que no encadena: se queda el último precio y va a revisión.
assert 14 in rev, r["revisarPrecio"]
assert r["precios"][14] == 21070.90, r["precios"].get(14)
assert r["existencias"][14] == 30
# La liga única que vuelve con el aumento general: publica.
assert 222 not in rev, r["revisarPrecio"]
assert r["precios"][222] == 32344.42, r["precios"].get(222)
# El fondo, emparejado por la cadena, no se toca.
assert not rev & {100 + i for i in range(6)}

print("test_guardia_liga_unica: OK")

# --- C18b (09-dic-2026): renglón único por la CADENA que no era el representante ---
# A la 211 (dcamRef A.S.N.) solo le llegó la variante camo (A.C.), que la referencia del
# día anterior ya guardaba con fichaId 211. Encadena consigo misma (x1.0049), pero su
# precio está x1.236 sobre el último publicado: no debe saltarse la guardia.
F2 = 1.004859
fondo2 = [{"idx": i, "name": f"FONDO {i}", "priceN": 10000.0 + 1000 * i, "qty": 1, "fichaId": 100 + i}
          for i in range(6)]
camo_ref = {"idx": 20, "name": "PHENOMA A.C.", "priceN": 19247.75, "qty": 3, "fichaId": 211}
# Contracaso: renglón con otro nombre que el dcamRef, pero su precio de la referencia ES el
# último publicado (fue el elegido ayer): sigue saltándose la guardia y publica.
otro_ref = {"idx": 21, "name": "NOMBRE CORTO", "priceN": 30000.0, "qty": 2, "fichaId": 300}
ref2 = tempfile.NamedTemporaryFile("w", suffix=".json", delete=False)
json.dump({"pdfDate": "2026-12-08", "rows": fondo2 + [camo_ref, otro_ref]}, ref2)
ref2.close()
hoy2 = [{"idx": x["idx"], "name": x["name"], "priceN": round(x["priceN"] * F2, 2), "qty": x["qty"]}
        for x in fondo2 + [camo_ref, otro_ref]]
cat2 = {str(x["fichaId"]): {"dcamRef": x["name"], "ultimo": x["priceN"]} for x in fondo2}
cat2["211"] = {"dcamRef": "PHENOMA A.S.N.", "ultimo": 15646.33}
cat2["300"] = {"dcamRef": "NOMBRE LARGO DE LA FICHA", "ultimo": 30000.0}
r2 = m.map_existencias(ref2.name, hoy2, False, cat2, {}, None)
os.unlink(ref2.name)
rev2 = {x["fichaId"] for x in r2["revisarPrecio"]}
assert 211 in rev2, r2["revisarPrecio"]
assert r2["precios"][211] == 15646.33, r2["precios"].get(211)
assert r2["existencias"][211] == 3
assert 300 not in rev2, r2["revisarPrecio"]
assert r2["precios"][300] == round(30000.0 * F2, 2), r2["precios"].get(300)
assert not rev2 & {100 + i for i in range(6)}
print("test_guardia_liga_unica C18b: OK")
