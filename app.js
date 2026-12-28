const catalog = document.querySelector("#catalog");
const count = document.querySelector("#record-count");
const filters = document.querySelector("#filters");
const modeEyebrow = document.querySelector("#mode-eyebrow");
const modeTitle = document.querySelector("#mode-title");
const archiveScreen = document.querySelector("#archive-screen");
const detailView = document.querySelector("#detail-view");
const detailContent = document.querySelector("#detail-content");
const detailPagination = document.querySelector("#detail-pagination");
const imageLightbox = document.querySelector("#image-lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCaption = document.querySelector("#lightbox-caption");
const lightboxPrevious = document.querySelector("#lightbox-prev");
const lightboxNext = document.querySelector("#lightbox-next");
const repositoryBaseUrl = new URL("../", import.meta.url);
const metadataUrls = [
  new URL("proyectos_meta.json", repositoryBaseUrl),
  new URL("docs/proyectos_meta.json", repositoryBaseUrl),
];
const indexUrls = [
  new URL("INDICE_ARCHIVOS.md", repositoryBaseUrl),
  new URL("docs/INDICE_ARCHIVOS.md", repositoryBaseUrl),
];

const codeMetadata = {
  "P2-EF-LV": { course: "Proyectos II / Ud. Maruri", discipline: "Proyectos" },
  "P3-RIV": { course: "Proyectos 3 / Ud. Arroyo-Pemjean", discipline: "Proyectos" },
  "P4-TEL": { course: "Proyectos 4 / Aula Garrido", discipline: "Proyectos" },
  "P5-OLO": { course: "Proyectos 5 / Ud. Maroto", discipline: "Proyectos" },
  AA: { course: "Análisis de la Arquitectura", discipline: "Análisis" },
  URB: { course: "Ciudad y Urbanismo", discipline: "Urbanismo" },
  "CYM-EQ17": { course: "La Ciudad y el Medio", discipline: "Urbanismo" },
  TC1: { course: "Madrid Histórico", discipline: "Historia/Teoría" },
  TC2: { course: "Madrid Histórico", discipline: "Historia/Teoría" },
};

const codePalette = {
  "P2-EF-LV": { accent: "#804255", tint: "#F2E7E9" },
  "P3-RIV": { accent: "#6C4558", tint: "#F0E8EB" },
  "P4-TEL": { accent: "#915267", tint: "#F4E7E9" },
  "P5-OLO": { accent: "#984A5D", tint: "#F2E7E9" },
  AA: { accent: "#733F51", tint: "#F2E7E9" },
  URB: { accent: "#70535D", tint: "#F1E8EA" },
  "CYM-EQ17": { accent: "#604851", tint: "#EDE7E8" },
  TC1: { accent: "#73515B", tint: "#F0E8EB" },
  TC2: { accent: "#8C4D60", tint: "#F3E7E9" },
  "SIN-COD": { accent: "#493D41", tint: "#EFE9EA" },
};

const disciplineIdentities = {
  Proyectos: {
    slug: "proyectos",
    accent: "#984A5D",
    tint: "#F2E7E9",
    mark: `<path d="M9 40V8h30M18 40V18h21M9 18h9M18 29h21M29 18v22"/>`,
  },
  Urbanismo: {
    slug: "urbanismo",
    accent: "#70535D",
    tint: "#F1E8EA",
    mark: `<path d="M8 10h32M8 20h32M8 30h32M8 40h32M10 8v32M20 8v32M30 8v32M40 8v32"/><rect x="21" y="21" width="8" height="8" fill="currentColor" stroke="none"/>`,
  },
  "Historia/Teoría": {
    slug: "historia-teoria",
    accent: "#73515B",
    tint: "#F0E8EB",
    mark: `<path d="M9 40V27a15 15 0 0 1 15-15M24 12a15 15 0 0 1 15 15v13M7 25h34M13 22v6M35 22v6"/>`,
  },
  Análisis: {
    slug: "analisis",
    accent: "#804255",
    tint: "#F2E7E9",
    mark: `<path d="M9 10h30M9 20h30M9 30h30M9 40h30M10 9v30M20 9v30M30 9v30M40 9v30M13 34l9-10 6 3 8-12m-5 0h5v5"/>`,
  },
  default: {
    slug: "archivo",
    accent: "#493D41",
    tint: "#EFE9EA",
    mark: `<path d="M9 12h30M9 24h30M9 36h30M12 9v30M24 9v30M36 9v30"/>`,
  },
};

const disciplinePalette = Object.fromEntries(
  Object.entries(disciplineIdentities)
    .filter(([name]) => name !== "default")
    .map(([name, identity]) => [name, identity]),
);

const archiveSections = [
  {
    key: "proyectos",
    title: "Proyectos",
    matches: (record) => record.discipline === "Proyectos",
    identity: "Proyectos",
    subsections: [
      {
        key: "proyectos-5-olot",
        title: "Proyectos 5 — Olot",
        matches: (record) => record.code === "P5-OLO"
          || (/proyectos (?:v|5)\b/i.test(record.course) && /maroto/i.test(record.course)),
      },
    ],
  },
  {
    key: "analisis",
    title: "Análisis",
    matches: (record) => record.discipline === "Análisis",
    identity: "Análisis",
  },
  {
    key: "urbanismo",
    title: "Urbanismo",
    matches: (record) => record.discipline === "Urbanismo",
    identity: "Urbanismo",
    subsections: [
      {
        key: "ciudad-medio",
        title: "Ciudad y medio",
        matches: (record) => record.course === "La Ciudad y el Medio",
        rank: (record) => {
          const filename = record.filename.toLocaleLowerCase("es");
          const workshopPart = filename.match(/taller i \(parte ([1-3])\)/i);
          if (workshopPart) return Number(workshopPart[1]);
          if (/taller 2.*an[aá]lisis urbanos/i.test(filename)) return 4;
          if (/taller 2.*paneles completos/i.test(filename)) return 5;
          return Number.POSITIVE_INFINITY;
        },
      },
      {
        key: "urbanismo-ciudad",
        title: "Urbanismo",
        matches: (record) => record.course === "Ciudad y Urbanismo",
      },
    ],
  },
  {
    key: "otras-cosas",
    title: "Otras cosas",
    matches: (record) => record.discipline === "Otros documentos y publicaciones",
    identity: "Historia/Teoría",
  },
];

let records = [];
let activeFilter = "todos";
let loadError = "";
let activeGallery = [];
let activeGalleryIndex = 0;
let touchStartX = 0;
let activeScreen = null;
let routeTransitionId = 0;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const transitionEasing = "cubic-bezier(0.76, 0, 0.24, 1)";
const imageMaxWidths = {
  card: { wide: "820px", landscape: "680px", square: "560px", portrait: "460px" },
  gallery: { wide: "1120px", landscape: "900px", square: "720px", portrait: "560px" },
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatInlineMarkup(value) {
  return escapeHtml(value).replace(
    /\*\*([\s\S]+?)\*\*|\*([^*]+?)\*|\+\+([\s\S]+?)\+\+/g,
    (match, boldText, singleBoldText, accentText) => boldText !== undefined || singleBoldText !== undefined
      ? `<strong>${boldText ?? singleBoldText}</strong>`
      : `<span class="u-accent">${accentText}</span>`,
  );
}

function plainText(value) {
  return String(value).replace(
    /\*\*([\s\S]+?)\*\*|\*([^*]+?)\*|\+\+([\s\S]+?)\+\+/g,
    "$1$2$3",
  );
}

function dateSortValue(value) {
  if (typeof value !== "string" || !value.trim()) return Number.POSITIVE_INFINITY;
  const date = value.trim();
  const season = date.match(/^(primavera|verano|otoño|otono|invierno)\s+(\d{4})$/i);
  if (season) {
    const month = {
      invierno: 1,
      primavera: 3,
      verano: 6,
      otoño: 9,
      otono: 9,
    }[season[1].toLocaleLowerCase("es")];
    return Number(season[2]) * 100 + month;
  }

  const yearMonth = date.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
  if (yearMonth) return Number(yearMonth[1]) * 100 + Number(yearMonth[2]);
  if (/^\d{4}$/.test(date)) return Number(date) * 100;
  return Number.POSITIVE_INFINITY;
}

function compareChronologically(recordA, recordB) {
  const dateA = dateSortValue(recordA.date);
  const dateB = dateSortValue(recordB.date);
  if (dateA !== dateB) return dateA < dateB ? -1 : 1;
  if (Number.isInteger(recordA.order) && Number.isInteger(recordB.order) && recordA.order !== recordB.order) {
    return recordA.order - recordB.order;
  }
  return recordA.sourcePath.localeCompare(recordB.sourcePath, "es", { sensitivity: "base" })
    || recordA.sourcePath.localeCompare(recordB.sourcePath);
}

function formatDate(value) {
  if (typeof value !== "string" || !value.trim()) return "Fecha por determinar";
  const date = value.trim();
  const yearMonth = date.match(/^(\d{4})-(\d{2})$/);
  if (!yearMonth) return date;
  const year = Number(yearMonth[1]);
  const month = Number(yearMonth[2]);
  if (month < 1 || month > 12) return date;
  return new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

function cleanCode(value) {
  return value.replaceAll("`", "").trim();
}

function normalizeRepositoryPath(path) {
  if (typeof path !== "string" || !path.trim()) {
    throw new Error("La ruta del archivo está vacía o no es texto.");
  }

  const segments = path.trim().replaceAll("\\", "/").replace(/^\.\/+/, "").split("/");
  if (segments.some((segment) => !segment || segment === "." || segment === "..")) {
    throw new Error(`Ruta relativa no válida: ${path}`);
  }
  return segments.join("/");
}

function normalizeAssetPath(path) {
  if (typeof path !== "string" || !path.trim()) return "";

  const normalized = path.trim().replaceAll("\\", "/").replace(/^\.\/+/, "");
  const assetMarker = "portfolio/assets/";
  const markerIndex = normalized.lastIndexOf(assetMarker);
  if (markerIndex >= 0) return normalized.slice(markerIndex);
  if (normalized.startsWith("assets/")) return `portfolio/${normalized}`;
  if (!normalized.includes("/") && /\.(avif|bmp|gif|jpe?g|png|svg|tiff?|webp)$/i.test(normalized)) {
    return `portfolio/assets/${normalized}`;
  }
  return "";
}

function rootFileUrl(path) {
  const normalizedPath = normalizeRepositoryPath(path);
  return new URL(normalizedPath.split("/").map(encodeURIComponent).join("/"), repositoryBaseUrl).href;
}

async function fetchFirstAvailable(urls, options) {
  const failures = [];

  for (const url of urls) {
    try {
      const response = await fetch(url, options);
      if (response.ok) return response;
      failures.push(`${url.href}: HTTP ${response.status}`);
    } catch (error) {
      failures.push(`${url.href}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  throw new Error(failures.join("; "));
}

function paletteFor(code, discipline) {
  return code.startsWith("SIN-COD")
    ? codePalette["SIN-COD"]
    : codePalette[code] ?? disciplinePalette[discipline] ?? codePalette["SIN-COD"];
}

function disciplineIdentity(discipline) {
  if (disciplineIdentities[discipline]) return disciplineIdentities[discipline];
  if (/^proyectos\b/i.test(discipline)) return disciplineIdentities.Proyectos;
  if (/historia|teor[ií]a|publicaciones/i.test(discipline)) return disciplineIdentities["Historia/Teoría"];
  return disciplineIdentities.default;
}

function disciplineMarkMarkup(discipline, className = "discipline-mark") {
  const identity = disciplineIdentity(discipline);
  return `<svg class="${className}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${identity.mark}</svg>`;
}

function setImageOrientation(image, target) {
  const measure = () => {
    if (!image.naturalWidth || !image.naturalHeight) return;

    const ratio = image.naturalWidth / image.naturalHeight;
    const orientation = ratio >= 1.85
      ? "wide"
      : ratio >= 1.15
        ? "landscape"
        : ratio <= 0.78
          ? "portrait"
          : "square";
    target.classList.remove("is-wide", "is-landscape", "is-square", "is-portrait");
    target.classList.add(`is-${orientation}`);
    target.dataset.ratio = ratio.toFixed(3);
    const imageSet = target.classList.contains("gallery-item") ? imageMaxWidths.gallery : imageMaxWidths.card;
    target.style.setProperty("--image-max-width", imageSet[orientation]);
  };

  if (image.complete) {
    measure();
  } else {
    image.addEventListener("load", measure, { once: true });
  }
}

function projectId(index) {
  return `obra-${String(index + 1).padStart(2, "0")}`;
}

function metadataEntries(manifest) {
  if (!manifest || typeof manifest !== "object") {
    throw new Error("El JSON del catálogo debe contener un objeto o un array.");
  }

  const projects = Array.isArray(manifest)
    ? manifest
    : manifest.proyectos ?? manifest.projects;

  if (Array.isArray(projects)) {
    return projects.map((metadata, index) => {
      if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
        throw new Error(`Metadatos no válidos en la posición ${index}.`);
      }
      const path = metadata.archivo ?? metadata.sourcePath ?? metadata.ruta ?? metadata.path;
      return [normalizeRepositoryPath(path), metadata];
    });
  }

  if (projects && typeof projects === "object") {
    return Object.entries(projects).map(([path, metadata]) => [
      normalizeRepositoryPath(path),
      metadata,
    ]);
  }

  throw new Error("No se encontró una colección de proyectos en el JSON.");
}

function parseMetadata(manifest) {
  const entries = metadataEntries(manifest);
  if (!entries.length) throw new Error("El JSON del catálogo no contiene proyectos.");

  return entries
    .sort(([pathA], [pathB]) =>
      pathA.localeCompare(pathB, "es", { sensitivity: "base" }) || pathA.localeCompare(pathB),
    )
    .map(([sourcePath, metadata]) => {
      const path = normalizeRepositoryPath(sourcePath);
      if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
        throw new Error(`Metadatos no válidos para ${path}.`);
      }

      const filename = path.split("/").pop();
      const code = metadata.codigo || "SIN-COD / Revisar";
      const discipline = metadata.disciplina || "Sin clasificar";
      const sectionMetadata = manifest.secciones?.[discipline];
      const palette = paletteFor(code, discipline);
      const isPdf = /\.pdf$/i.test(filename);
      const isImage = /\.(avif|bmp|gif|jpe?g|png|svg|tiff?|webp)$/i.test(filename);
      if (!isPdf && !isImage) throw new Error(`Tipo de archivo no catalogable: ${path}.`);

      const gallery = Array.isArray(metadata.galeria)
        ? metadata.galeria
          .map(normalizeAssetPath)
          .filter(Boolean)
          .map(rootFileUrl)
        : [];
      const coverPath = normalizeAssetPath(
        metadata.portada_img ?? metadata.portada ?? metadata.cover_image ?? metadata.cover,
      );

      return {
        code,
        course: metadata.curso || "Curso no indicado",
        date: typeof metadata.fecha === "string" ? metadata.fecha : "",
        order: Number.isInteger(metadata.orden) ? metadata.orden : null,
        discipline,
        filename,
        sourcePath: path,
        href: rootFileUrl(path),
        title: metadata.titulo || metadata.titulo_tecnico || metadata.curso || "Proyecto académico",
        note: typeof metadata.nota === "string"
          ? metadata.nota
          : typeof metadata.nota_editorial === "string" ? metadata.nota_editorial : "",
        sectionNote: typeof metadata.nota_seccion === "string"
          ? metadata.nota_seccion
          : typeof sectionMetadata?.nota === "string" ? sectionMetadata.nota : "",
        summary: metadata.resumen && !/^pendiente\b/i.test(metadata.resumen)
          ? metadata.resumen
          : "",
        coverUrl: coverPath ? rootFileUrl(coverPath) : "",
        gallery,
        isPdf,
        documentAvailable: null,
        accent: palette.accent,
        tint: palette.tint,
      };
    })
    .map((record, index) => ({ ...record, id: projectId(index) }));
}

function parseIndex(markdown) {
  const found = [];

  for (const line of markdown.split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) continue;

    const cells = line
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((cell) => cell.trim());

    if (cells.length < 2 || /^[-: ]+$/.test(cells.join("")) || /^código$/i.test(cells[0])) continue;

    const code = cleanCode(cells[0]);
    const linkMatch = cells[1].match(/\[([^\]]*)\]\(([^)]+)\)/);
    if (!linkMatch) continue;

    const filename = linkMatch[1];
    const indexLink = linkMatch[2].trim().replace(/^</, "").replace(/>$/, "");
    const sourcePath = normalizeRepositoryPath(
      decodeURIComponent(indexLink).replace(/^(?:\.\.\/)+/, ""),
    );
    const meta = codeMetadata[code] ?? {};
    const discipline = meta.discipline ?? "No listada";
    const palette = paletteFor(code, discipline);
    const isPdf = /\.pdf$/i.test(filename);
    const isImage = /\.(avif|bmp|gif|jpe?g|png|svg|tiff?|webp)$/i.test(filename);
    if (!isPdf && !isImage) continue;

    found.push({
      code,
      course: meta.course ?? "No listado",
      date: "",
      discipline,
      filename,
      href: rootFileUrl(sourcePath),
      title: meta.course || (code.startsWith("SIN-COD") ? "Proyecto académico" : code),
      note: "",
      sectionNote: "",
      summary: "",
      coverUrl: isImage ? rootFileUrl(sourcePath) : "",
      gallery: [],
      isPdf,
      accent: palette.accent,
      tint: palette.tint,
      sourcePath,
    });
  }

  return found
    .sort((a, b) =>
      a.sourcePath.localeCompare(b.sourcePath, "es", { sensitivity: "base" })
      || a.sourcePath.localeCompare(b.sourcePath),
    )
    .map((record, index) => ({ ...record, id: projectId(index) }));
}

function buildFilters() {
  filters.replaceChildren();
  const options = [{ key: "todos", title: "Todo el archivo" }, ...archiveSections.map(({ key, title }) => ({ key, title }))];
  for (const { key, title } of options) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `filter${key === activeFilter ? " is-active" : ""}`;
    button.dataset.filter = key;
    button.setAttribute("aria-pressed", key === activeFilter ? "true" : "false");
    if (key !== "todos") {
      const section = archiveSections.find((item) => item.key === key);
      const identity = disciplineIdentity(section.identity);
      button.style.setProperty("--accent", identity.accent);
      button.append(document.createRange().createContextualFragment(
        disciplineMarkMarkup(section.identity, "discipline-mark filter-mark"),
      ));
    }
    const label = document.createElement("span");
    label.textContent = title;
    button.append(label);
    filters.append(button);
  }
}

function recordsForSection(section) {
  return records.filter(section.matches).sort((a, b) => {
    if (section.rank) {
      const rankA = section.rank(a);
      const rankB = section.rank(b);
      if (rankA !== rankB) return rankA - rankB;
    }
    return compareChronologically(a, b);
  });
}

function documentActionMarkup(record) {
  if (record.documentAvailable === false) {
    return `<span class="document-action is-unavailable" data-document-id="${record.id}" aria-live="polite">Documento aún no disponible</span>`;
  }
  if (record.documentAvailable === null) {
    return `<span class="document-action is-checking" data-document-id="${record.id}" aria-live="polite">Comprobando documento…</span>`;
  }
  const label = record.documentAvailable === "unverified"
    ? "Abrir archivo ↗"
    : record.isPdf ? "Abrir PDF ↗" : "Abrir imagen ↗";
  return `<a class="document-action" data-document-id="${record.id}" href="${escapeHtml(record.href)}" target="_blank" rel="noreferrer noopener">${label}</a>`;
}

function visibleRecords() {
  if (activeFilter === "todos") return records;
  const section = archiveSections.find((item) => item.key === activeFilter);
  return section ? records.filter(section.matches) : [];
}

function projectSpread(record, index) {
  const spread = document.createElement("article");
  spread.className = "project-spread";
  spread.dataset.offset = index % 2 === 0 ? "left" : "right";
  spread.style.setProperty("--accent", record.accent);
  spread.style.setProperty("--tint", record.tint);

  const displayCode = record.code.startsWith("SIN-COD") ? record.discipline : record.code;
  const description = [record.summary, record.note].filter((value) => value.trim()).join("\n\n");
  const note = description.trim()
    ? `<div class="spread-note" data-note="${escapeHtml(description)}"><span>DESCRIPCIÓN</span><p>${formatInlineMarkup(description)}</p></div>`
    : "";
  spread.innerHTML = `
    <span class="spread-number">${String(index + 1).padStart(2, "0")}</span>
    <a class="spread-heading" href="#obra/${record.id}">
      <span class="spread-label">
        ${disciplineMarkMarkup(record.discipline, "discipline-mark spread-mark")}
        <span class="spread-code">${escapeHtml(displayCode)}</span>
      </span>
      <h3>${formatInlineMarkup(record.title)}</h3>
      <p class="spread-subtitle">${escapeHtml(record.course)}</p>
      ${record.date ? `<time class="spread-date">${escapeHtml(formatDate(record.date))}</time>` : ""}
    </a>
    ${note}
  `;

  if (record.coverUrl) {
    const cover = document.createElement("a");
    cover.className = "project-cover";
    cover.href = `#obra/${record.id}`;
    cover.setAttribute("aria-label", `Abrir ficha: ${plainText(record.title)}`);
    const image = document.createElement("img");
    image.src = record.coverUrl;
    image.alt = `Imagen de referencia: ${plainText(record.title)}`;
    image.loading = "lazy";
    image.onerror = () => cover.remove();
    cover.append(image);
    setImageOrientation(image, spread);
    spread.append(cover);
  }

  const footer = document.createElement("div");
  footer.className = "spread-meta";
  footer.textContent = record.discipline;
  spread.append(footer);

  const documentAction = document.createElement("div");
  documentAction.className = "spread-document";
  documentAction.innerHTML = documentActionMarkup(record);
  spread.append(documentAction);
  return spread;
}

function renderArchive() {
  const visible = visibleRecords();
  count.textContent = `${String(visible.length).padStart(2, "0")} OBRAS`;
  modeEyebrow.textContent = `PORTFOLIO / ${String(visible.length).padStart(2, "0")} OBRAS`;
  const selectedSection = archiveSections.find((item) => item.key === activeFilter);
  modeTitle.textContent = selectedSection ? selectedSection.title : "Archivo completo";

  if (!visible.length) {
    catalog.innerHTML = `
      <div class="empty-state">
        <strong>00</strong>
        <p>${escapeHtml(loadError || "No hay obras para esta disciplina.")}</p>
      </div>
    `;
    return;
  }

  const fragment = document.createDocumentFragment();
  let cardIndex = 0;
  const sections = archiveSections
    .map((section) => ({ ...section, records: recordsForSection(section) }))
    .filter((section) => section.records.length && (activeFilter === "todos" || section.key === activeFilter));

  sections.forEach((sectionSpec, sectionIndex) => {
    const identity = disciplineIdentity(sectionSpec.identity);
    const section = document.createElement("section");
    section.className = "discipline-group";
    section.dataset.discipline = identity.slug;
    section.dataset.section = sectionSpec.key;
    section.style.setProperty("--accent", identity.accent);
    section.style.setProperty("--tint", identity.tint);
    section.setAttribute("aria-labelledby", `discipline-${sectionIndex}`);
    section.innerHTML = `
      <header class="discipline-heading">
        <p>ARCHIVO / ${String(sectionIndex + 1).padStart(2, "0")}</p>
        <div class="discipline-heading-title">
          ${disciplineMarkMarkup(sectionSpec.identity)}
          <h3 id="discipline-${sectionIndex}">${escapeHtml(sectionSpec.title)}</h3>
        </div>
        <span>${String(sectionSpec.records.length).padStart(2, "0")} OBRAS</span>
      </header>
    `;

    const addGrid = (parent, group, title = "", subsectionIndex = 0, rank = null) => {
      const ordered = [...group].sort((a, b) => {
        if (rank) {
          const rankA = rank(a);
          const rankB = rank(b);
          if (rankA !== rankB) return rankA - rankB;
        }
        if (sectionSpec.key === "analisis") {
          const analysisRank = (record) => {
            const match = record.title.match(/\bP([1-4])\b/i);
            return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
          };
          const rankA = analysisRank(a);
          const rankB = analysisRank(b);
          if (rankA !== rankB) return rankA - rankB;
        }
        return compareChronologically(a, b);
      });
      let gridParent = parent;
      if (title) {
        const subsection = document.createElement("section");
        subsection.className = "archive-subsection";
        subsection.dataset.subsection = title.toLocaleLowerCase("es").replaceAll(" ", "-");
        subsection.setAttribute("aria-labelledby", `subsection-${sectionIndex}-${subsectionIndex}`);
        subsection.innerHTML = `
          <header class="subsection-heading">
            <p>SUBAPARTADO / ${String(subsectionIndex).padStart(2, "0")}</p>
            <h4 id="subsection-${sectionIndex}-${subsectionIndex}">${escapeHtml(title)}</h4>
            <span>${String(ordered.length).padStart(2, "0")} OBRAS</span>
          </header>
          <div class="project-grid"></div>
        `;
        parent.append(subsection);
        gridParent = subsection.querySelector(".project-grid");
      } else {
        const grid = document.createElement("div");
        grid.className = "project-grid";
        parent.append(grid);
        gridParent = grid;
      }

      ordered.forEach((record, index) => {
        const card = projectSpread(record, index);
        if (cardIndex < 8) {
          card.classList.add("is-staggered");
          card.style.setProperty("--stagger-delay", `${cardIndex * 28}ms`);
        }
        gridParent.append(card);
        cardIndex += 1;
      });
    };

    if (sectionSpec.subsections) {
      const groupedRecords = sectionSpec.records.filter((record) =>
        sectionSpec.subsections.some((subsection) => subsection.matches(record)),
      );
      const ungroupedRecords = sectionSpec.records.filter((record) => !groupedRecords.includes(record));
      if (ungroupedRecords.length) addGrid(section, ungroupedRecords);
      sectionSpec.subsections.forEach((subsection, index) => {
        const subgroup = sectionSpec.records.filter(subsection.matches);
        if (subgroup.length) addGrid(section, subgroup, subsection.title, index + 1, subsection.rank);
      });
    } else {
      addGrid(section, sectionSpec.records);
    }
    fragment.append(section);
  });

  catalog.replaceChildren(fragment);
}

function renderDetail(record) {
  const gallery = record.gallery.length
    ? `<div class="gallery-grid">${record.gallery.map((url, index) => `
        <figure class="gallery-item" data-offset="${index % 2 === 0 ? "left" : "right"}">
          <button class="gallery-expand" type="button" data-gallery-index="${index}" aria-label="Ampliar lámina ${index + 1}: ${escapeHtml(plainText(record.title))}">
            <img src="${escapeHtml(url)}" alt="Lámina ${index + 1} de ${escapeHtml(plainText(record.title))}" loading="lazy">
          </button>
          <figcaption>${String(index + 1).padStart(2, "0")} / ${String(record.gallery.length).padStart(2, "0")}</figcaption>
        </figure>
      `).join("")}</div>`
    : `<p class="gallery-empty">La selección de imágenes interiores está pendiente.</p>`;
  const originalLink = `<div class="detail-document">${documentActionMarkup(record)}</div>`;
  const summary = record.summary
    ? `<p class="detail-summary">${formatInlineMarkup(record.summary)}</p>`
    : "";
  const note = record.note.trim()
    ? `<p class="detail-note">${formatInlineMarkup(record.note)}</p>`
    : "";
  const related = records
    .filter((item) => item.discipline === record.discipline)
    .sort(compareChronologically);
  const relatedIndex = related.findIndex((item) => item.id === record.id);
  const previous = related[relatedIndex - 1];
  const next = related[relatedIndex + 1];
  detailPagination.innerHTML = [
    previous
      ? `<a class="pagination-previous" href="#obra/${previous.id}" aria-label="Obra anterior: ${escapeHtml(plainText(previous.title))}"><span>← Anterior</span><small>${formatInlineMarkup(previous.title)}</small></a>`
      : "",
    next
      ? `<a class="pagination-next" href="#obra/${next.id}" aria-label="Obra siguiente: ${escapeHtml(plainText(next.title))}"><span>Siguiente →</span><small>${formatInlineMarkup(next.title)}</small></a>`
      : "",
  ].join("");
  const displayCode = record.code.startsWith("SIN-COD") ? record.discipline : record.code;
  const identity = disciplineIdentity(record.discipline);

  detailContent.style.setProperty("--accent", record.accent);
  detailContent.style.setProperty("--tint", record.tint);
  detailContent.style.setProperty("--discipline-accent", identity.accent);
  detailContent.innerHTML = `
    <article class="detail-project">
      <header class="detail-heading" data-discipline="${identity.slug}">
        <p class="detail-code">${escapeHtml(displayCode)}</p>
        <h1 tabindex="-1">${formatInlineMarkup(record.title)}</h1>
        <p class="detail-course">${escapeHtml(record.course)}</p>
        <p class="detail-discipline">${escapeHtml(record.discipline)}</p>
        <p class="detail-date">${escapeHtml(formatDate(record.date))}</p>
        <div class="detail-seal">${disciplineMarkMarkup(record.discipline, "discipline-mark seal-mark")}</div>
      </header>
      <section class="detail-gallery" aria-labelledby="gallery-title">
        <div class="detail-gallery-heading">
          <h2 id="gallery-title">Láminas interiores</h2>
          <span>${String(record.gallery.length).padStart(2, "0")} IMÁGENES</span>
        </div>
        ${gallery}
      </section>
      <footer class="detail-footer">
        ${note}
        ${summary}
        ${originalLink}
      </footer>
    </article>
  `;
  detailContent.querySelectorAll(".gallery-item").forEach((item) => {
    const image = item.querySelector("img");
    if (image) setImageOrientation(image, item);
  });
}

function updateDocumentActions(record) {
  document.querySelectorAll(`[data-document-id="${record.id}"]`).forEach((action) => {
    const wrapper = action.parentElement;
    if (wrapper) wrapper.innerHTML = documentActionMarkup(record);
  });
}

async function checkDocumentAvailability(record) {
  try {
    const response = await fetch(record.href, { method: "HEAD", cache: "no-store" });
    if (response.status === 404 || response.status === 410) {
      record.documentAvailable = false;
      console.warn(`Documento no disponible para ${record.sourcePath} (HTTP ${response.status}).`);
    } else if (response.ok) {
      record.documentAvailable = true;
    } else {
      record.documentAvailable = "unverified";
      console.warn(`No se pudo verificar ${record.sourcePath} (HTTP ${response.status}); se conserva el enlace directo.`);
    }
  } catch (error) {
    record.documentAvailable = "unverified";
    console.warn(`No se pudo verificar el documento ${record.sourcePath}; se conserva el enlace directo.`, error);
  }
  updateDocumentActions(record);
}

function transitionScreen(nextScreen) {
  const screens = [archiveScreen, detailView];
  const previousScreen = activeScreen;
  const isInitialRoute = previousScreen === null;
  activeScreen = nextScreen;

  if (isInitialRoute || previousScreen === nextScreen || reducedMotion.matches || typeof nextScreen.animate !== "function") {
    screens.forEach((screen) => {
      screen.hidden = screen !== nextScreen;
    });
    return;
  }

  const transitionId = ++routeTransitionId;
  screens.forEach((screen) => {
    screen.getAnimations().forEach((animation) => animation.cancel());
    screen.hidden = screen !== previousScreen && screen !== nextScreen;
  });
  previousScreen.hidden = false;
  nextScreen.hidden = false;

  const outgoing = previousScreen.animate(
    [
      { opacity: 1, transform: "translate3d(0, 0, 0)" },
      { opacity: 0, transform: `translate3d(${nextScreen === detailView ? "-8px" : "8px"}, 0, 0)` },
    ],
    { duration: 220, easing: transitionEasing, fill: "both" },
  );
  const mark = nextScreen.querySelector(".seal-mark, .discipline-heading-title .discipline-mark");
  mark?.animate(
    [
      { opacity: 0.55, transform: "translateX(3px)" },
      { opacity: 1, transform: "translateX(0)" },
    ],
    { duration: 220, easing: transitionEasing },
  );
  const heading = nextScreen === detailView
    ? detailContent.querySelector(".detail-heading h1")
    : modeTitle;
  heading?.animate(
    [
      { opacity: 0.7, transform: "translateY(3px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 220, easing: transitionEasing },
  );
  const incoming = nextScreen.animate(
    [
      { opacity: 0, transform: `translate3d(${nextScreen === detailView ? "8px" : "-8px"}, 0, 0)` },
      { opacity: 1, transform: "translate3d(0, 0, 0)" },
    ],
    { duration: 220, easing: transitionEasing, fill: "both" },
  );

  outgoing.onfinish = () => {
    if (transitionId !== routeTransitionId) return;
    previousScreen.hidden = true;
    outgoing.cancel();
    incoming.cancel();
  };
}

function renderRoute() {
  const match = location.hash.match(/^#obra\/(obra-\d{2})$/);
  const record = match ? records.find((item) => item.id === match[1]) : null;

  if (record) {
    renderDetail(record);
    document.title = `${plainText(record.title)} — Mateo Mihalache Monroy`;
  } else {
    document.title = "Mateo Mihalache Monroy — Portfolio de arquitectura";
  }
  const nextScreen = record ? detailView : archiveScreen;
  const previousScreen = activeScreen;
  const restoreFocus = previousScreen?.contains(document.activeElement) ?? false;
  transitionScreen(nextScreen);
  if (restoreFocus) {
    const focusTarget = record
      ? detailContent.querySelector(".detail-heading h1")
      : modeTitle;
    focusTarget?.focus({ preventScroll: true });
  }
  window.scrollTo(0, 0);
}

function showLightbox(index, direction = 0) {
  if (!activeGallery.length) return;
  const wasOpen = imageLightbox.open;
  activeGalleryIndex = (index + activeGallery.length) % activeGallery.length;
  const item = activeGallery[activeGalleryIndex];
  lightboxImage.src = item.src;
  lightboxImage.alt = item.alt;
  lightboxCaption.textContent = `${String(activeGalleryIndex + 1).padStart(2, "0")} / ${String(activeGallery.length).padStart(2, "0")}`;
  lightboxPrevious.disabled = activeGallery.length < 2;
  lightboxNext.disabled = activeGallery.length < 2;

  if (!imageLightbox.open) {
    if (typeof imageLightbox.showModal === "function") {
      imageLightbox.showModal();
    } else {
      imageLightbox.setAttribute("open", "");
    }
  }
  if (reducedMotion.matches) return;

  if (!wasOpen) {
    imageLightbox.animate(
      [
        { opacity: 0, transform: "scale(0.985)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 220, easing: transitionEasing },
    );
  }
  if (direction) {
    lightboxImage.animate(
      [
        { opacity: 0.8, transform: `translateX(${direction * 8}px)` },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 200, easing: transitionEasing },
    );
  }
}

function closeLightbox() {
  if (!imageLightbox.open) return;
  if (typeof imageLightbox.close === "function") {
    imageLightbox.close();
  } else {
    imageLightbox.removeAttribute("open");
  }
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  buildFilters();
  renderArchive();
  if (!reducedMotion.matches) {
    const headings = [...catalog.querySelectorAll(".discipline-heading-title h3, .discipline-heading-title .discipline-mark")];
    headings.slice(0, 8).forEach((element, index) => {
      element.animate(
        [
          { opacity: 0.65, transform: "translateY(3px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 220, delay: index * 18, easing: transitionEasing },
      );
    });
  }
  [...filters.querySelectorAll("[data-filter]")]
    .find((filter) => filter.dataset.filter === activeFilter)
    ?.focus();
});

catalog.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#obra/"]');
  if (!link) return;
  const id = link.getAttribute("href").slice("#obra/".length);
  if (records.some((record) => record.id === id)) return;
  event.preventDefault();
});

detailContent.addEventListener("click", (event) => {
  const button = event.target.closest("[data-gallery-index]");
  if (!button) return;

  activeGallery = [...detailContent.querySelectorAll(".gallery-expand img")];
  showLightbox(Number(button.dataset.galleryIndex));
});

imageLightbox.querySelector("[data-close-lightbox]").addEventListener("click", closeLightbox);
lightboxPrevious.addEventListener("click", () => showLightbox(activeGalleryIndex - 1, -1));
lightboxNext.addEventListener("click", () => showLightbox(activeGalleryIndex + 1, 1));
imageLightbox.addEventListener("click", (event) => {
  if (event.target === imageLightbox) closeLightbox();
});
imageLightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") showLightbox(activeGalleryIndex + 1, 1);
  if (event.key === "ArrowLeft") showLightbox(activeGalleryIndex - 1, -1);
});
imageLightbox.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
imageLightbox.addEventListener("touchend", (event) => {
  const delta = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(delta) < 48 || activeGallery.length < 2) return;
  const direction = delta < 0 ? 1 : -1;
  showLightbox(activeGalleryIndex + direction, direction);
}, { passive: true });

window.addEventListener("hashchange", renderRoute);

let scrollFrame = 0;
window.addEventListener("scroll", () => {
  if (reducedMotion.matches || scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    scrollFrame = 0;
    if (reducedMotion.matches) {
      document.documentElement.style.removeProperty("--geometry-parallax");
      return;
    }
    const offset = Math.max(-8, Math.min(8, window.scrollY * -0.0125));
    document.documentElement.style.setProperty("--geometry-parallax", `${offset}px`);
  });
}, { passive: true });

reducedMotion.addEventListener?.("change", (event) => {
  if (event.matches) document.documentElement.style.removeProperty("--geometry-parallax");
});

async function init() {
  let metadataError = "";

  try {
    const response = await fetchFirstAvailable(metadataUrls, { cache: "no-cache" });
    records = parseMetadata(await response.json());
    console.info(`Catálogo cargado desde ${response.url}: ${records.length} proyectos.`);
  } catch (error) {
    metadataError = error instanceof Error ? error.message : String(error);
    console.error(`No se pudo cargar o interpretar ${metadataUrls.map((url) => url.href).join(" ni ")}; se probará el índice Markdown.`, error);
  }

  if (!records.length) {
    try {
      const response = await fetchFirstAvailable(indexUrls, { cache: "no-cache" });
      records = parseIndex(await response.text());
      if (!records.length) throw new Error("El índice Markdown no contiene archivos compatibles.");
      console.info(`Catálogo de respaldo cargado desde ${response.url}: ${records.length} archivos.`);
    } catch (error) {
      records = [];
      const indexError = error instanceof Error ? error.message : String(error);
      loadError = metadataError
        ? `El JSON respondió, pero no se pudo procesar (${metadataError}). También falló el índice de respaldo (${indexError}).`
        : `No se pudo cargar el catálogo (${indexError}). Comprueba la ruta del JSON y del índice en la publicación.`;
      console.error("No se pudo cargar el catálogo del archivo.", {
        metadataUrls: metadataUrls.map((url) => url.href),
        metadataError: metadataError || null,
        indexUrls: indexUrls.map((url) => url.href),
        indexError,
      });
    }
  }
  buildFilters();
  renderArchive();
  renderRoute();
  records.forEach((record) => checkDocumentAvailability(record));
}

init();
