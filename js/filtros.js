// Filtros das atividades (Bárbara), na página inicial. Há três grupos: tema, competência e ano.
// Dentro de um grupo basta uma das escolhas (OU); entre grupos têm de se cumprir todos (E).
// Os dados de cada cartão vêm do js/dados.js; cada cartão do HTML tem o id "activity-<id>".
// Se a página das competências guardou uma competência no sessionStorage, ela já vem escolhida.

var CHAVE_COMPETENCIA = "eunice-portfolio-competence";

var nomesCompetencias = [];
for (var n = 0; n < competencias.length; n++) {
    nomesCompetencias.push(competencias[n].nome);
}

// Cada grupo tem o prefixo dos ids dos seus botões, os valores possíveis e os escolhidos.
var grupos = [
    { prefixo: "theme", valores: categorias, escolhidos: [] },
    { prefixo: "competence", valores: nomesCompetencias, escolhidos: [] },
    { prefixo: "year", valores: anos, escolhidos: [] }
];

function contem(lista, valor) {
    for (var i = 0; i < lista.length; i++) {
        if (lista[i] === valor) {
            return true;
        }
    }
    return false;
}

function semValor(lista, valor) {
    var nova = [];
    for (var i = 0; i < lista.length; i++) {
        if (lista[i] !== valor) {
            nova.push(lista[i]);
        }
    }
    return nova;
}

// Diz se a atividade tem pelo menos um dos valores escolhidos no grupo (um grupo vazio aceita tudo).
function cumpreGrupo(atividade, grupo) {
    if (grupo.escolhidos.length === 0) {
        return true;
    }
    for (var i = 0; i < grupo.escolhidos.length; i++) {
        var valor = grupo.escolhidos[i];
        if (grupo.prefixo === "theme" && contem(atividade.categorias, valor)) {
            return true;
        }
        if (grupo.prefixo === "competence" && contem(atividade.competencias, valor)) {
            return true;
        }
        if (grupo.prefixo === "year" && atividade.data.indexOf(valor) !== -1) {
            return true;
        }
    }
    return false;
}

function haFiltros() {
    for (var i = 0; i < grupos.length; i++) {
        if (grupos[i].escolhidos.length > 0) {
            return true;
        }
    }
    return false;
}

// Mostra os botões escolhidos a preto. "All" fica escolhido quando estão todos os valores do grupo.
function atualizarBotoes() {
    for (var g = 0; g < grupos.length; g++) {
        var grupo = grupos[g];
        var todos = grupo.escolhidos.length === grupo.valores.length;
        marcarBotao(document.getElementById(grupo.prefixo + "-all"), todos);
        for (var i = 0; i < grupo.valores.length; i++) {
            marcarBotao(document.getElementById(grupo.prefixo + "-" + i), contem(grupo.escolhidos, grupo.valores[i]));
        }
    }
}

function marcarBotao(botao, escolhido) {
    botao.className = escolhido ? "chip active" : "chip";
    botao.setAttribute("aria-pressed", escolhido ? "true" : "false");
}

// Esconde os cartões que não servem e atualiza o contador.
function aplicarFiltros() {
    var visiveis = 0;

    for (var i = 0; i < atividades.length; i++) {
        var serve = true;
        for (var g = 0; g < grupos.length; g++) {
            if (!cumpreGrupo(atividades[i], grupos[g])) {
                serve = false;
            }
        }
        document.getElementById("activity-" + atividades[i].id).style.display = serve ? "" : "none";
        if (serve) {
            visiveis++;
        }
    }

    document.getElementById("results-count").innerHTML = visiveis === 1 ? "1 activity" : visiveis + " activities";
    document.getElementById("clear-filters").style.display = haFiltros() ? "" : "none";
    document.getElementById("activity-grid").style.display = visiveis === 0 ? "none" : "";
    document.getElementById("empty-state").style.display = visiveis === 0 ? "block" : "none";
    atualizarBotoes();
}

function alternarValor(grupo, valor) {
    if (contem(grupo.escolhidos, valor)) {
        grupo.escolhidos = semValor(grupo.escolhidos, valor);
    } else {
        grupo.escolhidos.push(valor);
    }
    aplicarFiltros();
}

// "All": se já estão todos escolhidos, limpa o grupo; senão, escolhe todos.
function alternarTodos(grupo) {
    if (grupo.escolhidos.length === grupo.valores.length) {
        grupo.escolhidos = [];
    } else {
        grupo.escolhidos = [];
        for (var i = 0; i < grupo.valores.length; i++) {
            grupo.escolhidos.push(grupo.valores[i]);
        }
    }
    aplicarFiltros();
}

function limparFiltros() {
    for (var i = 0; i < grupos.length; i++) {
        grupos[i].escolhidos = [];
    }
    aplicarFiltros();
}

function ligarBotaoValor(grupo, posicao) {
    document.getElementById(grupo.prefixo + "-" + posicao).addEventListener("click", function () {
        alternarValor(grupo, grupo.valores[posicao]);
    });
}

function ligarBotaoTodos(grupo) {
    document.getElementById(grupo.prefixo + "-all").addEventListener("click", function () {
        alternarTodos(grupo);
    });
}

for (var g = 0; g < grupos.length; g++) {
    ligarBotaoTodos(grupos[g]);
    for (var v = 0; v < grupos[g].valores.length; v++) {
        ligarBotaoValor(grupos[g], v);
    }
}

document.getElementById("clear-filters").addEventListener("click", limparFiltros);
document.getElementById("empty-clear-filters").addEventListener("click", limparFiltros);

// Competência escolhida na página das competências.
var competenciaEscolhida = sessionStorage.getItem(CHAVE_COMPETENCIA);
if (competenciaEscolhida !== null) {
    sessionStorage.removeItem(CHAVE_COMPETENCIA);
    if (contem(nomesCompetencias, competenciaEscolhida)) {
        grupos[1].escolhidos.push(competenciaEscolhida);
    }
}

// Sem JavaScript, os filtros ficam escondidos (não funcionariam).
document.getElementById("filters").style.display = "block";
aplicarFiltros();
