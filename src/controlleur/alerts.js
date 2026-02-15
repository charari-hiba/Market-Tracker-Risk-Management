

const user = JSON.parse(localStorage.getItem("currentUser"));
if (!user) window.location.href = "../view/index.html";

// Add animation styles for alert list items
if (!document.getElementById('alertsAnimationStyle')) {
  const style = document.createElement('style');
  style.id = 'alertsAnimationStyle';
  style.innerHTML = `
    @keyframes fadeInLeft {
      from { opacity: 0; transform: translateX(-20px); }
      to { opacity: 1; transform: translateX(0); }
    }
    li.animate-in { animation: fadeInLeft 0.4s ease-out forwards; opacity: 0; }
  `;
  document.head.appendChild(style);
}

if ("Notification" in window && Notification.permission !== "granted") {
  Notification.requestPermission();
}

let alerts = [];
const assetSelectEl = document.getElementById('asset');
const assetSearchEl = document.getElementById('assetSearchAlerts');
let alertsAssetOptions = [];

// ---- Inline alert API functions (restored from previous service)
const API_URL = "http://localhost:3001/alerts";

function getAuthHeaders() {
  const token = localStorage.getItem("access_token");
  return {
    "Content-Type": "application/json",
    ...(token && { "Authorization": `Bearer ${token}` })
  };
}

async function apiFetchAlerts() {
  try {
    const response = await fetch(API_URL, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error("Erreur réseau");
    return await response.json();
  } catch (error) {
    console.error("Erreur récupération alertes:", error);
    throw error;
  }
}

async function apiAddAlert(asset, condition, target) {
  if (!Number.isFinite(target)) {
    throw new Error("Valeur cible invalide");
  }
  if (condition.startsWith('rsi')) {
    if (target < 0 || target > 100) {
      throw new Error('La valeur RSI doit être entre 0 et 100');
    }
  } else {
    if (target <= 0) {
      throw new Error('Le prix doit être supérieur à 0');
    }
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ asset, condition, target })
    });

    if (!response.ok) {
      throw new Error("Erreur lors de l'ajout");
    }

    return await response.json();
  } catch (error) {
    console.error("Erreur ajout alerte:", error);
    throw error;
  }
}

async function apiToggleAlert(id) {
  try {
    const response = await fetch(`${API_URL}/${id}/toggle`, {
      method: "PATCH",
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error("Erreur toggle alerte");
    return await response.json();
  } catch (error) {
    console.error("Erreur toggle alerte:", error);
    throw error;
  }
}

async function apiDeleteAlert(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error("Erreur suppression alerte");
    // Try to parse JSON if there's content, otherwise just return success
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    return { success: true };
  } catch (error) {
    console.error("Erreur suppression alerte:", error);
    throw error;
  }
}

function formatAlertDisplayLocal(alert) {
  const assetLabelMap = { gold: 'XAU', silver: 'XAG' };
  const assetLabel = assetLabelMap[alert.asset] || alert.asset.toUpperCase();
  const isRsi = alert.condition && alert.condition.startsWith('rsi');
  const fmtPrice = v => (Number(v).toFixed(2) + '$');
  const fmtNum = v => Number(v).toFixed(2);
  const condSymbol = (() => {
    if (alert.condition === 'above') return '>';
    if (alert.condition === 'below') return '<';
    if (alert.condition === 'rsi_above') return 'RSI >';
    if (alert.condition === 'rsi_below') return 'RSI <';
    return alert.condition;
  })();

  return {
    display: `${assetLabel} ${condSymbol} ${isRsi ? fmtNum(alert.target) : fmtPrice(alert.target)}`,
    isTriggered: alert.triggered,
    isActive: alert.active
  };
}

// ===== Gestion de la recherche d'actifs =====
function initAlertsAssetSearch() {
  if (!assetSelectEl) return;
  alertsAssetOptions = Array.from(assetSelectEl.querySelectorAll('option')).map(o => ({
    value: o.value,
    text: o.textContent.trim(),
    group: o.parentElement && o.parentElement.tagName === 'OPTGROUP' ? o.parentElement.label : ''
  }));

  if (assetSearchEl) {
    assetSearchEl.addEventListener('input', e => {
      renderAlertsAssetOptions((e.target.value || '').trim().toLowerCase());
    });
  }

  renderAlertsAssetOptions('');
}

function renderAlertsAssetOptions(filter) {
  if (!assetSelectEl) return;
  const groups = {};
  alertsAssetOptions.forEach(opt => {
    const t = opt.text.toLowerCase();
    const v = opt.value.toLowerCase();
    if (!filter || t.includes(filter) || v.includes(filter)) {
      if (!groups[opt.group]) groups[opt.group] = [];
      groups[opt.group].push(opt);
    }
  });

  assetSelectEl.innerHTML = '';
  for (const label of Object.keys(groups)) {
    const opts = groups[label];
    if (label) {
      const g = document.createElement('optgroup');
      g.label = label;
      opts.forEach(o => {
        const el = document.createElement('option');
        el.value = o.value;
        el.textContent = o.text;
        g.appendChild(el);
      });
      assetSelectEl.appendChild(g);
    } else {
      opts.forEach(o => {
        const el = document.createElement('option');
        el.value = o.value;
        el.textContent = o.text;
        assetSelectEl.appendChild(el);
      });
    }
  }
}

// ===== Chargement et affichage =====
async function loadAndDisplayAlerts() {
  try {
    alerts = await apiFetchAlerts();
    displayAlerts();
    checkTriggeredAlerts();
  } catch (error) {
    console.error("Erreur chargement alertes:", error);
  }
}

function displayAlerts() {
  const list = document.getElementById("alertList");
  list.innerHTML = "";

  alerts.forEach((alert, idx) => {
    const li = document.createElement("li");
    li.className = "animate-in rounded-lg p-4 border flex items-center justify-between";
    li.style.animationDelay = `${idx * 0.05}s`;
    li.style.border = alert.triggered ? "2px solid #ef4444" : "1px solid rgba(255,255,255,0.1)";
    li.style.backgroundColor = alert.triggered ? "rgba(239, 68, 68, 0.1)" : "rgba(255,255,255,0.05)";

    const displayInfo = formatAlertDisplayLocal(alert);

    li.innerHTML = `
      <span style="color:${alert.active ? "#10b981" : "#999"}; font-weight:600">
        ${displayInfo.display}
        ${displayInfo.isTriggered ? " 🔥 DÉCLENCHÉ" : ""}
      </span>
      <div class="flex gap-2">
        <button onclick="handleToggleAlert(${alert.id})" class="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-sm transition-all">
          ${alert.active ? "Désactiver" : "Activer"}
        </button>
        <button onclick="handleDeleteAlert(${alert.id})" class="px-2 py-1 rounded bg-red-600/20 hover:bg-red-600/40 text-sm text-red-400 transition-all">Supprimer</button>
      </div>
    `;
    list.appendChild(li);
  });
}

// ===== Gestion des événements =====
async function handleAddAlert() {
  try {
    const asset = document.getElementById("asset").value;
    const condition = document.getElementById("condition").value;
    const target = Number(document.getElementById("targetPrice").value);

    // La validation est dans AlertService.addAlert
    await apiAddAlert(asset, condition, target);

    // Réinitialiser le formulaire
    document.getElementById("targetPrice").value = "";

    // Recharger les alertes
    await loadAndDisplayAlerts();
  } catch (error) {
    alert("Erreur: " + error.message);
  }
}

async function handleToggleAlert(id) {
  try {
    await apiToggleAlert(id);
    await loadAndDisplayAlerts();
  } catch (error) {
    alert("Erreur: " + error.message);
  }
}

async function handleDeleteAlert(id) {
  if (!confirm("Supprimer cette alerte ?")) return;
  try {
    await apiDeleteAlert(id);
    await loadAndDisplayAlerts();
  } catch (error) {
    alert("Erreur: " + error.message);
  }
}

// Compatibilité : anciennes pages utilisaient `addAlert`, `toggleAlert`, `deleteAlert`
function addAlert() {
  return handleAddAlert();
}



// ===== Gestion des notifications =====
function checkTriggeredAlerts() {
  alerts.forEach(alert => {
    if (alert.triggered && alert.active) {
      notify(alert);
    }
  });
}

function notify(alert) {
  if (Notification.permission === "granted") {
    const assetLabelMap = { gold: 'XAU', silver: 'XAG' };
    const assetLabel = assetLabelMap[alert.asset] || alert.asset.toUpperCase();
    const fmt = v => (Number(v).toFixed(2) + '$');
    new Notification(`Alerte: ${assetLabel}`, {
      body: `Le prix a atteint la cible de ${fmt(alert.target)} (prix actuel ${fmt(alert.price)})`
    });
  }
}

// ===== Initialisation =====
initAlertsAssetSearch();
loadAndDisplayAlerts();
setInterval(loadAndDisplayAlerts, 10000);
