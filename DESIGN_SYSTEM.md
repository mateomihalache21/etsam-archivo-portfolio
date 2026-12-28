# Sistema de diseño — Archivo ETSAM

## Concepto

El sistema utiliza una superficie tipo papel técnico, tinta grafito y una jerarquía editorial modular inspirada en catálogos arquitectónicos. La composición alterna fichas asimétricas, marcos de lámina, numeración sobria y cuadrículas de línea fina. No hay sombras difusas ni gradientes cromáticos decorativos.

## Tokens base

```css
--paper: #f6f4ef;
--paper-2: #ece9df;
--ink: #161616;
--slate: #6b6b65;
--hairline: #aaa79e;
--sans: "Helvetica Neue", Helvetica, Arial, sans-serif;
--mono: "IBM Plex Mono", "Roboto Mono", Consolas, monospace;
--gutter: clamp(18px, 3vw, 52px);
```

## Paleta por código

| Código | Acento | Tintado |
|---|---|---|
| P2-EF-LV | Terracota `#9A4E35` | `#E7CFC2` |
| P3-RIV | Óxido `#A45A3C` | `#E9D3C5` |
| P4-TEL | Terracota cálida `#B56A43` | `#EED7C4` |
| P5-OLO | Verde bosque `#385845` | `#CBD8CA` |
| AA | Ocre `#B08A35` | `#E7DDAF` |
| URB | Azul cobalto `#315A78` | `#C8D6DE` |
| CYM-EQ17 | Azul cobalto `#315A78` | `#C8D6DE` |
| TC1 | Carbón `#30312F` | Plata `#D9D9D4` |
| TC2 | Carbón claro `#5F625D` | Plata `#E1E1DC` |
| SIN-COD / Revisar | Gris `#7A796F` | `#DEDDD6` |

Los valores se aplican mediante `--accent` y `--tint`. El tinte puede ocupar una zona de ficha o su fondo completo; el acento se reserva a código, regla y estado. No se usa texto blanco sobre tintes claros sin contraste suficiente.

## Tipografía

- Sans limpia para títulos, nombres de archivo, curso y controles.
- Monoespaciada técnica para códigos, formato, numeración y metadatos.
- Numerales tabulares mediante `font-variant-numeric: tabular-nums`.
- Títulos con interlineado cerrado y lectura editorial.
- Campo ausente: “No listado/listada”.

## Retícula editorial

La portada usa una portada numerada y una portada circular como índice. Los registros se presentan como spreads completos, no como filas CRUD:

- Portada abierta con gran número y bloque de lámina.
- Spread inverso con plano a la izquierda y texto a la derecha.
- Spread alterno con la lámina desplazada y el dato marcado por código.

Las líneas estructurales tienen 1 px. Los márgenes laterales utilizan `--margin`. En tablet el spread se apila en 2 columnas y en móvil en una columna editorial.

## Marcos y tramas

Los marcos pueden usar:

- Trama radial de puntos CSS para miniaturas conceptuales.
- Líneas y cruces geométricas en el área de detalle.
- Franjas y barras verticales derivadas de `--accent`.
- Recortes poligonales sutiles en una de cada cuatro fichas.

Ninguna trama debe cubrir el título, el código o el enlace original.

## Imágenes y PDF

- Solo una imagen registrada en el índice puede mostrarse como miniatura: su enlace relativo debe resolver a un archivo existente.
- Si falla la carga de una imagen, se reemplaza por un estado conceptual claro y el enlace original permanece visible.
- Un PDF nunca usa contenido inventado como miniatura. Se muestra como una lámina conceptual con formato, nombre de archivo y enlace directo al original.
- Los enlaces relativos se construyen desde `portfolio/` hacia `docs/` y después se resuelven conforme al índice.
- No se crean títulos, escalas, fechas, cursos o resúmenes no presentes en las fuentes.

## Estados de revisión

`SIN-COD / Revisar` muestra una etiqueta visible y conserva el acceso al archivo. Los PDF pesados o sin miniatura exportada no están inhabilitados; presentan el estado conceptual y la acción “Abrir original”.
