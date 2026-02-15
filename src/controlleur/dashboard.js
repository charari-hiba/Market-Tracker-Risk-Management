
const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser) {
  window.location.href = "/src/view/index.html";
}


const userNameEl = document.getElementById("userName");
const displayName = currentUser.name || currentUser.email || 'Utilisateur';
// keep the SVG markup from the HTML; set tooltip and color instead of replacing content
userNameEl.title = displayName;
userNameEl.href = '../view/profile.html';
userNameEl.style.color = '#d8b4fe';

document.querySelectorAll("button[data-target]").forEach(button => {
  button.addEventListener("click", () => {
    const target = button.dataset.target;

    switch (target) {
      case "market":
        window.location.href = "../view/market.html";
        break;

      case "alerts":
        window.location.href = "../view/alerts.html";
        break;

      case "risk":
        window.location.href = "../view/risk.html";
        break;

      default:
        alert("Module inconnu");
    }
  });
});



