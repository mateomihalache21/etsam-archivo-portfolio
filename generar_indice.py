#!/usr/bin/env python3
"""Generate the ETSAM portfolio file index."""

from __future__ import annotations

import re
import os
import unicodedata
from pathlib import Path
from urllib.parse import quote, unquote


ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "docs" / "INDICE_ARCHIVOS.md"

PDF_EXTENSIONS = {".pdf"}
IMAGE_EXTENSIONS = {
    ".bmp",
    ".gif",
    ".jpeg",
    ".jpg",
    ".png",
    ".svg",
    ".tif",
    ".tiff",
    ".webp",
}
CATALOG_EXTENSIONS = PDF_EXTENSIONS | IMAGE_EXTENSIONS

START_MARKER = "<!-- INICIO_INDICE_GENERADO -->"
END_MARKER = "<!-- FIN_INDICE_GENERADO -->"
LINK_RE = re.compile(r"\[([^\]]*)\]\(([^)]+)\)")


def normalizar(texto: str) -> str:
    texto = unicodedata.normalize("NFKD", texto)
    texto = "".join(caracter for caracter in texto if not unicodedata.combining(caracter))
    return texto.casefold()


def codigo_metadata(relative_path: str) -> str:
    nombre = normalizar(Path(relative_path).name)

    if "tc1" in nombre:
        return "TC1"
    if "tc2" in nombre:
        return "TC2"
    if "p3_entrega" in nombre or "nebulosa" in nombre or "riviera" in nombre:
        return "P3-RIV"
    if "ef.pdf" in nombre or "laberinto" in nombre or "anexo" in nombre:
        return "P2-EF-LV"
    if "proyectos 4" in nombre or "proyectos-4" in nombre or "proyectos_4" in nombre or "teleferico" in nombre:
        return "P4-TEL"
    if "olot" in nombre or "amoldarse" in nombre or "a5" in nombre or "aiiiii" in nombre:
        return "P5-OLO"
    if "curutchet" in nombre or "ibere" in nombre or "biblioteca" in nombre or "a1-an" in nombre:
        return "AA"
    if "puerta" in nombre or "urbanismo" in nombre:
        return "URB"
    if "guadalix" in nombre or "cym" in nombre:
        return "CYM-EQ17"
    return "SIN-COD / Revisar"


def ruta_link(relative_path: str, output: Path) -> str:
    destino = (ROOT / Path(relative_path)).resolve()
    valor = Path(os.path.relpath(destino, output.parent.resolve())).as_posix()
    return quote(valor, safe="/")


def ruta_destino(relativo: str, output: Path) -> Path:
    destino = unquote(relativo)
    if destino.startswith("/"):
        return Path(destino)
    return (output.parent / destino).resolve()


def anotacion_existente(linea: str, match: re.Match[str]) -> str:
    partes = [parte.strip() for parte in linea.strip().strip("|").split("|")]
    for indice, parte in enumerate(partes):
        if match.group(0) in parte:
            notas = partes[indice + 1 :]
            if notas:
                return " ".join(nota for nota in notas if nota)
    resto = linea.strip()[match.end():].strip()
    resto = re.sub(r"^(?:-|:|—|–)\s*", "", resto).strip().strip("|").strip()
    return resto


def leer_anotaciones(output: Path) -> tuple[dict[str, str], list[str]]:
    if not output.exists():
        return {}, []

    texto = output.read_text(encoding="utf-8")
    anotaciones: dict[str, str] = {}
    manual_lines: list[str] = []

    if START_MARKER in texto and END_MARKER in texto:
        contenido_a_revisar = texto
    else:
        contenido_a_revisar = texto

    catalog_paths: set[Path] = set()
    for archivo in ROOT.rglob("*"):
        if archivo.is_file() and archivo.suffix.casefold() in CATALOG_EXTENSIONS:
            catalog_paths.add(archivo.resolve())

    for linea in contenido_a_revisar.splitlines():
        linea_limpia = linea.strip()
        if (
            linea_limpia.casefold() == "# índice de archivos"
            or re.fullmatch(r"\|\s*:?-+:?\s*\|\s*:?-+:?\s*\|\s*:?-+:?\s*\|", linea_limpia)
            or re.fullmatch(r"\|\s*código\s*\|\s*archivo\s*\|\s*notas\s*\|", linea_limpia, re.IGNORECASE)
        ):
            continue
        coincidencias = list(LINK_RE.finditer(linea))
        if not coincidencias:
            manual_lines.append(linea)
            continue

        conservada = False
        for coincidencia in coincidencias:
            destino = ruta_destino(coincidencia.group(2), output)
            if destino in catalog_paths:
                nota = anotacion_existente(linea, coincidencia)
                if nota:
                    try:
                        relative = destino.relative_to(ROOT).as_posix()
                        anotaciones[relative] = nota
                    except ValueError:
                        pass
            else:
                conservada = True
        if conservada:
            manual_lines.append(linea)

    if START_MARKER in texto and END_MARKER in texto:
        inicio = texto.index(START_MARKER)
        fin = texto.index(END_MARKER, inicio) + len(END_MARKER)
        manual = texto[:inicio].rstrip() + ("\n" if texto[:inicio].strip() else "")
        manual += texto[fin:].lstrip("\r\n")
        manual_lines = manual.strip("\n").splitlines() if manual.strip() else []

    return anotaciones, manual_lines


def generar_indice(root: Path = ROOT, output: Path = OUTPUT) -> str:
    global ROOT
    raiz_anterior = ROOT
    ROOT = root.resolve()
    try:
        output = output.resolve()
        archivos = sorted(
            (
                archivo
                for archivo in ROOT.rglob("*")
                if archivo.is_file()
                and archivo.suffix.casefold() in CATALOG_EXTENSIONS
                and ".git" not in archivo.parts
                and "docs" not in archivo.relative_to(ROOT).parts[:1]
            ),
            key=lambda archivo: archivo.relative_to(ROOT).as_posix().casefold(),
        )

        anotaciones, manual_lines = leer_anotaciones(output)
        filas: list[str] = []
        for archivo in archivos:
            relativo = archivo.relative_to(ROOT).as_posix()
            codigo = codigo_metadata(relativo)
            link = ruta_link(relativo, output)
            texto = archivo.name
            texto_enlace = texto.replace("\\", "\\\\").replace("|", "\\|").replace("]", "\\]")
            nota = anotaciones.get(relativo, "").replace("|", "\\|")
            filas.append(
                f"| `{codigo}` | [{texto_enlace}]({link}) | {nota} |"
            )

        linea_generada = "\n".join(filas)
        bloque = (
            f"{START_MARKER}\n"
            "# Índice de archivos\n\n"
            "| Código | Archivo | Notas |\n"
            "|---|---|---|\n"
            f"{linea_generada}\n"
            f"{END_MARKER}"
        )

        if output.exists():
            texto_existente = output.read_text(encoding="utf-8")
            if START_MARKER in texto_existente and END_MARKER in texto_existente:
                inicio = texto_existente.index(START_MARKER)
                fin = texto_existente.index(END_MARKER, inicio) + len(END_MARKER)
                prefijo = texto_existente[:inicio].rstrip()
                sufijo = texto_existente[fin:].strip("\r\n")
                partes = [parte for parte in (prefijo, bloque, sufijo) if parte]
                contenido = "\n\n".join(partes) + "\n"
            else:
                notas = "\n".join(line for line in manual_lines if line.strip()).strip()
                partes = [parte for parte in (notas, bloque) if parte]
                contenido = "\n\n".join(partes) + "\n"
        else:
            contenido = bloque + "\n"

        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(contenido, encoding="utf-8")
        return contenido
    finally:
        ROOT = raiz_anterior


def main() -> None:
    generar_indice()


if __name__ == "__main__":
    main()
