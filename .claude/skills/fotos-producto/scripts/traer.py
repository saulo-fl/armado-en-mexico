# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow"]
# ///
# Armado en México — Copyright (C) 2026 Saulo Flores León
# SPDX-License-Identifier: AGPL-3.0-or-later
# Software libre bajo AGPL-3.0. Sujeto además a los términos adicionales
# (§7 c, e) de TERMINOS-ADICIONALES.md, en la raíz del repositorio.

"""
Trae fotos de producto de la web del fabricante a `Catalogo de Armas/fotos-fuente/`.

    uv run traer.py listar https://benelli.it/en/arma/vinci-black
    uv run traer.py bajar  115 https://benelli.it/uploads/abc123.png
    uv run traer.py manifiesto procedencia-2026-09-22.json [--carpeta ../accesorios-fuente]
    uv run traer.py hoja procedencia.json        # elegir.html junto al manifiesto
    uv run traer.py comunidad [--local|--remote] [--lista] [--reemplazar] [--carpeta D] [--carpeta-acc D]   # aprobadas (#536)
    uv run traer.py autocheck                    # las promesas de `comunidad`, con asserts

`listar` descarga la pagina, saca TODAS las imagenes candidatas, las mide y las
ordena por tamano: la foto de producto casi siempre es la mas grande y la mas
apaisada. `bajar` guarda una en `fotos-fuente/<id_de_arma>.<ext>`, que es donde
`fotos.py mejor_origen()` la busca.

Por que curl y no la herramienta de fetch: benelli.it y otras devuelven 403 al
user-agent por defecto y 200 a uno de navegador. No se salta ningun muro de pago
ni ninguna autenticacion — es la misma pagina publica que sirve a cualquiera.

`comunidad` es otra cosa: baja de R2 las fotos que Saulo aprobo en el admin (pestana FOTOS) y
anota firma, github, folio y fecha en un `procedencia-comunidad.json` junto a ellas. Las de ARMA
van a `fotos-fuente/<arma_id>.<ext>`; las de ACCESORIO (columna `entidad` = 'accesorio') a
`accesorios-fuente/<id>.<ext>`, la carpeta de `accesorios.py`: los ids de accesorio chocan con los
de arma y no pueden compartir carpeta. Solo LEE (D1 y R2). Por defecto `--local` (lo que levanta
`wrangler pages dev`); lo real exige `--remote` explicito.
"""
import ipaddress, os, tempfile, json, re, socket, subprocess, sys, io
from collections import Counter
from pathlib import Path
from urllib.parse import urljoin, urlparse


# Mismo criterio que PROY en fotos.py: el ancestro con «Catalogo de Armas» (vale desde un worktree).
# Sin esa carpeta (CI, `autocheck`) cae a una junto al repo: nada se escribe hasta que se pide.
REPO = Path(__file__).resolve().parents[4]
_PROY = next((p for p in Path(__file__).resolve().parents if (p / "Catalogo de Armas").is_dir()), REPO)
FUENTE = _PROY / "Catalogo de Armas" / "fotos-fuente"
FUENTE_ACC = _PROY / "Catalogo de Armas" / "accesorios-fuente"     # la de accesorios.py


def _pil():
    """Pillow solo se importa cuando hace falta medir una imagen: `comunidad` y `autocheck`
    corren sin él (en CI no está instalado)."""
    from PIL import Image
    return Image
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
EXT = (".jpg", ".jpeg", ".png", ".webp")
# Cromo de la propia web que nunca es la foto del arma
RUIDO = re.compile(r"(logo|bandierin|flag|icon|sprite|favicon|banner|footer|header|avatar)", re.I)


def _publica(url):
    """(urlparse, ip) si la URL es http(s) y su host resuelve SOLO a IPs públicas."""
    u = urlparse(url)
    if u.scheme not in ("http", "https") or not u.hostname:
        raise ValueError(f"esquema no permitido: {url[:80]}")
    ips = [ipaddress.ip_address(sa[0]) for *_, sa in socket.getaddrinfo(u.hostname, None)]
    for ip in ips:
        if not ip.is_global:
            raise ValueError(f"destino no público ({ip}): {url[:80]}")
    return u, ips[0]


def _curl(url, destino=None, saltos=5):
    # La URL sale de páginas web (manifiestos escritos por agentes): solo http(s), y tras
    # «--» para que una que empiece por «-» no se lea como opción de curl.
    # Y nada que resuelva a la red de casa (router, APOLO, Tailscale): una URL de página
    # web no tiene por qué apuntar ahí. Las redirecciones se siguen aquí y no con -L, para
    # validar cada salto; --resolve fija la IP ya validada (sin re-resolver el DNS).
    cmd = ["curl", "-s", "--compressed", "--max-time", "30", "-A", UA,
           "--proto", "=http,https", "--max-filesize", "60000000",
           "-H", "Accept-Language: en-US,en;q=0.9", "-w", "%{http_code} %{redirect_url}"]
    if destino:
        salida = Path(destino)
    else:
        fd, nombre = tempfile.mkstemp(suffix=".html")
        os.close(fd)                                   # en Windows, abierto no se borra
        salida = Path(nombre)
    try:
        for _ in range(saltos + 1):
            u, ip = _publica(url)
            puerto = u.port or (443 if u.scheme == "https" else 80)
            fija = f"{u.hostname}:{puerto}:{f'[{ip}]' if ip.version == 6 else ip}"
            r = subprocess.run(cmd + ["--resolve", fija, "-o", str(salida), "--", url],
                               capture_output=True, check=True)
            codigo, _, siguiente = r.stdout.decode("utf-8", "replace").partition(" ")
            if codigo.startswith("3") and siguiente.strip():
                url = siguiente.strip()
                continue
            return destino if destino else salida.read_text("utf-8", "replace")
        raise ValueError(f"más de {saltos} redirecciones: {url[:80]}")
    finally:
        if not destino:
            salida.unlink(missing_ok=True)


def listar(url):
    html = _curl(url)
    urls = set()
    for m in re.finditer(r'(?:src|data-src|data-original|href|content)="([^"]+)"', html):
        u = m.group(1)
        if u.lower().split("?")[0].endswith(EXT):
            urls.add(urljoin(url, u))
    for m in re.finditer(r'srcset="([^"]+)"', html):          # el mayor de cada srcset
        for parte in m.group(1).split(","):
            u = parte.strip().split(" ")[0]
            if u.lower().split("?")[0].endswith(EXT):
                urls.add(urljoin(url, u))
    urls = [u for u in urls if not RUIDO.search(urlparse(u).path)]
    if not urls:
        print("ninguna imagen candidata — la pagina las cargara por JS")
        return
    tmp = FUENTE / "_tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    filas = []
    for u in sorted(urls):
        p = tmp / re.sub(r"[^A-Za-z0-9._-]", "_", urlparse(u).path.split("/")[-1])[-60:]
        try:
            _curl(u, p)
            with _pil().open(p) as im:
                w, h = im.size
            filas.append((w * h, w, h, p.stat().st_size // 1024, u))
        except Exception:
            continue
        finally:
            p.unlink(missing_ok=True)
    if not filas:
        print("ninguna descargable")
        return
    print(f"{'px':>12} {'aspecto':>8} {'KB':>6}  url")
    for _, w, h, kb, u in sorted(filas, reverse=True)[:14]:
        print(f"{w:>5}x{h:<6} {w/h:>8.2f} {kb:>6}  {u}")


def bajar(arma_id, url, callado=False):
    """Baja una foto a `fotos-fuente/<id>.<ext>` y devuelve (ruta, ancho, alto).

    Borra los hermanos primero: una pieza, un origen. Bajar una candidata nueva
    con otra extension dejaba las DOS, y `mejor_origen()` se queda con la mas
    grande — que no es el criterio cuando la duda es de contenido y no de pixeles.
    Copiado de `cajas.py bajar`, que ya lo hacia bien.
    """
    FUENTE.mkdir(parents=True, exist_ok=True)
    ext = "." + urlparse(url).path.rsplit(".", 1)[-1].lower().split("?")[0]
    destino = FUENTE / f"{arma_id}{ext if ext in EXT else '.jpg'}"
    for viejo in FUENTE.glob(f"{arma_id}.*"):
        viejo.unlink()
    _curl(url, destino)
    try:
        with _pil().open(destino) as im:
            w, h = im.size
    except Exception:
        destino.unlink(missing_ok=True)      # no era una imagen: HTML de error, 403, captcha
        raise
    if not callado:
        print(f"#{arma_id} <- {w}x{h} {destino.stat().st_size//1024} KB  {destino.name}")
        if min(w, h) < 500:
            print("   OJO: lado menor por debajo de 500 px; el recorte lo dejara aun mas chico")
    return destino, w, h


def manifiesto(ruta, carpeta=None):
    """Baja un manifiesto de procedencia entero y lo deja medido.

    El manifiesto lo escribe quien busco las fotos, con el formato que ya usan los
    `procedencia-g*.json` de accesorios: id, pagina, url_imagen, fuente, estado,
    nota. Aqui se rellenan los dos campos que solo se saben tras bajar —`archivo`
    y `px`— y se degrada a RESUSTITUIR lo que no llegue a 900 px.

    Existe por dos razones que son la misma: nadie va a aprobar 350 descargas de
    una en una, y una foto sin procedencia anotada es una foto que nadie sabe de
    donde salio. Un permiso por tanda, y el registro se escribe solo.

    MIN_LADO no se importa de fotos.py para no arrastrar rembg al venv de este
    script, que solo necesita pillow. Si cambia alli, cambia aqui.
    """
    global FUENTE
    if carpeta:
        FUENTE = Path(carpeta)
    MIN_LADO = 900
    p = Path(ruta)
    regs = json.loads(p.read_text("utf-8"))
    # dos candidatas para la misma pieza -> <id>_1, <id>_2, que es lo que espera
    # accesorios.py; una sola -> <id> a secas, que es lo que espera fotos.py.
    veces = Counter(str(r["id"]) for r in regs if r.get("url_imagen"))
    n = Counter()
    for r in regs:
        if not r.get("url_imagen") or r.get("estado") == "SIN_FOTO":
            continue
        clave = str(r["id"])
        n[clave] += 1
        stem = f"{clave}_{n[clave]}" if veces[clave] > 1 else clave
        try:
            destino, w, h = bajar(stem, r["url_imagen"], callado=True)
        except Exception as e:
            r["estado"] = "SIN_FOTO"
            r["nota"] = f"no se pudo bajar ({type(e).__name__}). " + (r.get("nota") or "")
            print(f"  {stem:10} FALLO  {r['url_imagen'][:70]}")
            continue
        r["archivo"], r["px"] = destino.name, f"{w}x{h}"
        # Se mide el lado MAYOR, no el menor. El recorte centra el arma en un
        # lienzo cuadrado cuyo lado sale del mayor, y es ESE el que compara
        # `fotos.py` contra MIN_LADO. Con el lado menor, un arma apaisada se
        # descartaba por el alto de su encuadre: el 25-sep escondio las cinco
        # Armsan (2000x650, salen a 1200), catorce de Huglu y System Defence, y
        # tres CZ que llevaban el original en disco desde la manana. Aqui solo
        # se filtra lo inservible; el juez de verdad es el semaforo, que mide el
        # lienzo ya recortado.
        if max(w, h) < MIN_LADO:
            r["estado"] = "RESUSTITUIR"
            r["nota"] = f"origen {w}x{h}, por debajo de {MIN_LADO}. " + (r.get("nota") or "")
        print(f"  {stem:10} {r['estado']:12} {w}x{h}  {destino.name}")
    p.write_text(json.dumps(regs, ensure_ascii=False, indent=1), "utf-8")
    print()
    for est, n_ in Counter(r.get("estado") or "?" for r in regs).most_common():
        print(f"  {n_:>4}  {est}")
    print(f"procedencia actualizada: {p}")


def hoja(ruta):
    """`elegir.html` junto al manifiesto: las candidatas de cada arma, para que Saulo
    elija una. Las imágenes se enlazan por `archivo`, relativo a la carpeta del
    manifiesto (la `--carpeta` con la que se corrió `manifiesto`)."""
    from html import escape as e
    p = Path(ruta)
    regs = json.loads(p.read_text("utf-8"))
    grupos = {}
    for r in regs:
        grupos.setdefault(str(r["id"]), []).append(r)
    css = ("body{font-family:system-ui;background:#1e1e1e;color:#eee;margin:16px}h2{color:#ffd54a;margin:28px 0 8px}"
           ".f{display:flex;flex-wrap:wrap;gap:12px}.c{background:#fff;width:300px;padding:8px;color:#222;"
           "border-radius:6px;font-size:13px}.c img{width:100%;height:200px;object-fit:contain;"
           "background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/16px 16px}.c b{font-size:16px}")
    out = [f'<!doctype html><meta charset="utf-8"><title>Candidatas {e(p.parent.name)}</title>'
           f"<style>{css}</style><h1>Candidatas — elige una por arma</h1>"]
    for clave, rs in grupos.items():
        out.append(f"<h2>#{e(clave)} · {e(rs[0].get('nombre', ''))}</h2><div class=\"f\">")
        # `archivo` solo como nombre suelto de la carpeta; `pagina` solo http(s): el
        # manifiesto lo escriben agentes con texto de la web.
        bajadas = [r for r in rs if r.get("archivo") and Path(r["archivo"]).name == r["archivo"]]
        for r in bajadas:
            a = e(r["archivo"])
            pag = r.get("pagina") or ""
            fuente = e(r.get("fuente", ""))
            enlace = f'<a href="{e(pag)}">{fuente}</a>' if urlparse(pag).scheme in ("http", "https") else fuente
            out.append(f'<div class="c"><img src="{a}"><b>{a}</b> · {e(r.get("px", ""))} · {e(r.get("estado", ""))}'
                       f'<br>{enlace}'
                       f'<br><small>{e(r.get("nota", ""))}</small></div>')
        if not bajadas:
            out.append(f'<p>Sin candidata. {e(rs[0].get("nota", ""))}</p>')
        out.append("</div>")
    (p.parent / "elegir.html").write_text("\n".join(out), "utf-8")
    print(f"hoja: {p.parent / 'elegir.html'}  ({len(grupos)} armas)")


# ─────────────────────────────────────────────────────────────────────────────
# Subcomando: comunidad — de la foto aprobada en el admin a `fotos-fuente/` (#536)
# ─────────────────────────────────────────────────────────────────────────────
#
# Lee D1 (`fotos_comunidad`, estado 'aprobada') y R2 (`armado-fotos-comunidad`) con wrangler.
# SOLO LEE: `_wrangler` rechaza todo lo que no sea un SELECT o un `r2 object get`, así que ni
# por error se modifica el bucket ni la tabla. El estado en el admin no cambia: «aprobada»
# quiere decir «lista para el catálogo», no «publicada».

BUCKET = "armado-fotos-comunidad"
BASE_D1 = "armado-en-mexico"
MANIFIESTO_COMUNIDAD = "procedencia-comunidad.json"
_COLS = "id, folio, n, arma_id, firma, github, clave, tipo, bytes, creado, actualizado"
_DONDE = "FROM fotos_comunidad WHERE estado = 'aprobada' AND clave IS NOT NULL ORDER BY creado, n"
SQL_APROBADAS = f"SELECT {_COLS}, entidad {_DONDE}"
# D1 sin la columna `entidad` (scripts/sql/fotos-comunidad-entidad.sql sin aplicar): todo es arma.
SQL_APROBADAS_SIN_ENTIDAD = f"SELECT {_COLS} {_DONDE}"
ENTIDADES = {"arma", "accesorio"}
EXT_POR_TIPO = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}


def _wrangler_cmd():
    """El wrangler que se va a usar: $WRANGLER, el instalado, o npx (la versión 4)."""
    if os.environ.get("WRANGLER"):
        return os.environ["WRANGLER"].split()
    import shutil
    if shutil.which("wrangler"):
        return [shutil.which("wrangler")]
    return [shutil.which("npx") or "npx", "--yes", "wrangler@4"]


def _solo_lectura(args):
    """Lanza ValueError si `args` (lo que va tras `wrangler`) no es una lectura."""
    a = list(args)
    if a[:3] == ["r2", "object", "get"]:
        return
    if a[:2] == ["d1", "execute"] and "--command" in a:
        sql = a[a.index("--command") + 1].strip().rstrip(";")
        if re.match(r"(?is)^select\b", sql) and ";" not in sql and "--file" not in a:
            return
    raise ValueError(f"comunidad solo lee: no se lanza «wrangler {' '.join(a[:3])}…»")


def _wrangler(args):
    """Ejecuta wrangler (solo lecturas) desde la raíz del repo y devuelve su salida."""
    _solo_lectura(args)
    r = subprocess.run(_wrangler_cmd() + list(args), cwd=REPO, capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    if r.returncode != 0:
        raise RuntimeError(f"wrangler {' '.join(args[:3])} falló ({r.returncode}): "
                           f"{(r.stderr or r.stdout).strip()[:400]}")
    return r.stdout


def parsear_d1(salida):
    """Filas de `wrangler d1 execute --json`: una lista de {results: [...], success}. Puede
    venir con líneas de log delante, así que se busca el primer «[» que abre un JSON válido."""
    dec = json.JSONDecoder()
    for m in re.finditer(r"\[", salida):
        try:
            datos, _ = dec.raw_decode(salida[m.start():])
        except ValueError:
            continue
        if isinstance(datos, list) and datos and isinstance(datos[0], dict) and "results" in datos[0]:
            if not all(b.get("success", True) for b in datos):
                raise RuntimeError("D1 respondió success=false")
            return [fila for b in datos for fila in b["results"]]
    raise ValueError("no encuentro el JSON de D1 en la salida de wrangler")


def tipo_real(cabecera):
    """image/jpeg|png|webp según los primeros bytes (la extensión y el tipo de D1 no bastan)."""
    if cabecera[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if cabecera[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if cabecera[:4] == b"RIFF" and cabecera[8:12] == b"WEBP":
        return "image/webp"
    return None


def _leer_manifiesto(ruta):
    return json.loads(ruta.read_text("utf-8")) if ruta.exists() else []


def _aprobadas(wr, base, modo):
    """Filas aprobadas de D1, cada una con su `entidad`. Si D1 aún no tiene la columna, repite la
    consulta sin ella y las marca 'arma' (todo lo de antes era de arma)."""
    try:
        filas = parsear_d1(wr(["d1", "execute", base, modo, "--json", "--command", SQL_APROBADAS]))
    except RuntimeError as e:
        if not re.search(r"no such column:? *entidad", str(e), re.I):
            raise
        print("D1 sin la columna `entidad` (migración pendiente): todas las fotos se tratan como de arma")
        filas = parsear_d1(wr(["d1", "execute", base, modo, "--json", "--command", SQL_APROBADAS_SIN_ENTIDAD]))
    return [dict(f, entidad=f.get("entidad") or "arma") for f in filas]


def comunidad(destino=None, modo="--local", lista=False, reemplazar=False, base=BASE_D1,
              wrangler=None, destino_acc=None):
    """Baja las fotos aprobadas y anota su procedencia: las de arma a `fotos-fuente/<arma_id>.<ext>`
    y las de accesorio a `accesorios-fuente/<id>.<ext>` (cada carpeta con su
    `procedencia-comunidad.json`).

    `modo` es «--local» (el D1 y el R2 de `wrangler pages dev`; por defecto) o «--remote» (los
    reales: hay que pedirlo). `wrangler` es una función `args -> salida` y existe para probar sin
    red. Es idempotente: una foto ya traída (su `foto_id` está en el manifiesto y su archivo en
    disco) se salta. `destino_acc`, si no se da, es `accesorios-fuente` junto a `destino`.
    Devuelve (traidas, saltadas).
    """
    destino = Path(destino) if destino else FUENTE
    destino_acc = Path(destino_acc) if destino_acc else (destino.parent / "accesorios-fuente" if destino != FUENTE else FUENTE_ACC)
    carpetas = {"arma": destino, "accesorio": destino_acc}
    wr = wrangler or _wrangler
    print(f"leyendo D1 y R2 {'REMOTOS (los reales)' if modo == '--remote' else 'LOCALES (wrangler pages dev)'}"
          f" — solo lectura")
    filas = _aprobadas(wr, base, modo)
    regs_de = {e: _leer_manifiesto(c / MANIFIESTO_COMUNIDAD) for e, c in carpetas.items()}
    traidas, saltadas = [], []
    hechas_de = {"arma": [], "accesorio": []}
    print(f"{len(filas)} foto(s) aprobada(s) en D1")
    for f in filas:
        fid, aid, ent = f["id"], int(f["arma_id"]), f["entidad"]
        if ent not in ENTIDADES:
            saltadas.append((fid, "entidad desconocida"))
            print(f"  {fid:16} entidad «{ent}» desconocida: se salta")
            continue
        carpeta, regs = carpetas[ent], regs_de[ent]
        manifiesto = carpeta / MANIFIESTO_COMUNIDAD
        quien = f"{'acc' if ent == 'accesorio' else 'arma'} #{aid}"
        previa = next((r for r in regs if r.get("foto_id") == fid), None)
        if previa and (carpeta / previa["archivo"]).exists():
            saltadas.append((fid, "ya traída"))
            print(f"  {fid:16} {quien}: ya traída ({previa['archivo']})")
            continue
        otros = [q for q in carpeta.glob(f"{aid}.*") if q.name != (previa or {}).get("archivo")] if carpeta.exists() else []
        if otros and not reemplazar:
            saltadas.append((fid, "ya hay otro origen"))
            print(f"  {fid:16} {quien}: ya hay {otros[0].name} en {carpeta.name}/ — no se pisa "
                  f"(--reemplazar si esta es la que vale)")
            continue
        if lista:
            print(f"  {fid:16} {quien}: se traería a {carpeta.name}/ ({f['firma']})")
            continue
        carpeta.mkdir(parents=True, exist_ok=True)
        fd, tmp = tempfile.mkstemp(suffix=".bin")
        os.close(fd)
        tmp = Path(tmp)
        try:
            wr(["r2", "object", "get", f"{BUCKET}/{f['clave']}", "--file", str(tmp), modo])
            datos = tmp.read_bytes()
        except Exception as e:
            saltadas.append((fid, "no se pudo bajar"))
            print(f"  {fid:16} {quien}: NO SE PUDO BAJAR ({e})")
            continue
        finally:
            tmp.unlink(missing_ok=True)
        tipo = tipo_real(datos[:16])
        if tipo is None or len(datos) != int(f["bytes"]):
            saltadas.append((fid, "no cuadra"))
            print(f"  {fid:16} {quien}: NO CUADRA — tipo {tipo}, {len(datos)} bytes (D1 dice {f['bytes']}); se descarta")
            continue
        for viejo in carpeta.glob(f"{aid}.*"):       # una pieza, un origen (con --reemplazar)
            viejo.unlink()
        archivo = f"{aid}{EXT_POR_TIPO[tipo]}"
        (carpeta / archivo).write_bytes(datos)
        px = ""
        try:
            with _pil().open(carpeta / archivo) as im:
                px = f"{im.size[0]}x{im.size[1]}"
        except Exception:
            pass
        reg = {"id": aid, "entidad": ent, "foto_id": fid, "fuente": "comunidad", "estado": "COMUNIDAD",
               "firma": f["firma"], "github": f.get("github") or "", "folio": f["folio"],
               "fecha": str(f.get("actualizado") or f.get("creado") or "")[:10],
               "archivo": archivo, "px": px,
               "nota": "Foto aportada por la comunidad (CC BY-SA 4.0); su crédito sale en la ficha."}
        regs = [r for r in regs if r.get("foto_id") != fid and r.get("id") != aid] + [reg]
        regs_de[ent] = regs
        manifiesto.write_text(json.dumps(regs, ensure_ascii=False, indent=1), "utf-8")
        traidas.append(fid)
        hechas_de[ent].append(aid)
        print(f"  {fid:16} {quien}: traída -> {carpeta.name}/{archivo} {px} (de {f['firma']})")
    print(f"\ntraídas {len(traidas)} · saltadas {len(saltadas)}")
    if hechas_de["arma"]:
        ids = ",".join(map(str, hechas_de["arma"]))
        print(f"armas: fotos.py preparar --solo {ids} → hoja → aplicar --aprobar {ids}")
    if hechas_de["accesorio"]:
        ids = ",".join(map(str, hechas_de["accesorio"]))
        print(f"accesorios: accesorios.py preparar --solo {ids} → hoja → aplicar --aprobar {ids}")
    return traidas, saltadas


def autocheck():
    """Fija con asserts lo que `comunidad` promete: parseo, idempotencia y solo lectura."""
    import shutil
    # 1) solo lectura
    for malo in (["r2", "object", "put", "b/k", "--file", "x"], ["r2", "object", "delete", "b/k"],
                 ["d1", "execute", "bd", "--command", "DELETE FROM fotos_comunidad"],
                 ["d1", "execute", "bd", "--command", "SELECT 1; DROP TABLE fotos_comunidad"],
                 ["d1", "execute", "bd", "--file", "x.sql"], ["pages", "deploy", "out"]):
        try:
            _solo_lectura(malo)
        except ValueError:
            continue
        raise AssertionError(f"debía rechazar {malo}")
    _solo_lectura(["d1", "execute", "bd", "--local", "--json", "--command", SQL_APROBADAS])
    _solo_lectura(["d1", "execute", "bd", "--local", "--json", "--command", SQL_APROBADAS_SIN_ENTIDAD])
    _solo_lectura(["r2", "object", "get", "b/k", "--file", "x", "--local"])
    assert "UPDATE" not in SQL_APROBADAS.upper() and SQL_APROBADAS.lstrip().upper().startswith("SELECT")
    # 2) parseo, con líneas de log delante y detrás (como las deja wrangler)
    fila = {"id": "AMX-AAAAAA-1", "folio": "AMX-AAAAAA", "n": 1, "arma_id": 280, "firma": "Ana",
            "github": "ana-gh", "clave": "280/AMX-AAAAAA-1", "tipo": "image/jpeg", "bytes": 16,
            "creado": "2026-12-07T10:00:00Z", "actualizado": "2026-12-08T09:00:00Z"}
    salida = ("\n ⛅️ wrangler 4.x\n[wrangler:info] Resource location: local\n"
              + json.dumps([{"results": [fila], "success": True, "meta": {}}]) + "\n")
    assert parsear_d1(salida) == [fila]
    assert parsear_d1(json.dumps([{"results": [], "success": True}])) == []
    try:
        parsear_d1("sin json [no es]")
    except ValueError:
        pass
    else:
        raise AssertionError("debía fallar sin JSON de D1")
    # 3) tipo real por bytes mágicos
    assert tipo_real(b"\xff\xd8\xff\xe0" + b"0" * 12) == "image/jpeg"
    assert tipo_real(b"\x89PNG\r\n\x1a\n" + b"0" * 8) == "image/png"
    assert tipo_real(b"RIFF\0\0\0\0WEBPVP8 ") == "image/webp"
    assert tipo_real(b"<html>") is None
    # 4) idempotencia, con un wrangler de mentira
    jpg = b"\xff\xd8\xff\xe0" + b"j" * 12
    llamadas = []

    def falso(args):
        llamadas.append(list(args))
        if args[0] == "d1":
            return "[wrangler:info] x\n" + json.dumps([{"results": [fila], "success": True}])
        Path(args[args.index("--file") + 1]).write_bytes(jpg)
        return ""

    raiz = Path(tempfile.mkdtemp(prefix="comunidad-autocheck-"))
    carpeta, acc = raiz / "fotos-fuente", raiz / "accesorios-fuente"

    def com(*a, **k):                                         # las dos carpetas, dentro de `raiz`
        return comunidad(*a, destino_acc=acc, **k)
    try:
        t, s = com(carpeta, "--local", wrangler=falso)
        assert t == ["AMX-AAAAAA-1"] and not s, (t, s)
        assert (carpeta / "280.jpg").read_bytes() == jpg
        reg = json.loads((carpeta / MANIFIESTO_COMUNIDAD).read_text("utf-8"))
        assert len(reg) == 1 and reg[0]["firma"] == "Ana" and reg[0]["github"] == "ana-gh" \
            and reg[0]["folio"] == "AMX-AAAAAA" and reg[0]["fecha"] == "2026-12-08" and reg[0]["id"] == 280
        assert all("--local" in c and "--remote" not in c for c in llamadas)
        n = len(llamadas)
        t, s = com(carpeta, "--local", wrangler=falso)         # segunda corrida: nada nuevo
        assert t == [] and s == [("AMX-AAAAAA-1", "ya traída")], (t, s)
        assert sum(1 for c in llamadas[n:] if c[0] == "r2") == 0, "no debe volver a bajar la foto"
        assert len(json.loads((carpeta / MANIFIESTO_COMUNIDAD).read_text("utf-8"))) == 1
        # otra foto de la misma arma: no pisa la que está en espera
        otra = dict(fila, id="AMX-BBBBBB-1", folio="AMX-BBBBBB", firma="Beto")
        falso2 = lambda a: json.dumps([{"results": [otra], "success": True}]) if a[0] == "d1" else falso(a)
        t, s = com(carpeta, "--local", wrangler=falso2)
        assert t == [] and s == [("AMX-BBBBBB-1", "ya hay otro origen")], (t, s)
        assert (carpeta / "280.jpg").read_bytes() == jpg
        # tamaño que no cuadra con D1: se descarta y no deja nada
        mala = dict(fila, id="AMX-CCCCCC-1", arma_id=281, bytes=999)
        falso3 = lambda a: json.dumps([{"results": [mala], "success": True}]) if a[0] == "d1" else falso(a)
        t, s = com(carpeta, "--local", wrangler=falso3)
        assert t == [] and s == [("AMX-CCCCCC-1", "no cuadra")] and not list(carpeta.glob("281.*")), (t, s)
        # --lista no baja nada
        nueva = dict(fila, id="AMX-DDDDDD-1", arma_id=282)
        falso4 = lambda a: json.dumps([{"results": [nueva], "success": True}]) if a[0] == "d1" else falso(a)
        com(carpeta, "--local", lista=True, wrangler=falso4)
        assert not list(carpeta.glob("282.*"))
        # 5) ACCESORIO: el 113 de accesorio va a accesorios-fuente/ y NO pisa al arma 113.
        arma113 = dict(fila, id="AMX-EEEEEE-1", folio="AMX-EEEEEE", arma_id=113, firma="Eva", entidad="arma")
        acc113 = dict(fila, id="AMX-FFFFFF-1", folio="AMX-FFFFFF", arma_id=113, firma="Fer", entidad="accesorio")
        falso5 = lambda a: json.dumps([{"results": [arma113, acc113], "success": True}]) if a[0] == "d1" else falso(a)
        t, s = com(carpeta, "--local", wrangler=falso5)
        assert t == ["AMX-EEEEEE-1", "AMX-FFFFFF-1"] and not s, (t, s)
        assert (carpeta / "113.jpg").exists() and (acc / "113.jpg").exists(), "cada una en su carpeta"
        reg_acc = json.loads((acc / MANIFIESTO_COMUNIDAD).read_text("utf-8"))
        assert [(r["id"], r["entidad"], r["firma"]) for r in reg_acc] == [(113, "accesorio", "Fer")], reg_acc
        reg_arma = json.loads((carpeta / MANIFIESTO_COMUNIDAD).read_text("utf-8"))
        assert [r["firma"] for r in reg_arma if r["id"] == 113] == ["Eva"], "el arma 113 no se mezcla con el accesorio"
        t, s = com(carpeta, "--local", wrangler=falso5)
        assert t == [] and sorted(x[1] for x in s) == ["ya traída", "ya traída"], (t, s)
        # 6) D1 sin la columna `entidad` (migración sin aplicar): repite sin ella y todo es arma.
        vista = []

        def sin_columna(a):
            if a[0] == "d1":
                vista.append(a[a.index("--command") + 1])
                if "entidad" in a[a.index("--command") + 1]:
                    raise RuntimeError("wrangler d1 execute falló (1): no such column: entidad")
                return json.dumps([{"results": [dict(fila, id="AMX-GGGGGG-1", folio="AMX-GGGGGG", arma_id=290)],
                                    "success": True}])
            return falso(a)
        t, s = com(carpeta, "--local", wrangler=sin_columna)
        assert vista == [SQL_APROBADAS, SQL_APROBADAS_SIN_ENTIDAD], vista
        assert t == ["AMX-GGGGGG-1"] and (carpeta / "290.jpg").exists() and not (acc / "290.jpg").exists()
        # una entidad que no se conoce no se baja a ninguna carpeta
        rara = dict(fila, id="AMX-HHHHHH-1", folio="AMX-HHHHHH", arma_id=291, entidad="municion")
        falso6 = lambda a: json.dumps([{"results": [rara], "success": True}]) if a[0] == "d1" else falso(a)
        t, s = com(carpeta, "--local", wrangler=falso6)
        assert t == [] and s == [("AMX-HHHHHH-1", "entidad desconocida")], (t, s)
        assert not list(raiz.rglob("291.*"))
    finally:
        shutil.rmtree(raiz, ignore_errors=True)
    print("traer.py comunidad: autocheck OK")


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    if len(sys.argv) >= 2 and sys.argv[1] == "autocheck":
        autocheck()
    elif len(sys.argv) >= 2 and sys.argv[1] == "comunidad":
        if "--local" in sys.argv and "--remote" in sys.argv:
            sys.exit("--local y --remote a la vez no: elige uno")
        modo = "--remote" if "--remote" in sys.argv else "--local"
        carpeta = sys.argv[sys.argv.index("--carpeta") + 1] if "--carpeta" in sys.argv else None
        carpeta_acc = sys.argv[sys.argv.index("--carpeta-acc") + 1] if "--carpeta-acc" in sys.argv else None
        comunidad(carpeta, modo, lista="--lista" in sys.argv, reemplazar="--reemplazar" in sys.argv,
                  destino_acc=carpeta_acc)
    elif len(sys.argv) >= 3 and sys.argv[1] == "listar":
        listar(sys.argv[2])
    elif len(sys.argv) >= 4 and sys.argv[1] == "bajar":
        bajar(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 3 and sys.argv[1] == "manifiesto":
        carpeta = sys.argv[sys.argv.index("--carpeta") + 1] if "--carpeta" in sys.argv else None
        manifiesto(sys.argv[2], carpeta)
    elif len(sys.argv) >= 3 and sys.argv[1] == "hoja":
        hoja(sys.argv[2])
    else:
        sys.exit(__doc__)
