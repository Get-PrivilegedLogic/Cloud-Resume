// ISS Tracker
// Downloads the station's published orbit (a "TLE") and works out its position in the browser.

const TLE_SOURCES = [
    { url: 'https://api.wheretheiss.at/v1/satellites/25544/tles', lines: async r => { const d = await r.json(); return [d.line1, d.line2]; } },
    { url: 'https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE', lines: async r => (await r.text()).trim().split(/\r?\n/).slice(-2) },
];
const CREW_URL = 'https://corquaid.github.io/international-space-station-APIs/JSON/people-in-space.json';
const CAMERA_URL = 'https://www.youtube-nocookie.com/embed/1NnJYU17ulc?autoplay=1&mute=1';

const MINUTE = 60 * 1000;
const PAST_MINUTES = 45;
const NEXT_MINUTES = 93; // one full orbit
const MILES_PER_KM = 0.621371;

const $ = id => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let map, marker, pastLine, nextLine;
let orbit = null;
let following = true;
let place = '';

// ---------- Orbit ----------

async function fetchWithTimeout(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`${url} returned ${response.status}`);
    return response;
}

async function loadOrbit() {
    for (const source of TLE_SOURCES) {
        try {
            const [line1, line2] = await source.lines(await fetchWithTimeout(source.url));
            const next = satellite.twoline2satrec(line1, line2);
            if (next.error || !line1.startsWith('1 25544')) throw new Error('Unusable orbit data');
            orbit = next;
            if (!positionAt(new Date())) throw new Error('Unusable orbit data');
            setTimeout(loadOrbit, 120 * MINUTE);
            tick();
            drawOrbit();
            updatePlace();
            return;
        } catch (error) {
            console.warn(error);
        }
    }
    if (!orbit) setStatus('No signal, retrying', 'error');
    setTimeout(loadOrbit, 30 * 1000);
}

function positionAt(date) {
    const state = satellite.propagate(orbit, date);
    if (!state || !state.position) return null;
    const ground = satellite.eciToGeodetic(state.position, satellite.gstime(date));
    const { x, y, z } = state.velocity;
    return {
        lat: satellite.degreesLat(ground.latitude),
        lng: satellite.degreesLong(ground.longitude),
        km: ground.height,
        kmPerHour: Math.hypot(x, y, z) * 3600,
    };
}

// The map repeats sideways, so use the copy of a longitude closest to a reference.
const nearestLng = (lng, reference) => lng + 360 * Math.round((reference - lng) / 360);

function track(fromMinutes, toMinutes) {
    const now = Date.now();
    const start = positionAt(new Date(now));
    const step = Math.sign(toMinutes - fromMinutes);
    const points = [];
    let lng = start.lng;
    for (let m = fromMinutes; m !== toMinutes + step; m += step) {
        const p = positionAt(new Date(now + m * MINUTE));
        lng = nearestLng(p.lng, lng); // keeps the line unbroken across the date line
        points.push([p.lat, lng]);
    }
    return [-360, 0, 360].map(shift => points.map(([lat, x]) => [lat, x + shift]));
}

function drawOrbit() {
    if (!orbit) return;
    pastLine.setLatLngs(track(0, -PAST_MINUTES));
    nextLine.setLatLngs(track(0, NEXT_MINUTES));
}

// ---------- Map ----------

function initMap() {
    map = L.map('map-container', { center: [0, 0], zoom: 2, minZoom: 2, maxZoom: 8, worldCopyJump: true });
    map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');

    const esri = 'https://server.arcgisonline.com/ArcGIS/rest/services';
    L.tileLayer(`${esri}/World_Imagery/MapServer/tile/{z}/{y}/{x}`, { attribution: 'Tiles &copy; Esri' }).addTo(map);
    const night = L.terminator({ fillColor: '#000020', fillOpacity: 0.45, stroke: false, interactive: false }).addTo(map);
    L.tileLayer(`${esri}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`, { opacity: 0.85 }).addTo(map);
    setInterval(() => night.setTime(), MINUTE);

    pastLine = L.polyline([], { color: '#ff9500', weight: 3, interactive: false }).addTo(map);
    nextLine = L.polyline([], { color: '#ffd28a', weight: 2, dashArray: '6 8', interactive: false }).addTo(map);

    map.on('dragstart', () => setFollowing(false));
    map.getContainer().addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) setFollowing(false); });
    map.on('click', e => {
        const { lat, lng } = e.latlng.wrap();
        L.popup().setLatLng(e.latlng).setContent(`<strong>Coordinates</strong><br>${formatLat(lat)}, ${formatLng(lng)}`).openOn(map);
    });
    $('follow').addEventListener('click', () => setFollowing(true));
}

function setFollowing(on) {
    following = on;
    if (on) {
        if (document.activeElement === $('follow')) map.getContainer().focus();
        if (marker) centerOn(marker.getLatLng());
    }
    $('follow').hidden = on;
}

function centerOn(latLng) {
    const target = latLng.wrap();
    const near = Math.abs(target.lng - map.getCenter().lng) < 180;
    map.setView(target, map.getZoom(), { animate: near && !reducedMotion.matches });
    marker.setLatLng(target); // stay on the copy of the world now in view
}

function showMarker(lat, lng) {
    if (!marker) {
        const icon = L.divIcon({
            className: 'iss-marker',
            html: '<div class="iss-marker-inner"><img src="https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg" alt=""></div>',
            iconSize: [50, 50],
            iconAnchor: [25, 25],
        });
        marker = L.marker([lat, lng], { icon, zIndexOffset: 1000, alt: 'International Space Station', title: 'International Space Station' }).addTo(map);
        marker.bindPopup(() => `<strong>International Space Station</strong>${place ? `<br>Over: ${escapeHtml(place)}` : ''}`, { autoPan: false });
        marker.on('click', () => setFollowing(true));
        map.setView([lat, lng], map.getZoom(), { animate: false });
        return;
    }
    marker.setLatLng([lat, nearestLng(lng, map.getCenter().lng)]);
    if (following && !map.getBounds().pad(-0.25).contains(marker.getLatLng())) centerOn(marker.getLatLng());
}

// ---------- Readings ----------

const formatLat = v => `${Math.abs(v).toFixed(2)}° ${v < 0 ? 'S' : 'N'}`;
const formatLng = v => `${Math.abs(v).toFixed(2)}° ${v < 0 ? 'W' : 'E'}`;

function setStatus(text, state) {
    const el = $('status');
    if (el.textContent !== text) el.textContent = text;
    el.dataset.state = state;
}

function tick() {
    if (!orbit) return;
    const p = positionAt(new Date());
    if (!p) return;
    $('iss-latitude').textContent = formatLat(p.lat);
    $('iss-longitude').textContent = formatLng(p.lng);
    $('iss-altitude').textContent = `${Math.round(p.km * MILES_PER_KM)} mi`;
    $('iss-velocity').textContent = `${Math.round(p.kmPerHour * MILES_PER_KM).toLocaleString('en-US')} mph`;
    showMarker(p.lat, p.lng);
    setStatus('Live', 'live');
}

async function updatePlace() {
    if (!orbit || document.hidden) return;
    const { lat, lng } = positionAt(new Date());
    let name = waterName(lat, lng);
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=json&zoom=3&accept-language=en&lat=${lat.toFixed(4)}&lon=${lng.toFixed(4)}`;
        const data = await (await fetchWithTimeout(url)).json();
        name = data.address?.country || name;
    } catch (error) {
        console.warn(error);
    }
    place = name;
    $('iss-location').textContent = name;
}

// Rough sea and ocean borders, for when there is no country below. The ISS stays within 52° of the equator.
function waterName(lat, lng) {
    if (lat > 30 && lat < 46 && lng > (lat < 40 ? -5.5 : -1) && lng < 36.5 && !(lat > 40.5 && lng > 27)) return 'Mediterranean Sea';
    if (lat > 40.5 && lat < 47.5 && lng >= 27 && lng < 42) return 'Black Sea';
    if (lat > 36 && lat < 47.5 && lng > 46 && lng < 55) return 'Caspian Sea';
    if (lat < 31 && lng >= 20 && lng < (lat > 0 ? 100 : lat > -10 ? 110 : lat > -30 ? 129 : 147)) return 'Indian Ocean';
    const americas = lat > 18 ? -100 : lat > 9 ? -84 : lat > 0 ? -78 : -69;
    const half = lat < 0 ? 'South' : 'North';
    return lng > americas && lng < 20 ? `${half} Atlantic Ocean` : `${half} Pacific Ocean`;
}

// ---------- Crew ----------

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
}

// Small versions of Wikimedia photos; the originals are several megabytes.
function photoUrl(url) {
    const file = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/\w\/\w\w\/([^/]+)$/.exec(url || '');
    return file ? `https://commons.wikimedia.org/wiki/Special:FilePath/${file[1]}?width=120` : url;
}

function crewCard(person) {
    const link = (url, icon, label) => `<a href="${escapeHtml(url)}" target="_blank" rel="noopener" aria-label="${escapeHtml(`${person.name} ${label}`)}"><i class="${icon}" aria-hidden="true"></i></a>`;
    const links = [
        person.twitter && link(`https://x.com/${encodeURIComponent(person.twitter)}`, 'fab fa-twitter', 'on X'),
        person.instagram && link(`https://instagram.com/${encodeURIComponent(person.instagram)}`, 'fab fa-instagram', 'on Instagram'),
        /^https:/.test(person.url) && link(person.url, 'fas fa-external-link-alt', 'biography'),
    ].filter(Boolean).join('');
    let mission = '';
    if (person.launched) {
        const launched = new Date(person.launched * 1000);
        const days = Math.max(0, Math.floor((Date.now() - launched) / (1440 * MINUTE)));
        mission = `<p class="crew-stat">${days} ${days === 1 ? 'day' : 'days'} into this mission</p>
            <p class="crew-stat">Launched ${launched.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>`;
    }
    return `<li class="crew-member">
        <div class="crew-avatar"><i class="fas fa-user-astronaut" aria-hidden="true"></i>${/^https:/.test(person.image) ? `<img src="${escapeHtml(photoUrl(person.image))}" alt="" loading="lazy">` : ''}</div>
        <div class="crew-member-info">
            <h3 class="crew-name">${escapeHtml(person.name)}</h3>
            <p class="crew-position">${escapeHtml([person.position, person.country, person.agency].filter(Boolean).join(', '))}</p>
            ${mission}
            ${links ? `<div class="crew-social">${links}</div>` : ''}
        </div>
    </li>`;
}

async function loadCrew() {
    const list = $('crew-list');
    try {
        const { people } = await (await fetchWithTimeout(CREW_URL)).json();
        const iss = people.filter(p => p.iss);
        const others = people.filter(p => !p.iss);
        list.innerHTML = `<ul class="crew-cards">${iss.map(crewCard).join('')}</ul>` +
            (others.length ? `<h3 class="crew-divider">On other spacecraft</h3><ul class="crew-cards">${others.map(crewCard).join('')}</ul>` : '');
        list.querySelectorAll('img').forEach(img => img.addEventListener('error', () => img.remove()));
        const count = document.querySelector('.crew-count');
        count.textContent = iss.length;
        count.hidden = false;
        $('crew-toggle').setAttribute('aria-label', `Crew: ${iss.length} aboard`);
    } catch (error) {
        console.warn(error);
        list.innerHTML = '<div class="crew-message"><p>The crew list didn\'t load.</p><button type="button" class="retry">Try again</button></div>';
        list.querySelector('.retry').addEventListener('click', () => {
            list.innerHTML = '<p class="crew-message">Loading the crew…</p>';
            loadCrew();
        });
    }
}

// ---------- Side panels ----------

function setupPanel(name, { onOpen, onClose } = {}) {
    const panel = $(`${name}-panel`), toggle = $(`${name}-toggle`);
    const isOpen = () => panel.classList.contains('open');
    function set(open, returnFocus) {
        if (open === isOpen()) return;
        panel.classList.toggle('open', open);
        panel.inert = !open;
        toggle.setAttribute('aria-expanded', open);
        document.body.classList.toggle('panel-open', open);
        if (open) { panel.querySelector('.panel-close').focus({ preventScroll: true }); onOpen?.(); }
        else { if (returnFocus) toggle.focus(); onClose?.(); }
    }
    toggle.addEventListener('click', () => set(true));
    panel.querySelector('.panel-close').addEventListener('click', () => set(false, true));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) set(false, true); });
    document.addEventListener('pointerdown', e => { if (isOpen() && !panel.contains(e.target)) set(false); });
}

// ---------- Start ----------

const camera = $('livefeed-iframe');
setupPanel('crew');
setupPanel('livefeed', {
    onOpen: () => { camera.src = CAMERA_URL; },
    onClose: () => { camera.removeAttribute('src'); },
});
loadCrew();

if (window.L && L.terminator && window.satellite) {
    initMap();
    loadOrbit();
    setInterval(tick, 1000);
    setInterval(drawOrbit, 5000);
    setInterval(updatePlace, 30 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); drawOrbit(); updatePlace(); } });
} else {
    setStatus('The map didn\'t load. Refresh to try again.', 'error');
}
