#!/usr/bin/env python3
"""Render first-page portfolio covers from the manual project manifest."""

from __future__ import annotations

import json
import re
from pathlib import Path, PurePosixPath

import pymupdf


ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "docs" / "proyectos_meta.json"
ASSETS = ROOT / "portfolio" / "assets"
MAX_EDGE = 1400


def nombre_portada(relative_path: str) -> str:
    stem = PurePosixPath(relative_path).with_suffix("").as_posix().replace("/", "--")
    return re.sub(r"[^\w.-]+", "-", stem, flags=re.UNICODE).strip("-.") + ".png"


def renderizar_recorte(
    source: Path,
    destination: Path,
    page_index: int,
    crop_box: list[float],
) -> None:
    with pymupdf.open(source) as document:
        if page_index < 0 or page_index >= document.page_count:
            raise ValueError(f"Índice de página fuera de rango para {source}: {page_index}")
        page = document.load_page(page_index)
        clip = pymupdf.Rect(crop_box)
        if clip.is_empty or not page.rect.contains(clip):
            raise ValueError(f"crop_box debe quedar dentro de la página en {source}: {crop_box}")
        edge = max(clip.width, clip.height)
        scale = min(1.5, MAX_EDGE / edge) if edge else 1
        pixmap = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), clip=clip, alpha=False)
        pixmap.save(destination)


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    projects = manifest["proyectos"]
    ASSETS.mkdir(parents=True, exist_ok=True)
    rendered = 0

    for relative_path, metadata in projects.items():
        metadata.setdefault("page", None)
        metadata.setdefault("crop_box", None)
        page_index = metadata.get("page")
        crop_box = metadata.get("crop_box")
        if page_index is None and crop_box is None:
            continue
        if (
            not isinstance(page_index, int)
            or isinstance(page_index, bool)
            or not isinstance(crop_box, list)
            or len(crop_box) != 4
            or not all(isinstance(value, (int, float)) for value in crop_box)
        ):
            raise ValueError(f"page y crop_box deben configurarse juntos para {relative_path}.")

        source = ROOT / Path(relative_path)
        destination = ASSETS / nombre_portada(relative_path)
        renderizar_recorte(source, destination, page_index, crop_box)
        metadata["portada_img"] = destination.relative_to(ROOT).as_posix()
        rendered += 1

    MANIFEST.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Recortes actualizados: {rendered}")


if __name__ == "__main__":
    main()
