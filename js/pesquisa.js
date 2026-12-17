(function () {
    var botaoLupa = document.getElementById("search-toggle");
    var iconeLupa = document.getElementById("search-toggle-icon");
    var painel = document.getElementById("global-search");
    var formulario = document.getElementById("search-form");
    var campo = document.getElementById("search-input");
    var mensagem = document.getElementById("search-message");
    var listaResultados = document.getElementById("search-results");

    if (!botaoLupa || !painel || !campo || !mensagem || !listaResultados) {
        return;
    }

    // Todas as páginas definem o raizDoSite e carregam o js/dados.js antes deste ficheiro.
    var prefixo = raizDoSite;
    var MENSAGEM_INICIAL = "Search activities, dates, formats, locations, categories or competencies.";

    // Mostra o botão da lupa (estava com display: none no HTML para quem não tem JS)
    botaoLupa.style.display = "flex";

    // Tira os espaços (e as mudanças de linha) do princípio e do fim de um texto, com uma expressão regular:
    // ^\s+ são os espaços do princípio e \s+$ os do fim. Ex.: "  Ana  " passa a "Ana".
    function semEspacosNasPontas(texto) {
        return texto.replace(/^\s+|\s+$/g, "");
    }

    // Prepara um texto para entrar no innerHTML: o "&" e o "<" passam a "&amp;" e "&lt;", para o que a
    // pessoa escreveu aparecer tal e qual e nunca ser lido como HTML.
    function paraHtml(texto) {
        return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    }

    // Normaliza texto (minúsculas e sem acentos, para "Poznan" encontrar "Poznań" e vice-versa)
    function normalizar(texto) {
        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    function abrirPesquisa() {
        painel.style.display = "block";
        botaoLupa.setAttribute("aria-expanded", "true");
        if (iconeLupa) {
            iconeLupa.src = prefixo + "img/icons/close.svg";
            iconeLupa.alt = "Close search";
        }
        campo.focus();
    }

    function fecharPesquisa(devolverFoco) {
        painel.style.display = "none";
        botaoLupa.setAttribute("aria-expanded", "false");
        if (iconeLupa) {
            iconeLupa.src = prefixo + "img/icons/search.svg";
            iconeLupa.alt = "Open search";
        }
        if (devolverFoco) {
            botaoLupa.focus();
        }
    }

    botaoLupa.addEventListener("click", function () {
        var aberta = botaoLupa.getAttribute("aria-expanded") === "true";
        if (aberta) {
            fecharPesquisa(true);
        } else {
            abrirPesquisa();
        }
    });

    // Fecha com Escape em qualquer ponto dentro do painel ou do botão, devolvendo foco à lupa
    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape" && botaoLupa.getAttribute("aria-expanded") === "true") {
            evento.preventDefault();
            fecharPesquisa(true);
        }
    });

    // Impede recarregar a página ao carregar no Enter dentro do formulário e leva o foco ao primeiro resultado
    if (formulario) {
        formulario.addEventListener("submit", function (evento) {
            evento.preventDefault();
            var primeiraLigacao = document.getElementById("search-result-0");
            if (primeiraLigacao) {
                primeiraLigacao.focus();
            }
        });
    }

    // Constrói o índice pesquisável a partir de js/dados.js
    function construirIndice() {
        var indice = [];

        for (var i = 0; i < atividades.length; i++) {
            var a = atividades[i];
            var textoAtividade = [
                a.titulo,
                a.data,
                a.local,
                a.formato,
                a.descricao,
                a.categorias.join(" "),
                a.competencias.join(" ")
            ].join(" ");

            indice.push({
                tipo: "Activity",
                titulo: a.titulo,
                detalhe: a.data + " · " + a.formato + " · " + a.local,
                url: prefixo + a.pagina,
                busca: normalizar(textoAtividade)
            });
        }

        for (var c = 0; c < competencias.length; c++) {
            var comp = competencias[c];
            indice.push({
                tipo: "Competence",
                titulo: comp.nome,
                detalhe: comp.descricao,
                url: prefixo + comp.pagina,
                busca: normalizar(comp.nome + " " + comp.descricao)
            });
        }

        for (var p = 0; p < paginas.length; p++) {
            var pag = paginas[p];
            indice.push({
                tipo: "Page",
                titulo: pag.titulo,
                detalhe: pag.detalhe,
                url: prefixo + pag.pagina,
                busca: normalizar(pag.titulo + " " + pag.detalhe + " " + pag.palavras)
            });
        }

        return indice;
    }

    var indiceGlobal = construirIndice();

    // Verifica se TODAS as palavras pesquisadas aparecem no item (ex.: "viseu 2025")
    function corresponde(item, termos) {
        for (var i = 0; i < termos.length; i++) {
            if (item.busca.indexOf(termos[i]) === -1) {
                return false;
            }
        }
        return true;
    }

    function mostrarResultados(resultados, consultaOriginal) {
        listaResultados.innerHTML = "";

        if (consultaOriginal === "") {
            mensagem.innerHTML = MENSAGEM_INICIAL;
            return;
        }

        if (resultados.length === 0) {
            mensagem.innerHTML = 'No results found for "' + paraHtml(consultaOriginal) + '".';
            return;
        }

        mensagem.innerHTML =
            resultados.length +
            (resultados.length === 1 ? " result" : " results") +
            ' for "' + paraHtml(consultaOriginal) + '":';

        for (var i = 0; i < resultados.length; i++) {
            var res = resultados[i];
            var li = document.createElement("li");
            li.className = "global-search-item";

            // Cada ligação tem o id search-result-0, search-result-1, ..., para o Enter levar o foco à primeira
            var link = document.createElement("a");
            link.className = "global-search-link";
            link.id = "search-result-" + i;
            link.href = res.url;

            var badge = document.createElement("span");
            badge.className = "global-search-type";
            badge.innerHTML = paraHtml(res.tipo);

            var titulo = document.createElement("span");
            titulo.className = "global-search-title";
            titulo.innerHTML = paraHtml(res.titulo);

            var detalhe = document.createElement("span");
            detalhe.className = "global-search-detail";
            detalhe.innerHTML = paraHtml(res.detalhe);

            link.appendChild(badge);
            link.appendChild(titulo);
            link.appendChild(detalhe);
            li.appendChild(link);
            listaResultados.appendChild(li);
        }
    }

    campo.addEventListener("input", function () {
        var textoOriginal = semEspacosNasPontas(campo.value);
        var textoLimpo = normalizar(textoOriginal);

        if (textoLimpo === "") {
            mostrarResultados([], "");
            return;
        }

        var termos = textoLimpo.split(/\s+/);
        var encontrados = [];

        for (var i = 0; i < indiceGlobal.length; i++) {
            if (corresponde(indiceGlobal[i], termos)) {
                encontrados.push(indiceGlobal[i]);
            }
        }

        mostrarResultados(encontrados, textoOriginal);
    });

    // Navegação por teclado com setas para cima e para baixo (↑ ↓)
    painel.addEventListener("keydown", function (evento) {
        if (evento.key !== "ArrowDown" && evento.key !== "ArrowUp") {
            return;
        }

        var ligacoes = listaResultados.querySelectorAll("a");
        if (ligacoes.length === 0) {
            return;
        }

        var ativo = document.activeElement;
        var indiceAtual = -1;
        for (var i = 0; i < ligacoes.length; i++) {
            if (ligacoes[i] === ativo) {
                indiceAtual = i;
                break;
            }
        }

        evento.preventDefault();

        if (evento.key === "ArrowDown") {
            if (ativo === campo) {
                ligacoes[0].focus();
            } else if (indiceAtual >= 0 && indiceAtual < ligacoes.length - 1) {
                ligacoes[indiceAtual + 1].focus();
            } else {
                campo.focus();
            }
        } else if (evento.key === "ArrowUp") {
            if (ativo === campo) {
                ligacoes[ligacoes.length - 1].focus();
            } else if (indiceAtual > 0) {
                ligacoes[indiceAtual - 1].focus();
            } else {
                campo.focus();
            }
        }
    });
})();