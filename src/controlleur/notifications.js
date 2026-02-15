const NOTIF_API = 'http://localhost:3001/notifications';
let lastNotifId = 0;
let audioCtx = null;

function getAuthHeaders() {
  const token = localStorage.getItem("access_token");
  return {
    "Content-Type": "application/json",
    ...(token && { "Authorization": `Bearer ${token}` })
  };
}

function createNotifWidget() {
  const w = document.createElement('div');
  w.id = 'notifWidget';
  w.style.position = 'fixed';
  w.style.top = '10px';
  w.style.right = '10px';
  w.style.zIndex = 9999;

  w.innerHTML = `
    <button id="notifBtn" style="font-size:20px;position:relative;padding:6px">🔔<span id="notifCount" style="position:absolute;top:-6px;right:-6px;background:#e11d48;color:white;border-radius:50%;padding:2px 6px;font-size:12px;display:none">0</span></button>
    <div id="notifList" style="display:none;background:#fff;color:#000;max-width:320px;box-shadow:0 6px 18px rgba(0,0,0,.2);border-radius:6px;margin-top:8px;overflow:auto;max-height:400px"></div>
  `;

  document.body.appendChild(w);

  document.getElementById('notifBtn').addEventListener('click', async () => {
    const list = document.getElementById('notifList');
    if (list.style.display === 'none') {
      await loadNotifications(true);
      list.style.display = 'block';
    } else {
      list.style.display = 'none';
    }
  });

  // try to create AudioContext early so subsequent beeps are fast.
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') {
      // resume on the next user gesture
      const resumeOnce = () => {
        audioCtx.resume().catch(() => { });
        window.removeEventListener('click', resumeOnce);
      };
      window.addEventListener('click', resumeOnce);
    }
  } catch (e) {
    audioCtx = null;
  }
}

function playBeep() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.value = 1000;
    g.gain.value = 0.06;
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    setTimeout(() => {
      try { o.stop(); } catch (e) { }
    }, 140);
  } catch (e) {
    // fallback no-op
  }
}

function getSeenIds() {
  try {
    const raw = localStorage.getItem('seenNotificationIds');
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function markSeenId(id) {
  try {
    const ids = getSeenIds();
    if (!ids.includes(id)) {
      ids.unshift(id);
      // keep list bounded
      localStorage.setItem('seenNotificationIds', JSON.stringify(ids.slice(0, 200)));
    }
  } catch (e) { }
}

function showToast(id, message) {
  // don't show if already seen across pages
  const seen = getSeenIds();
  if (seen.includes(id)) return;

  let t = document.getElementById('globalToast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'globalToast';
    t.style.position = 'fixed';
    t.style.top = '12px';
    t.style.left = '50%';
    t.style.transform = 'translateX(-50%)';
    t.style.zIndex = 10000;
    t.style.background = '#111827';
    t.style.color = '#fff';
    t.style.padding = '10px 16px';
    t.style.borderRadius = '8px';
    t.style.boxShadow = '0 6px 18px rgba(0,0,0,.2)';
    t.style.fontSize = '14px';
    t.style.opacity = '0';
    t.style.transition = 'opacity 220ms ease, transform 220ms ease';
    document.body.appendChild(t);
  }
  t.textContent = message;
  requestAnimationFrame(() => {
    t.style.opacity = '1';
    t.style.transform = 'translateX(-50%) translateY(0)';
  });
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(-50%) translateY(-6px)';
  }, 4000);

  markSeenId(id);
}

async function loadNotifications(markReadOnOpen = false) {
  try {
    const res = await fetch(NOTIF_API, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return;
    const data = await res.json();
    const listEl = document.getElementById('notifList');
    const countEl = document.getElementById('notifCount');

    // count unread
    const unread = data.filter(n => !n.read);
    if (unread.length > 0) {
      countEl.style.display = 'inline-block';
      countEl.textContent = unread.length;
    } else {
      countEl.style.display = 'none';
    }

    // render list (rebuild message using structured fields to avoid showing 0.00$)
    const assetLabelMap = { gold: 'XAU', silver: 'XAG' };
    const fmtPrice = v => (Number(v).toFixed(2) + '$');
    const fmtNum = v => Number(v).toFixed(2);
    listEl.innerHTML = data.map(n => {
      let message = n.message || '';
      if (n.asset) {
        const assetLabel = assetLabelMap[n.asset] || n.asset.toUpperCase();
        const isRsi = n.condition && n.condition.startsWith('rsi');
        const target = n.target !== null && n.target !== undefined ? (isRsi ? fmtNum(n.target) : fmtPrice(n.target)) : 'valeur cible inconnue';
        const price = n.price !== null && n.price !== undefined && Number(n.price) !== 0 ? (isRsi ? fmtNum(n.price) : fmtPrice(n.price)) : 'valeur actuelle inconnue';
        if (isRsi) {
          message = `${assetLabel} RSI ${n.condition === 'rsi_above' ? '>' : '<'} ${target} triggered at ${price}`;
        } else {
          message = `${assetLabel} ${n.condition === 'above' ? '>' : '<'} ${target} triggered at ${price}`;
        }
      }
      return `
      <div style="padding:10px;border-bottom:1px solid #eee">
        <div style="font-size:14px">${message}</div>
        <div style="font-size:12px;color:#666">${new Date(n.createdAt).toLocaleString()}</div>
      </div>
    `;
    }).join('');

    // browser notification + sound + toast for new ones (only if not already seen)
    if (data.length > 0 && data[0].id !== lastNotifId) {
      const newest = data[0];
      const seen = getSeenIds().includes(newest.id);
      if (!seen) {
        // reconstruct message for newest similarly to avoid 0.00$
        const n = newest;
        const assetLabel = assetLabelMap[n.asset] || (n.asset ? n.asset.toUpperCase() : 'ALERTE');
        const isRsi = n.condition && n.condition.startsWith('rsi');
        const target = n.target !== null && n.target !== undefined ? (isRsi ? fmtNum(n.target) : fmtPrice(n.target)) : 'valeur cible inconnue';
        const price = n.price !== null && n.price !== undefined && Number(n.price) !== 0 ? (isRsi ? fmtNum(n.price) : fmtPrice(n.price)) : 'valeur actuelle inconnue';
        const toastMsg = n.asset ? (isRsi ? `${assetLabel} RSI ${n.condition === 'rsi_above' ? '>' : '<'} ${target} triggered at ${price}` : `${assetLabel} ${n.condition === 'above' ? '>' : '<'} ${target} triggered at ${price}`) : (n.message || 'Nouvelle alerte');

        if (Notification.permission === 'granted') {
          try { new Notification('Nouvelle alerte', { body: toastMsg }); } catch (e) { }
        }
        playBeep();
        showToast(newest.id, toastMsg);
      }
      lastNotifId = newest.id;
    }

    if (markReadOnOpen && data.length > 0) {
      // mark all as read locally (call API per item)
      for (const n of data.filter(x => !x.read)) {
        fetch(`${NOTIF_API}/${n.id}/read`, {
          method: 'PATCH',
          headers: getAuthHeaders()
        }).catch(() => { });
      }
      // refresh counts
      setTimeout(loadNotifications, 500);
    }
  } catch (e) {
    console.error('Erreur notifications:', e);
  }
}

// init widget if DOM ready and user is authenticated
window.addEventListener('load', () => {
  if (typeof document === 'undefined') return;

  // Only initialize widget if user has valid access token
  const token = localStorage.getItem('access_token');
  if (!token) return; // Not logged in, don't show widget

  createNotifWidget();
  // request permission for browser notifications (if not already)
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => { });
  }
  // first load
  loadNotifications();
  // poll every 5s for faster notification detection
  setInterval(loadNotifications, 5000);
});