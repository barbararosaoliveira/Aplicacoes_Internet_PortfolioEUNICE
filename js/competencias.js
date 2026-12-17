/* Guarda a competência escolhida no sessionStorage para ativar o filtro na página inicial.
   As ligações têm os ids competence-link-0 a competence-link-7, pela ordem das competências do js/dados.js. */
(function () {
    "use strict";

    function ligarLigacao(posicao) {
        document.getElementById("competence-link-" + posicao).addEventListener("click", function () {
            sessionStorage.setItem("eunice-portfolio-competence", competencias[posicao].nome);
        });
    }

    for (var i = 0; i < competencias.length; i++) {
        ligarLigacao(i);
    }
})();
