const FEEDS = {
  all_hour: {
    url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson",
    label: "Última hora · Todos",
    caption: "USGS · Última hora"
  },
  all_day: {
    url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
    label: "Último día · Todos",
    caption: "USGS · Último día"
  },
  "2.5_day": {
    url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson",
    label: "Último día · M 2.5+",
    caption: "USGS · M 2.5+"
  },
  "4.5_week": {
    url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson",
    label: "Últimos 7 días · M 4.5+",
    caption: "USGS · M 4.5+ · 7 días"
  },
  "4.5_month": {
    url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_month.geojson",
    label: "Últimos 30 días · M 4.5+",
    caption: "USGS · M 4.5+ · 30 días"
  }
};

const REFRESH_INTERVAL_MS = 60_000;
const TECTONIC_PLATES_URL = "https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_boundaries.json";
const COLORS = {
  hour: "#ff3b30",
  day: "#ff9500",
  older: "#ffcc00"
};
const elements = {
  eventCount: document.querySelector("#event-count"),
  lastUpdated: document.querySelector("#last-updated"),
  loading: document.querySelector("#loading-indicator"),
  loadingLabel: document.querySelector("#loading-label"),
  error: document.querySelector("#error-message"),
  feed: document.querySelector("#feed-select"),
  magnitude: document.querySelector("#magnitude-filter"),
  magnitudeValue: document.querySelector("#magnitude-value"),
  sort: document.querySelector("#sort-select"),
  refresh: document.querySelector("#refresh-button"),
  eventList: document.querySelector("#event-list"),
  feedCaption: document.querySelector("#feed-caption")
};

const map = L.map("map", { zoomControl: false, worldCopyJump: true }).setView([18, 8], 2);
const cartoTiles = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  subdomains: "abcd",
  maxZoom: 19
});
const darkTiles = L.tileLayer("https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
  attribution: "Tiles &copy; Esri",
  maxZoom: 16
}).addTo(map);
L.control.zoom({ position: "topright" }).addTo(map);

const earthquakeLayer = L.layerGroup().addTo(map);
const tectonicLayer = L.geoJSON(null, {
  style: { color: "#ff7043", weight: 1.2, opacity: 0.72 }
});
const baseLayers = {
  "ESRI Dark Gray": darkTiles,
  "CartoDB Dark Matter": cartoTiles
};
const overlayLayers = { "Límites de placas tectónicas": tectonicLayer };
L.control.layers(baseLayers, overlayLayers, { position: "topright", collapsed: true }).addTo(map);

let allEvents = [];
let activeEventId = null;
let refreshInProgress = false;
let tectonicRequest = null;

function getEventColor(event) {
  const age = Date.now() - event.properties.time;
  if (age <= 60 * 60 * 1000) return COLORS.hour;
  if (age <= 24 * 60 * 60 * 1000) return COLORS.day;
  return COLORS.older;
}

function getMagnitude(event) {
  return Number.isFinite(event.properties.mag) ? event.properties.mag : 0;
}

function getCoordinates(event) {
  const [longitude, latitude, depth] = event.geometry.coordinates;
  return { latitude, longitude, depth };
}

function getVisibleEvents() {
  const minMagnitude = Number(elements.magnitude.value);
  const events = allEvents.filter((event) => getMagnitude(event) >= minMagnitude);
  if (elements.sort.value === "magnitude") {
    return events.sort((a, b) => getMagnitude(b) - getMagnitude(a) || b.properties.time - a.properties.time);
  }
  return events.sort((a, b) => b.properties.time - a.properties.time);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function getUsableUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function formatLocalDate(timestamp) {
  return new Intl.DateTimeFormat("es", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(timestamp));
}

function formatRelativeTime(timestamp) {
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60_000));
  if (minutes < 1) return "Ahora";
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `Hace ${days} d`;
  return `Hace ${Math.floor(days / 30)} mes`;
}

function createPopup(event) {
  const { latitude, longitude, depth } = getCoordinates(event);
  const properties = event.properties;
  const place = escapeHtml(properties.place || "Ubicación no disponible");
  const url = getUsableUrl(properties.url);
  const link = url
    ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">Ver detalle en USGS ↗</a>`
    : "";
  return `
    <div class="quake-popup">
      <h3 class="quake-popup-title">Sismo M ${getMagnitude(event).toFixed(1)} · ${place}</h3>
      <div class="quake-popup-row"><strong>Profundidad:</strong> ${Number(depth).toFixed(1)} km</div>
      <div class="quake-popup-row"><strong>Fecha y hora:</strong> ${escapeHtml(formatLocalDate(properties.time))}</div>
      <div class="quake-popup-row"><strong>Epicentro:</strong> ${latitude.toFixed(3)}, ${longitude.toFixed(3)}</div>
      ${link}
    </div>`;
}

function selectEvent(event, { moveMap = false, openPopup = false } = {}) {
  activeEventId = event.id;
  elements.eventList.querySelectorAll(".event-card").forEach((card) => {
    const isActive = card.dataset.eventId === activeEventId;
    card.classList.toggle("is-active", isActive);
    card.setAttribute("aria-pressed", String(isActive));
  });

  const card = [...elements.eventList.querySelectorAll(".event-card")]
    .find((item) => item.dataset.eventId === activeEventId);
  card?.scrollIntoView({ behavior: "smooth", block: "nearest" });

  const marker = earthquakeLayer.getLayers().find((layer) => layer.options.eventId === activeEventId);
  if (!marker) return;
  if (moveMap) {
    const targetZoom = Math.max(map.getZoom(), 5);
    map.flyTo(marker.getLatLng(), Math.min(targetZoom, 8), { duration: 1.1 });
  }
  if (openPopup) marker.openPopup();
}

function createEventCard(event) {
  const properties = event.properties;
  const { depth } = getCoordinates(event);
  const card = document.createElement("button");
  card.className = "event-card";
  card.type = "button";
  card.dataset.eventId = event.id;
  card.setAttribute("aria-pressed", "false");

  const badge = document.createElement("span");
  badge.className = "magnitude-badge";
  badge.style.backgroundColor = getEventColor(event);
  badge.textContent = Number.isFinite(properties.mag) ? properties.mag.toFixed(1) : "—";

  const content = document.createElement("span");
  content.className = "event-content";
  const place = document.createElement("span");
  place.className = "event-place";
  place.textContent = properties.place || "Ubicación no disponible";
  const details = document.createElement("span");
  details.className = "event-details";
  details.innerHTML = `
    <span class="event-detail">
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 14s5-4.1 5-8A5 5 0 0 0 3 6c0 3.9 5 8 5 8Z" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="6" r="1.6" stroke="currentColor" stroke-width="1.3"/></svg>
      ${Number(depth).toFixed(1)} km
    </span>
    <span class="event-detail">
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.8" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.5V8l2.3 1.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
      ${escapeHtml(formatRelativeTime(properties.time))}
    </span>`;
  content.append(place, details);
  card.append(badge, content);
  card.addEventListener("click", () => selectEvent(event, { moveMap: true, openPopup: true }));
  return card;
}

function renderEvents() {
  const events = getVisibleEvents();
  earthquakeLayer.clearLayers();
  elements.eventList.replaceChildren();

  if (events.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = "<strong>No hay sismos para mostrar</strong>Prueba con una magnitud mínima más baja o selecciona otro rango de tiempo.";
    elements.eventList.append(empty);
  } else {
    const cards = document.createDocumentFragment();
    events.forEach((event) => {
      const { latitude, longitude } = getCoordinates(event);
      const magnitude = getMagnitude(event);
      const color = getEventColor(event);
      const marker = L.circleMarker([latitude, longitude], {
        eventId: event.id,
        radius: Math.min(4 + Math.pow(Math.max(magnitude, 0), 1.25) * 1.15, 17),
        color,
        weight: 1.2,
        opacity: 0.95,
        fillColor: color,
        fillOpacity: 0.74
      }).bindPopup(createPopup(event), { maxWidth: 300 });
      marker.on("click", () => selectEvent(event));
      earthquakeLayer.addLayer(marker);
      cards.append(createEventCard(event));
    });
    elements.eventList.append(cards);
  }

  elements.eventCount.textContent = String(events.length);
  elements.feedCaption.textContent = FEEDS[elements.feed.value].caption;
  if (activeEventId) {
    const selectedEvent = events.find((event) => event.id === activeEventId);
    if (selectedEvent) selectEvent(selectedEvent);
    else activeEventId = null;
  }
}

function setLoading(isLoading, { silent = false } = {}) {
  refreshInProgress = isLoading;
  elements.refresh.disabled = isLoading;
  elements.loading.hidden = !isLoading || silent;
  elements.loadingLabel.textContent = silent ? "Actualizando datos…" : "Cargando actividad sísmica…";
  elements.refresh.setAttribute("aria-busy", String(isLoading));
}

async function loadEarthquakes({ silent = false } = {}) {
  if (refreshInProgress) return;
  setLoading(true, { silent });
  elements.error.hidden = true;

  try {
    const feed = FEEDS[elements.feed.value];
    const response = await fetch(feed.url, { cache: "no-store" });
    if (!response.ok) throw new Error(`El servicio USGS respondió con HTTP ${response.status}.`);
    const data = await response.json();
    if (!Array.isArray(data.features)) throw new Error("La respuesta del USGS no contiene una lista de sismos válida.");

    allEvents = data.features.filter((event) => (
      event?.id &&
      Number.isFinite(event?.properties?.time) &&
      Array.isArray(event?.geometry?.coordinates) &&
      event.geometry.coordinates.length >= 3 &&
      event.geometry.coordinates.slice(0, 3).every(Number.isFinite)
    ));
    renderEvents();
    elements.lastUpdated.textContent = new Intl.DateTimeFormat("es", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    }).format(new Date());
  } catch (error) {
    console.error("No se pudieron cargar los datos sísmicos:", error);
    elements.error.textContent = `No fue posible actualizar los datos. ${error.message || "Comprueba tu conexión e inténtalo de nuevo."}`;
    elements.error.hidden = false;
  } finally {
    setLoading(false);
  }
}

async function loadTectonicBoundaries() {
  if (tectonicRequest) return tectonicRequest;
  tectonicRequest = (async () => {
    const response = await fetch(TECTONIC_PLATES_URL);
    if (!response.ok) throw new Error(`No se pudo cargar la capa tectónica (HTTP ${response.status}).`);
    const geoJson = await response.json();
    tectonicLayer.clearLayers();
    tectonicLayer.addData(geoJson);
  })();
  try {
    await tectonicRequest;
  } catch (error) {
    tectonicRequest = null;
    if (map.hasLayer(tectonicLayer)) map.removeLayer(tectonicLayer);
    console.error("No se pudieron cargar los límites de placas tectónicas:", error);
    elements.error.textContent = `${error.message || "No se pudo cargar la capa tectónica."} La capa se ha desactivado; inténtalo de nuevo desde el control de capas.`;
    elements.error.hidden = false;
  }
}

map.on("overlayadd", (event) => {
  if (event.layer === tectonicLayer && tectonicLayer.getLayers().length === 0) loadTectonicBoundaries();
});
map.on("overlayremove", (event) => {
  if (event.layer === tectonicLayer) tectonicLayer.clearLayers();
});

elements.feed.addEventListener("change", () => {
  activeEventId = null;
  loadEarthquakes();
});
elements.magnitude.addEventListener("input", () => {
  const value = Number(elements.magnitude.value);
  elements.magnitudeValue.value = value.toFixed(1);
  elements.magnitudeValue.textContent = value.toFixed(1);
  const percentage = (value / Number(elements.magnitude.max)) * 100;
  elements.magnitude.style.background = `linear-gradient(90deg, var(--accent) 0%, var(--accent) ${percentage}%, #3b3e47 ${percentage}%, #3b3e47 100%)`;
  renderEvents();
});
elements.sort.addEventListener("change", renderEvents);
elements.refresh.addEventListener("click", () => loadEarthquakes());

loadEarthquakes();
window.setInterval(() => loadEarthquakes({ silent: true }), REFRESH_INTERVAL_MS);
