(function () {
    "use strict";

    // 1. Guarda o ID da atividade no sessionStorage ao clicar em "Share your experience"
    var btnShare = document.getElementById("share-link");
    if (btnShare && typeof idDaAtividade !== "undefined") {
        btnShare.addEventListener("click", function () {
            sessionStorage.setItem("eunice-portfolio-activity", idDaAtividade);
        });
    }

    // 2. Botão "Show more / Show less" (só esconde o texto longo se houver JS e conteúdo)
    var longText = document.getElementById("activity-long-text");
    var btnToggle = document.getElementById("btn-toggle-description");

    if (longText && btnToggle && longText.innerHTML !== "") {
        // Estado inicial com JS ativo: esconde o texto longo e mostra o botão
        longText.style.display = "none";
        btnToggle.style.display = "inline-block";
        btnToggle.setAttribute("aria-expanded", "false");

        btnToggle.addEventListener("click", function () {
            var isExpanded = btnToggle.getAttribute("aria-expanded") === "true";

            if (isExpanded) {
                longText.style.display = "none";
                btnToggle.setAttribute("aria-expanded", "false");
                btnToggle.innerHTML = "Show more &darr;";
            } else {
                longText.style.display = "block";
                btnToggle.setAttribute("aria-expanded", "true");
                btnToggle.innerHTML = "Show less &uarr;";
            }
        });
    }
})();