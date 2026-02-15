

const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) {
  window.location.href = "/src/view/index.html";
}

// ===== Affichage du profil =====
// ===== Affichage du profil =====
function displayProfile(updateInputs = false) {
  const nameEl = document.getElementById("profileName");
  const emailEl = document.getElementById("profileEmail");
  const phoneEl = document.getElementById("profilePhone");
  const editName = document.getElementById("editName");
  const editPhone = document.getElementById("editPhone");

  if (nameEl) nameEl.textContent = currentUser.name || "Utilisateur";
  if (emailEl) emailEl.textContent = currentUser.email || "";
  if (phoneEl) phoneEl.textContent = currentUser.phone || "";

  if (updateInputs) {
    if (editName) editName.value = currentUser.name || "";
    if (editPhone) editPhone.value = currentUser.phone || "";
  }
}

// ===== Gestion des événements =====
async function handleUpdateProfile() {
  try {
    const nameEl = document.getElementById("editName");
    const phoneEl = document.getElementById("editPhone");
    const name = nameEl ? nameEl.value.trim() : (currentUser.name || "");
    const phone = phoneEl ? phoneEl.value.trim() : (currentUser.phone || "");

    if (!name) {
      throw new Error("Le nom est obligatoire");
    }

    // Validation de l'ID utilisateur
    if (!currentUser.id) {
      throw new Error("ID utilisateur manquant. Veuillez vous reconnecter.");
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      throw new Error("Session expirée. Veuillez vous reconnecter.");
    }

    // Appel API inline (anciennement UserService.updateProfile)
    console.log(`Envoi de la mise à jour pour l'utilisateur ${currentUser.id}...`);
    const response = await fetch(`http://localhost:3001/users/${currentUser.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ name, phone })
    });

    if (!response.ok) {
      console.error("Erreur serveur:", response.status, response.statusText);
      let errorMsg = "Erreur mise à jour profil";
      try {
        const errData = await response.json();
        errorMsg = errData.message || errorMsg;
      } catch (e) {
        // Ignorer si le body n'est pas du JSON
      }
      throw new Error(`${errorMsg} (${response.status})`);
    }

    const updated = await response.json();

    // Mettre à jour la session locale
    currentUser.name = updated.name;
    currentUser.phone = updated.phone;
    localStorage.setItem("currentUser", JSON.stringify(currentUser));

    // Vider les inputs après succès
    if (nameEl) nameEl.value = "";
    if (phoneEl) phoneEl.value = "";

    // Feedback utilisateur
    const msgEl = document.getElementById("updateMsg");
    if (msgEl) {
      msgEl.textContent = "✅ Profil mis à jour avec succès";
      setTimeout(() => {
        msgEl.textContent = "";
        displayProfile(false);
      }, 2000);
    } else {
      displayProfile(false);
    }
  } catch (error) {
    const msgEl = document.getElementById("updateMsg");
    if (msgEl) {
      msgEl.textContent = "❌ " + error.message;
      setTimeout(() => msgEl.textContent = "", 3000);
    }
    console.error("Erreur update profile:", error);
  }
}

async function handleChangePassword() {
  try {
    const current = document.getElementById("currentPassword").value;
    const newPass = document.getElementById("newPassword").value;
    const confirm = document.getElementById("confirmPassword").value;

    if (newPass !== confirm) {
      throw new Error("Les mots de passe ne correspondent pas");
    }

    // Appel API inline (anciennement UserService.changePassword)
    const resp = await fetch(`http://localhost:3001/users/${currentUser.id}/password`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("access_token")}`
      },
      body: JSON.stringify({ currentPassword: current, newPassword: newPass })
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.message || "Erreur changement mot de passe");
    }

    // Feedback utilisateur
    const msgEl = document.getElementById("passwordMsg");
    if (msgEl) {
      msgEl.textContent = "✅ Mot de passe modifié avec succès";
      setTimeout(() => msgEl.textContent = "", 3000);
    }

    // Réinitialiser le formulaire
    document.getElementById("currentPassword").value = "";
    document.getElementById("newPassword").value = "";
    document.getElementById("confirmPassword").value = "";
  } catch (error) {
    const msgEl = document.getElementById("passwordMsg");
    if (msgEl) {
      msgEl.textContent = "❌ " + error.message;
    }
    console.error("Erreur change password:", error);
  }
}

function handleLogout() {
  if (!confirm("Êtes-vous sûr de vouloir vous déconnecter ?")) return;
  // Clear session (inline)
  localStorage.removeItem("currentUser");
  localStorage.removeItem("access_token");
  window.location.href = "/src/view/index.html";
}

// ===== Initialisation =====
(() => {
  // Attacher listeners aux boutons si présents
  const saveBtn = document.getElementById("saveProfileBtn");
  const changePassBtn = document.getElementById("changePasswordBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  if (saveBtn) saveBtn.addEventListener("click", handleUpdateProfile);
  if (changePassBtn) changePassBtn.addEventListener("click", handleChangePassword);
  if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);

  displayProfile(false);
})();
