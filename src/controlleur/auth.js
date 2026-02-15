
const API_URL = "http://localhost:3001/auth";

/**
 * Enregistre un nouvel utilisateur
 */
async function register() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const msg = document.getElementById("msg");

  if (!name || !email || !password) {
    msg.textContent = "Tous les champs sont obligatoires";
    msg.style.color = "red";
    return;
  }

  try {
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();

    if (response.ok) {
      msg.textContent = "Inscription réussie ! Redirection...";
      msg.style.color = "green";
      setTimeout(() => {
        window.location.href = "../view/index.html";
      }, 1500);
    } else {
      msg.textContent = data.message || "Erreur lors de l'inscription";
      msg.style.color = "red";
    }
  } catch (error) {
    console.error("Erreur register:", error);
    msg.textContent = "Erreur serveur - vérifiez que le serveur est lancé";
    msg.style.color = "red";
  }
}

/**
 * Connecte un utilisateur et sauvegarde le token JWT
 */
async function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;
  const msg = document.getElementById("loginMsg");

  if (!email || !password) {
    msg.textContent = "Email et mot de passe obligatoires";
    msg.style.color = "red";
    return;
  }

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    if (response.ok) {
      const data = await response.json();
      localStorage.setItem("access_token", data.access_token);
      // store full user info returned by server (id, email, name)
      if (data.user) {
        localStorage.setItem("currentUser", JSON.stringify(data.user));
      } else {
        localStorage.setItem("currentUser", JSON.stringify({ email }));
      }

      msg.textContent = "Connexion réussie ! Redirection...";
      msg.style.color = "green";
      setTimeout(() => {
        window.location.href = "../view/dashboard.html";
      }, 1000);
    } else {
      msg.textContent = "Email ou mot de passe incorrect";
      msg.style.color = "red";
    }
  } catch (error) {
    console.error("Erreur login:", error);
    msg.textContent = "Erreur serveur - vérifiez que le serveur est lancé";
    msg.style.color = "red";
  }
}
