(function () {
    // Só corre enquanto o rato ou o foco estão no cartão, por isso não precisa de botão de pausa.
    var prefixo = raizDoSite;
    var INTERVALO_MS = 2000;

    function obterAtividadePorId(id) {
        for (var i = 0; i < atividades.length; i++) {
            if (atividades[i].id === id) {
                return atividades[i];
            }
        }
        return null;
    }

    function iniciarSlideshowCartao(cartao, atividade) {
        var imagem = document.getElementById("activity-image-" + atividade.id);
        if (!imagem || !atividade.slideshow || atividade.slideshow.length < 2) {
            return;
        }

        var temporizador = null;
        var indiceAtual = 0;
        var ativo = false;

        // Pré-carrega as imagens seguintes para a troca não piscar
        for (var i = 1; i < atividade.slideshow.length; i++) {
            var pre = new Image();
            pre.src = prefixo + atividade.slideshow[i];
        }

        function avancar() {
            if (!ativo) {
                return;
            }
            indiceAtual = (indiceAtual + 1) % atividade.slideshow.length;
            imagem.src = prefixo + atividade.slideshow[indiceAtual];
            temporizador = setTimeout(avancar, INTERVALO_MS);
        }

        function comecar() {
            if (ativo) {
                return;
            }
            ativo = true;
            temporizador = setTimeout(avancar, INTERVALO_MS);
        }

        function parar() {
            ativo = false;
            if (temporizador !== null) {
                clearTimeout(temporizador);
                temporizador = null;
            }
            indiceAtual = 0;
            imagem.src = prefixo + atividade.slideshow[0];
        }

        cartao.addEventListener("mouseenter", comecar);
        cartao.addEventListener("mouseleave", parar);
        cartao.addEventListener("focusin", comecar);
        cartao.addEventListener("focusout", function (evento) {
            // Só para se o foco saiu mesmo para fora do cartão
            if (!cartao.contains(evento.relatedTarget)) {
                parar();
            }
        });
    }

    // Os 26 cartões estão escritos no HTML e os filtros só os escondem, por isso ligam-se uma só vez.
    function ligarTodosOsCartoes() {
        for (var i = 0; i < atividades.length; i++) {
            var cartao = document.getElementById("activity-" + atividades[i].id);
            if (cartao) {
                iniciarSlideshowCartao(cartao, atividades[i]);
            }
        }
    }

    ligarTodosOsCartoes();
})();
