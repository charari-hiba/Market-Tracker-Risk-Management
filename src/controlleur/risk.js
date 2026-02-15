

const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) {
  window.location.href = "/src/view/index.html";
}

let calculHistory = [];

// ===== Calcul de risque (API) =====
async function calculate() {
  try {
    const capital = Number(document.getElementById("capital").value);
    const riskPercent = Number(document.getElementById("riskPercent").value);
    const entry = Number(document.getElementById("entry").value);
    const stop = Number(document.getElementById("stop").value);
    const take = Number(document.getElementById("take").value);

    // Validation basique
    if (!capital || !riskPercent || !entry || !stop || !take) {
      alert("Tous les champs sont requis");
      return;
    }

    if (capital <= 0 || riskPercent <= 0 || entry <= 0) {
      alert("Les valeurs doivent être positives");
      return;
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      alert("Vous devez être connecté");
      window.location.href = "/src/view/index.html";
      return;
    }

    const response = await fetch('http://localhost:3001/risk/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ capital, riskPercent, entry, stop, take })
    });

    if (!response.ok) {
      throw new Error("Erreur lors du calcul");
    }

    const result = await response.json();

    // Afficher les résultats
    displayResults(result);

    // Rafraîchir l'historique (car le calcul est sauvegardé auto par le back)
    loadHistoryFromAPI();

  } catch (error) {
    console.error("Erreur calcul:", error);
    alert("Erreur: " + error.message);
  }
}

function displayHistory() {
  const historyEl = document.getElementById("history");
  if (!historyEl) return;

  historyEl.innerHTML = calculHistory.map((calc, idx) => `
    <li class="text-sm text-gray-300">
      <strong>${calc.timestamp}</strong> | 
      Capital: ${Number(calc.capital).toFixed(2)}$ | 
      Risque: ${calc.riskPercent}% | 
      Entry: ${Number(calc.entry).toFixed(2)}$ | 
      Perte Max: ${Number(calc.maxLoss).toFixed(2)}$ | 
      R:R ${Number(calc.riskRewardRatio).toFixed(2)}:1
    </li>
  `).join('');
}

function displayResults(results) {
  const fmtMoney = v => Number(v).toFixed(2) + '$';
  const fmtNum = v => Number(v).toFixed(2);

  document.getElementById("loss").textContent = fmtMoney(results.maxLoss);
  document.getElementById("position").textContent = fmtNum(results.positionSize);
  document.getElementById("gain").textContent = fmtMoney(results.potentialGain);
  document.getElementById("rr").textContent = fmtNum(results.riskRewardRatio);
}

async function loadHistoryFromAPI() {
  try {
    const token = localStorage.getItem("access_token");
    if (!token) return;

    const response = await fetch('http://localhost:3001/risk/history', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const history = await response.json();
      // Adapter le format pour l'affichage (le back renvoie createdAt, le front attend timestamp)
      calculHistory = history.map(h => ({
        ...h,
        timestamp: new Date(h.createdAt).toLocaleString()
      }));
      displayHistory();
    }
  } catch (error) {
    console.error("Erreur chargement historique:", error);
  }
}

// ===== Initialisation =====
loadHistoryFromAPI();
