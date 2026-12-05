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
