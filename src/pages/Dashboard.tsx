import { useEffect, useRef, useState, useCallback } from 'react';
import './Dashboard.css';

// ---- Types ----
interface Hazard {
  id?: number | string;
  type: string;
  location?: string;
  lat?: number;
  lng?: number;
  severity: 'Low' | 'Medium' | 'High' | string;
  status: 'Active' | 'In Progress' | 'Fixed' | string;
  reported_by?: string;
  reported_at?: string;
  _routeDist?: number;
}

type Theme = 'light' | 'dark' | 'auto';

// Point this at wherever uvicorn is running. Defaults to local dev server.
const API_BASE = 'http://127.0.0.1:8000';

// ---- Small helpers (pure, no DOM) ----
function distanceMetres(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function pointToSegmentDist(
  pLat: number, pLng: number,
  aLat: number, aLng: number,
  bLat: number, bLng: number
) {
  const dx = bLng - aLng, dy = bLat - aLat;
  if (dx === 0 && dy === 0) return distanceMetres(pLat, pLng, aLat, aLng);
  const t = Math.max(0, Math.min(1, ((pLng - aLng) * dx + (pLat - aLat) * dy) / (dx * dx + dy * dy)));
  return distanceMetres(pLat, pLng, aLat + t * dy, aLng + t * dx);
}

function typeToIcon(type: string) {
  const map: Record<string, string> = {
    'Pothole': '🕳️', 'Poor Lighting': '💡', 'Road Damage': '🛣️',
    'Waterlogging': '🌊', 'Fallen Tree': '🌳', 'Construction': '🏗️',
  };
  return map[type] || '⚠️';
}

function formatTime(ts?: string) {
  if (!ts) return '';
  try {
    const tsStr = ts.endsWith('Z') ? ts : ts + '+00:00';
    const diff = Math.floor((Date.now() - new Date(tsStr).getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return Math.floor(diff / 60) + ' min ago';
    if (diff < 86400) return Math.floor(diff / 3600) + ' hrs ago';
    return Math.floor(diff / 86400) + ' days ago';
  } catch {
    return '';
  }
}

async function fetchHazards(): Promise<Hazard[]> {
  const res = await fetch(`${API_BASE}/api/hazards`);
  if (!res.ok) throw new Error(await res.text());
  return await res.json();
}

async function postHazard(payload: Partial<Hazard>) {
  const res = await fetch(`${API_BASE}/api/hazards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await res.text());
  return await res.json();
}

async function geocode(place: string): Promise<{ lat: number; lng: number }> {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place)}&limit=1`,
    { headers: { 'Accept-Language': 'en' } }
  );
  const data = await res.json();
  if (!data.length) throw new Error(`"${place}" nahi mila — doosra naam try karo`);
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
}

// ---- Dynamic script/style loaders (Chart.js + Leaflet via CDN, same as original) ----
function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

function loadStylesheet(href: string) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = href;
  document.head.appendChild(l);
}

// ---- Component ----
export default function Dashboard() {
  const [hazards, setHazards] = useState<Hazard[]>([]);
  const [status, setStatus] = useState<{ text: string; cls: 'connecting' | 'connected' | 'error' }>({
    text: '🔄 Local API se data load ho raha hai...',
    cls: 'connecting',
  });
  const [theme, setThemeState] = useState<Theme>('auto');

  const [typeFilter, setTypeFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const [fromPlace, setFromPlace] = useState('');
  const [toPlace, setToPlace] = useState('');
  const [routeResultsHtml, setRouteResultsHtml] = useState('');
  const [routeVisible, setRouteVisible] = useState(false);

  const [newHazard, setNewHazard] = useState({
    type: '', location: '', lat: '', lng: '',
    severity: 'Medium', status: 'Active', reported_by: '',
  });
  const [addMsg, setAddMsg] = useState<{ text: string; color: string }>({ text: '', color: '' });

  const mapDivRef = useRef<HTMLDivElement>(null);
  const routeMapRef = useRef<any>(null);
  const typeChartRef = useRef<HTMLCanvasElement>(null);
  const severityChartRef = useRef<HTMLCanvasElement>(null);
  const typeChartInstance = useRef<any>(null);
  const severityChartInstance = useRef<any>(null);
  const libsReady = useRef(false);

  // Load Chart.js + Leaflet once, then load initial data
  useEffect(() => {
    let cancelled = false;
    async function boot() {
      loadStylesheet('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
      await Promise.all([
        loadScript('https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js'),
        loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'),
      ]);
      if (cancelled) return;
      libsReady.current = true;
      setThemeState((localStorage.getItem('safepath-theme') as Theme) || 'auto');
      await refreshData();
    }
    boot();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply theme to <html data-theme="">
  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') html.setAttribute('data-theme', 'dark');
    else if (theme === 'light') html.setAttribute('data-theme', 'light');
    else html.removeAttribute('data-theme');
    localStorage.setItem('safepath-theme', theme);
  }, [theme]);

  const refreshData = useCallback(async () => {
    try {
      const data = await fetchHazards();
      setHazards(data);
      setStatus({ text: `✅ Local API Connected — ${data.length} hazards loaded`, cls: 'connected' });
    } catch (e: any) {
      setStatus({
        text: '❌ API se connect nahi hua: ' + e.message + ' — check that uvicorn is running on ' + API_BASE,
        cls: 'error',
      });
    }
  }, []);

  // Re-render charts whenever hazards change (needs Chart.js loaded)
  useEffect(() => {
    if (!libsReady.current || !(window as any).Chart) return;
    const Chart = (window as any).Chart;

    const typeMap: Record<string, number> = {};
    hazards.forEach(h => { typeMap[h.type] = (typeMap[h.type] || 0) + 1; });
    if (typeChartInstance.current) typeChartInstance.current.destroy();
    if (typeChartRef.current) {
      typeChartInstance.current = new Chart(typeChartRef.current, {
        type: 'bar',
        data: { labels: Object.keys(typeMap), datasets: [{ label: 'Count', data: Object.values(typeMap), backgroundColor: '#ff5c8a' }] },
        options: {
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: '#8fa3b3' } },
            y: {
              title: { display: true, text: 'No. of Hazards Reported', color: '#8fa3b3', font: { size: 12 } },
              ticks: { color: '#8fa3b3', stepSize: 1, callback: (v: number) => (Number.isInteger(v) ? v : null) },
              beginAtZero: true,
            },
          },
        },
      });
    }

    const sevMap: Record<string, number> = { Low: 0, Medium: 0, High: 0 };
    hazards.forEach(h => { if (sevMap[h.severity] !== undefined) sevMap[h.severity]++; });
    if (severityChartInstance.current) severityChartInstance.current.destroy();
    if (severityChartRef.current) {
      severityChartInstance.current = new Chart(severityChartRef.current, {
        type: 'doughnut',
        data: { labels: Object.keys(sevMap), datasets: [{ data: Object.values(sevMap), backgroundColor: ['#34d399', '#fbbf24', '#f87171'] }] },
        options: { plugins: { legend: { position: 'bottom', labels: { color: '#e8edf2' } } } },
      });
    }
  }, [hazards]);

  // ---- Derived data ----
  const total = hazards.length;
  const active = hazards.filter(h => h.status === 'Active').length;
  const inprog = hazards.filter(h => h.status === 'In Progress').length;
  const reporters = [...new Set(hazards.map(h => h.reported_by).filter(Boolean))];

  const stats = [
    { label: 'Total Hazards', value: total, cls: 'total' },
    { label: 'Active Hazards', value: active, cls: 'active' },
    { label: 'In Progress', value: inprog, cls: '' },
    { label: 'Contributors', value: reporters.length, cls: '' },
  ];

  const types = [...new Set(hazards.map(h => h.type).filter(Boolean))];

  const filteredHazards = hazards.filter(h =>
    (!typeFilter || h.type === typeFilter) &&
    (!severityFilter || h.severity === severityFilter) &&
    (!statusFilter || h.status === statusFilter) &&
    (!search ||
      (h.type || '').toLowerCase().includes(search.toLowerCase()) ||
      (h.location || '').toLowerCase().includes(search.toLowerCase()))
  );

  const recentReports = hazards.slice(0, 6);

  const countMap: Record<string, number> = {};
  hazards.forEach(h => { const n = h.reported_by || 'Anonymous'; countMap[n] = (countMap[n] || 0) + 1; });
  const leaderboard = Object.entries(countMap).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // ---- Handlers ----
  async function handleSubmitHazard() {
    const { type, location, lat, lng, severity, status: st, reported_by } = newHazard;
    if (!type.trim()) {
      setAddMsg({ text: 'Type is required.', color: '#f87171' });
      return;
    }
    try {
      await postHazard({
        type: type.trim(), location: location.trim(),
        lat: isNaN(parseFloat(lat)) ? undefined : parseFloat(lat),
        lng: isNaN(parseFloat(lng)) ? undefined : parseFloat(lng),
        severity: severity as Hazard['severity'],
        status: st as Hazard['status'],
        reported_by: reported_by.trim() || 'Anonymous',
      });
      setAddMsg({ text: '✅ Hazard reported!', color: '#34d399' });
      setNewHazard({ type: '', location: '', lat: '', lng: '', severity: 'Medium', status: 'Active', reported_by: '' });
      await refreshData();
    } catch (e: any) {
      setAddMsg({ text: '❌ ' + e.message, color: '#f87171' });
    }
  }

  async function handleSearchRouteHazards() {
    if (!fromPlace.trim() || !toPlace.trim()) {
      alert('Dono jagah ka naam likho!');
      return;
    }
    setRouteVisible(true);
    setRouteResultsHtml('<div style="color:var(--muted);font-size:13px">🔍 Route search ho raha hai...</div>');
    try {
      const L = (window as any).L;
      const [from, to] = await Promise.all([geocode(fromPlace), geocode(toPlace)]);

      if (routeMapRef.current) {
        routeMapRef.current.remove();
        routeMapRef.current = null;
      }
      if (!mapDivRef.current) return;
      const routeMap = L.map(mapDivRef.current).setView([(from.lat + to.lat) / 2, (from.lng + to.lng) / 2], 8);
      routeMapRef.current = routeMap;
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(routeMap);
      const routeLine = L.polyline([[from.lat, from.lng], [to.lat, to.lng]], { color: '#1967d2', weight: 4, opacity: 0.8, dashArray: '8,4' }).addTo(routeMap);
      L.marker([from.lat, from.lng]).bindPopup(`<b>📍 Start:</b> ${fromPlace}`).addTo(routeMap).openPopup();
      L.marker([to.lat, to.lng]).bindPopup(`<b>🏁 End:</b> ${toPlace}`).addTo(routeMap);
      routeMap.fitBounds(routeLine.getBounds(), { padding: [40, 40] });

      const nearbyHazards = hazards
        .filter(h => {
          if (!h.lat || !h.lng) return false;
          const dist = pointToSegmentDist(h.lat, h.lng, from.lat, from.lng, to.lat, to.lng);
          h._routeDist = dist;
          return dist <= 10000;
        })
        .sort((a, b) => (a._routeDist ?? 0) - (b._routeDist ?? 0));

      nearbyHazards.forEach(h => {
        const color = h.severity === 'High' ? '#f87171' : h.severity === 'Medium' ? '#fbbf24' : '#34d399';
        L.circleMarker([h.lat, h.lng], { radius: 10, fillColor: color, color: '#fff', weight: 2, opacity: 1, fillOpacity: 0.9 })
          .bindPopup(`<b>${h.type}</b><br/>📍 ${h.location || 'Unknown'}<br/>⚡ ${h.severity}<br/>📏 ${((h._routeDist ?? 0) / 1000).toFixed(1)} km`)
          .addTo(routeMap);
      });

      const totalDist = (distanceMetres(from.lat, from.lng, to.lat, to.lng) / 1000).toFixed(0);
      if (nearbyHazards.length === 0) {
        setRouteResultsHtml(
          `<div class="route-summary">📏 ${fromPlace} → ${toPlace} — approx ${totalDist} km</div><div class="no-hazard">✅ Is route par koi hazard nahi mila! Safe journey karo 🎉</div>`
        );
      } else {
        setRouteResultsHtml(
          `<div class="route-summary">📏 ${fromPlace} → ${toPlace} — approx ${totalDist} km &nbsp;·&nbsp; ⚠️ <b>${nearbyHazards.length} hazard${nearbyHazards.length > 1 ? 's' : ''}</b> mile</div>` +
          nearbyHazards.map(h => `<div class="hazard-alert"><div class="ha-title">${typeToIcon(h.type)} ${h.type} — ${h.severity} Severity</div><div class="ha-sub">📍 ${h.location || 'Unknown'} · 📏 ${((h._routeDist ?? 0) / 1000).toFixed(1)} km door · 📊 ${h.status}</div></div>`).join('')
        );
      }
    } catch (e: any) {
      setRouteResultsHtml(`<div style="color:#f87171;font-size:13px">❌ ${e.message}</div>`);
    }
  }

  function handleRouteKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleSearchRouteHazards();
  }

  return (
    <>
      <div className="theme-toggle">
        <button className={`theme-btn ${theme === 'light' ? 'active' : ''}`} onClick={() => setThemeState('light')} title="Light">☀️</button>
        <button className={`theme-btn ${theme === 'auto' ? 'active' : ''}`} onClick={() => setThemeState('auto')} title="Auto">⚙️</button>
        <button className={`theme-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => setThemeState('dark')} title="Dark">🌙</button>
      </div>

      <h1>🛡️ Safe Path — Community Dashboard</h1>
      <div id="status-bar" className={status.cls}>{status.text}</div>
      <div className="sub">Live data from your local FastAPI + SQLite backend — hazards table</div>

      <div className="stats" id="stats">
        {stats.map(s => (
          <div key={s.label} className={`stat-card ${s.cls}`}>
            <div className="label">{s.label}</div>
            <div className="value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="route-box">
        <h2>🗺️ Route Hazard Search — Raste ke Khatron ka Pata Lagao</h2>
        <div className="route-inputs">
          <input
            placeholder="📍 Starting point — jaise Jaipur"
            value={fromPlace}
            onChange={e => setFromPlace(e.target.value)}
            onKeyDown={handleRouteKeyDown}
          />
          <input
            placeholder="🏁 Destination — jaise Hathras"
            value={toPlace}
            onChange={e => setToPlace(e.target.value)}
            onKeyDown={handleRouteKeyDown}
          />
          <button className="route-btn" onClick={handleSearchRouteHazards}>🔍 Search Hazards</button>
        </div>
        <div id="route-map" ref={mapDivRef} style={{ display: routeVisible ? 'block' : 'none' }} />
        <div id="route-results" style={{ display: routeVisible ? 'block' : 'none' }} dangerouslySetInnerHTML={{ __html: routeResultsHtml }} />
      </div>

      <div className="add-box">
        <h2>➕ Report a New Hazard</h2>
        <div className="add-grid">
          <input placeholder="Type (e.g. Pothole)" value={newHazard.type} onChange={e => setNewHazard({ ...newHazard, type: e.target.value })} />
          <input placeholder="Location" value={newHazard.location} onChange={e => setNewHazard({ ...newHazard, location: e.target.value })} />
          <input placeholder="Latitude" type="number" step="any" value={newHazard.lat} onChange={e => setNewHazard({ ...newHazard, lat: e.target.value })} />
          <input placeholder="Longitude" type="number" step="any" value={newHazard.lng} onChange={e => setNewHazard({ ...newHazard, lng: e.target.value })} />
          <select value={newHazard.severity} onChange={e => setNewHazard({ ...newHazard, severity: e.target.value })}>
            <option>Low</option><option>Medium</option><option>High</option>
          </select>
          <select value={newHazard.status} onChange={e => setNewHazard({ ...newHazard, status: e.target.value })}>
            <option>Active</option><option>In Progress</option><option>Fixed</option>
          </select>
          <input placeholder="Your name" value={newHazard.reported_by} onChange={e => setNewHazard({ ...newHazard, reported_by: e.target.value })} />
        </div>
        <button className="route-btn" onClick={handleSubmitHazard}>Submit Report</button>
        <div className="add-msg" style={{ color: addMsg.color }}>{addMsg.text}</div>
      </div>

      <div className="panel" style={{ marginBottom: 16 }}>
        <h2>Filters</h2>
        <div className="filters">
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="">All Types</option>
            {types.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}>
            <option value="">All Severities</option>
            <option>Low</option><option>Medium</option><option>High</option>
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option>Active</option><option>In Progress</option><option>Fixed</option>
          </select>
          <input placeholder="Search hazards..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <ul className="clean" id="hazardList">
          {filteredHazards.length ? filteredHazards.map((h, i) => (
            <li key={h.id ?? i}>
              <span>{h.type} — {h.location || 'Unknown'} <span style={{ color: 'var(--muted)' }}>({h.reported_by || 'Anonymous'})</span></span>
              <span className={`badge ${(h.severity || '').toLowerCase()}`}>{h.severity}</span>
            </li>
          )) : <li style={{ color: 'var(--muted)' }}>Koi hazard nahi mila</li>}
        </ul>
      </div>

      <div className="grid">
        <div className="panel">
          <h2>Hazards by Type</h2>
          <canvas ref={typeChartRef} height={140} />
        </div>
        <div className="panel">
          <h2>Severity Breakdown</h2>
          <canvas ref={severityChartRef} height={140} />
        </div>
      </div>

      <div className="grid">
        <div className="panel">
          <h2>Recent Reports</h2>
          <ul className="clean" id="recentReports">
            {recentReports.length ? recentReports.map((h, i) => (
              <li key={h.id ?? i}>
                <span>{h.type} — {h.location || 'Unknown'}</span>
                <span style={{ color: 'var(--muted)' }}>{formatTime(h.reported_at)}</span>
              </li>
            )) : <li style={{ color: 'var(--muted)' }}>Loading...</li>}
          </ul>
        </div>
        <div className="panel">
          <h2>🏆 Top Contributors</h2>
          <ul className="clean" id="leaderboard">
            {leaderboard.length ? leaderboard.map(([name, count], i) => (
              <li key={name}>
                <span><span className="rank">#{i + 1}</span>{name}</span>
                <span className="badge">{count} reports</span>
              </li>
            )) : <li style={{ color: 'var(--muted)' }}>Koi data nahi</li>}
          </ul>
        </div>
      </div>
    </>
  );
}