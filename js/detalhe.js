(function () {
    "use strict";

    // 1. Guarda o ID da atividade no sessionStorage ao clicar em "Share your experience"
    var btnShare = document.querySelector(".btn-share-experience");
    if (btnShare) {
        btnShare.addEventListener("click", function () {
            var activityId = this.getAttribute("data-activity-id");
            if (activityId) {
                sessionStorage.setItem("eunice-portfolio-activity", activityId);
            }
        });
    }

    // 2. Botão "Show more / Show less" (só esconde o texto longo se houver JS e conteúdo)
    var longText = document.getElementById("activity-long-text");
    var btnToggle = document.getElementById("btn-toggle-description");

    if (longText && btnToggle && longText.textContent.trim() !== "") {
        // Estado inicial com JS ativo: esconde o texto longo e mostra o botão
        longText.hidden = true;
        btnToggle.hidden = false;
        btnToggle.setAttribute("aria-expanded", "false");

        btnToggle.addEventListener("click", function () {
            var isExpanded = btnToggle.getAttribute("aria-expanded") === "true";

            if (isExpanded) {
                longText.hidden = true;
                btnToggle.setAttribute("aria-expanded", "false");
                btnToggle.textContent = "Show more \u2193";
            } else {
                longText.hidden = false;
                btnToggle.setAttribute("aria-expanded", "true");
                btnToggle.textContent = "Show less \u2191";
            }
        });
    }
})();