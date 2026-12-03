/* Guarda a competência escolhida no sessionStorage para ativar o filtro na página inicial */
(function () {
    "use strict";

    var links = document.querySelectorAll(".competence-link");

    for (var i = 0; i < links.length; i++) {
        links[i].addEventListener("click", function () {
            var competencia = this.textContent.trim();
            if (competencia) {
                sessionStorage.setItem("eunice-portfolio-competence", competencia);
            }
        });
    }
})();