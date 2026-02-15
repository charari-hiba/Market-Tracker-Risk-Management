
const user = JSON.parse(localStorage.getItem("currentUser"));
if (!user) {
  window.location.href = "../view/index.html";
}

const API_URL = "http://localhost:3001";
let priceChart = null;

// Asset search/filter support
const assetSelect = document.getElementById('assetSelect');
const assetSearch = document.getElementById('assetSearch');
let assetOptions = [];

function initAssetSearch() {
  if (!assetSelect) return;
  // capture original options
  assetOptions = Array.from(assetSelect.querySelectorAll('option')).map(o => ({
    value: o.value,
    text: o.textContent.trim(),
    group: o.parentElement && o.parentElement.tagName === 'OPTGROUP' ? o.parentElement.label : ''
  }));

  if (assetSearch) {
    assetSearch.addEventListener('input', e => {
      renderAssetOptions((e.target.value || '').trim().toLowerCase());
    });
  }

  // initial render to ensure consistent structure
  renderAssetOptions('');
}

function renderAssetOptions(filter) {
  if (!assetSelect) return;
  const groups = {};
  assetOptions.forEach(opt => {
    const t = opt.text.toLowerCase();
    const v = opt.value.toLowerCase();
    if (!filter || t.includes(filter) || v.includes(filter)) {
      if (!groups[opt.group]) groups[opt.group] = [];
      groups[opt.group].push(opt);
    }
  });

  assetSelect.innerHTML = '';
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
      assetSelect.appendChild(g);
    } else {
      opts.forEach(o => {
        const el = document.createElement('option');
        el.value = o.value;
        el.textContent = o.text;
        assetSelect.appendChild(el);
      });
    }
  }
}

async function loadMarketData() {
  const asset = document.getElementById("assetSelect").value;
  try {
    const response = await fetch(`${API_URL}/market/stats?asset=${asset}`);
    const stats = await response.json();
    if (!stats.currentPrice) {
      alert("Aucune donnée disponible. Revoyez dans quelques heures.");
      return;
    }
    document.getElementById("currentPrice").textContent = `$${stats.currentPrice.toFixed(2)}`;
    document.getElementById("maxPrice").textContent = `$${stats.maxPrice.toFixed(2)}`;
    document.getElementById("minPrice").textContent = `$${stats.minPrice.toFixed(2)}`;
    const change24hEl = document.getElementById("change24h");
    change24hEl.textContent = `${stats.change24h.toFixed(2)}%`;
    change24hEl.style.color = stats.change24h >= 0 ? "lightgreen" : "red";
    
    // Display RSI if available
    const rsiEl = document.getElementById("rsi");
    if (rsiEl && stats.rsi !== undefined) {
      rsiEl.textContent = stats.rsi.toFixed(2);
      // Color based on RSI: <30 green (oversold), 30-70 neutral, >70 red (overbought)
      if (stats.rsi < 30) {
        rsiEl.style.color = "lightgreen";
      } else if (stats.rsi > 70) {
        rsiEl.style.color = "red";
      } else {
        rsiEl.style.color = "white";
      }
    }
    if (stats.prices && stats.prices.length > 0) {
      generateChart(stats.prices);
    }
  } catch (error) {
    console.error("Erreur:", error);
    alert("Erreur: " + error.message);
  }
}

function generateChart(pricesData) {
  const ctx = document.getElementById("priceChart").getContext("2d");
  const labels = pricesData.map(p => {
    const date = new Date(p.createdAt);
    return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  });
  const prices = pricesData.map(p => parseFloat(p.price));
  if (priceChart) priceChart.destroy();
  priceChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Prix (USD)",
        data: prices,
        borderColor: "#4CAF50",
        backgroundColor: "rgba(76, 175, 80, 0.1)",
        borderWidth: 2,
        tension: 0.1,
        fill: true,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: true } },
      scales: { y: { beginAtZero: false } }
    },
  });
}

// Initialize search UI then load data
initAssetSearch();
loadMarketData();
// Rafraîchissement automatique toutes les 10 secondes
setInterval(loadMarketData, 10 * 1000);