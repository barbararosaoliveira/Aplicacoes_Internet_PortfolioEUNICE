// Formulário "Share your experience" (Bárbara e Beatriz): o único componente React do site, na página
// share-your-experience.html.
// Usa o React 16 local (js/vendor), sem JSX: os elementos são criados com React.createElement.
// Os testemunhos ficam guardados no localStorage do navegador (não há servidor).
// Precisa do js/dados.js (atividades, competencias, universidades) e da variável raizDoSite.
//
// Etapas (ver o plano):
//   F1 (Bárbara)   a página, o componente com os 7 campos controlados, a gravação no localStorage, a lista
//                  dos testemunhos e a atividade vinda do sessionStorage   <- feito
//   F2 (Beatriz)   validação e acessibilidade (erros, aria-invalid, aria-describedby, foco, contador e
//                  mensagem de sucesso) e o CSS do formulário e da lista (só no estilos.css)   <- feito
//   F3 (Beatriz e Bárbara)   testes e correções
//
// As competências e o consentimento são caixas de seleção (<input type="checkbox">).
//
// A validação é toda feita aqui (os campos não têm "required"), para as mensagens serem sempre as do site.
// Cada erro é um <p id="erro-<campo>"> por baixo do campo, ligado a ele com aria-describedby, e o campo
// fica com aria-invalid="true".

var h = React.createElement;

var CHAVE_TESTEMUNHOS = "eunice-portfolio-testimonials";
var CHAVE_ATIVIDADE_ESCOLHIDA = "eunice-portfolio-activity";
var MINIMO_NOME = 2;
var MINIMO_TEXTO = 30;
var MAXIMO_TEXTO = 600;

// Os campos que se validam, pela ordem do formulário (o foco vai para o primeiro que tiver erro), e o id
// do elemento que recebe esse foco. Nas competências, é a primeira caixa de seleção.
var CAMPOS_VALIDADOS = ["atividade", "nome", "universidade", "competencias", "texto", "consentimento"];
var ID_DO_CAMPO = {
    atividade: "field-activity",
    nome: "field-name",
    universidade: "field-university",
    competencias: "competence-option-0",
    texto: "field-text",
    consentimento: "field-consent"
};

// Tira os espaços (e as mudanças de linha) do princípio e do fim de um texto, com uma expressão regular:
// ^\s+ são os espaços do princípio e \s+$ os do fim. Ex.: "  Ana  " passa a "Ana".
function semEspacosNasPontas(texto) {
    return texto.replace(/^\s+|\s+$/g, "");
}

function procurarAtividade(id) {
    for (var i = 0; i < atividades.length; i++) {
        if (atividades[i].id === id) {
            return atividades[i];
        }
    }
    return null;
}

// Data de hoje no formato AAAA-MM-DD. O Date() dá um texto como "Thu Dec 10 2026 15:30:00 GMT+0000 (...)":
// o mês são as letras 4 a 6, o dia as 8 e 9 (sempre com dois algarismos) e o ano as 11 a 14.
// O número do mês é a posição do nome em MESES, a dividir por 3, mais 1 (ex.: "Dec" está na 33, e dá 12).
var MESES = "JanFebMarAprMayJunJulAugSepOctNovDec";

function dataDeHoje() {
    var hoje = Date();
    var mes = MESES.indexOf(hoje.slice(4, 7)) / 3 + 1;
    return hoje.slice(11, 15) + "-" + (mes < 10 ? "0" + mes : mes) + "-" + hoje.slice(8, 10);
}

// Testes ao que vem do localStorage, que pode ter sido mudado à mão.
// Um número inteiro é igual ao parseInt dele (o de um texto, como "5", é o número 5, que não é igual a "5").
function ehInteiro(valor) {
    return valor === parseInt(valor, 10);
}

// Um texto fica igual quando se lhe junta "" (um número, um objeto, o null ou o undefined passam a outro texto).
function ehTexto(valor) {
    return valor === valor + "";
}

// Uma lista tem um length inteiro e o método push (um texto também tem length, mas não tem push).
function ehLista(valor) {
    return valor !== undefined && valor !== null && ehInteiro(valor.length) && valor.push !== undefined;
}

// Um testemunho lido do localStorage só se usa se tiver todos os campos com o tipo certo e a nota de 1 a 5.
function testemunhoValido(t) {
    if (t === undefined || t === null) {
        return false;
    }
    if (!ehInteiro(t.id) || !ehInteiro(t.activityId) || !ehTexto(t.name) || !ehTexto(t.university) ||
        !ehInteiro(t.rating) || t.rating < 1 || t.rating > 5 || !ehTexto(t.text) || !ehTexto(t.date)) {
        return false;
    }
    if (!ehLista(t.competences)) {
        return false;
    }
    for (var i = 0; i < t.competences.length; i++) {
        if (!ehTexto(t.competences[i])) {
            return false;
        }
    }
    return true;
}

// Lê os testemunhos guardados. Se o texto guardado estiver estragado, o JSON.parse dá erro dentro da
// Promise, e ela é rejeitada (catch) em vez de o erro parar a página. Um testemunho com um id repetido
// fica de fora, porque o "Remove" apagava os dois.
function lerTestemunhos() {
    return new Promise(function (resolve) {
        var texto = localStorage.getItem(CHAVE_TESTEMUNHOS);
        var guardados = texto === null ? [] : JSON.parse(texto);
        var lista = [];
        if (ehLista(guardados)) {
            for (var i = 0; i < guardados.length; i++) {
                if (testemunhoValido(guardados[i]) && !idUsado(lista, guardados[i].id)) {
                    lista.push(guardados[i]);
                }
            }
        }
        resolve(lista);
    });
}

function idUsado(lista, id) {
    for (var i = 0; i < lista.length; i++) {
        if (lista[i].id === id) {
            return true;
        }
    }
    return false;
}

// O id de um testemunho novo é o maior id da lista mais 1 (1 se a lista estiver vazia).
function novoId(lista) {
    var maior = 0;
    for (var i = 0; i < lista.length; i++) {
        if (lista[i].id > maior) {
            maior = lista[i].id;
        }
    }
    return maior + 1;
}

function gravarTestemunhos(lista) {
    localStorage.setItem(CHAVE_TESTEMUNHOS, JSON.stringify(lista));
}

class ShareExperienceForm extends React.Component {
    constructor(props) {
        super(props);
        var estado = this.estadoVazio();
        estado.testemunhos = []; // os testemunhos guardados, do mais recente para o mais antigo
        estado.mensagem = "";    // o que a zona aria-live anuncia (ex.: "Thank you! Your testimonial was saved.")
        this.state = estado;
        this.alterar = this.alterar.bind(this);
        this.alternarCompetencia = this.alternarCompetencia.bind(this);
        this.alterarConsentimento = this.alterarConsentimento.bind(this);
        this.enviar = this.enviar.bind(this);
        this.remover = this.remover.bind(this);
    }

    // Valores do formulário vazio (no início e depois de enviar).
    estadoVazio() {
        return {
            atividade: "",      // id da atividade, em texto ("" = nenhuma)
            nome: "",
            universidade: "",
            avaliacao: 3,       // de 1 a 5
            competencias: [],   // nomes das competências escolhidas
            texto: "",
            consentimento: "",  // "yes" com a caixa marcada, "" sem ela
            erros: {}           // uma mensagem por campo com erro (ex.: { nome: "Enter your name." })
        };
    }

    // Ao arrancar: a atividade que uma página de atividade deixou escolhida e os testemunhos guardados.
    componentDidMount() {
        var self = this;

        var escolhida = sessionStorage.getItem(CHAVE_ATIVIDADE_ESCOLHIDA);
        if (escolhida !== null) {
            sessionStorage.removeItem(CHAVE_ATIVIDADE_ESCOLHIDA);
            var atividade = procurarAtividade(parseInt(escolhida, 10));
            if (atividade !== null && atividade.jaAconteceu) {
                this.setState({ atividade: atividade.id.toString() });
            }
        }

        lerTestemunhos()
            .then(function (lista) {
                self.setState({ testemunhos: lista });
            })
            .catch(function () {
                // Dados estragados: começa sem testemunhos, e o próximo que for enviado grava por cima.
                self.setState({ testemunhos: [] });
            });
    }

    // Campos controlados: o valor vem do estado, e cada alteração volta ao estado.
    // O "name" de cada campo é o nome da sua chave no estado.
    // A mensagem de sucesso sai quando se começa outro testemunho, para a seguinte voltar a ser anunciada.
    alterar(evento) {
        var self = this;
        var campo = evento.target.name;
        var alteracao = { mensagem: "" };
        alteracao[campo] = campo === "avaliacao" ? parseInt(evento.target.value, 10) : evento.target.value;
        this.setState(alteracao, function () {
            self.revalidar(campo);
        });
    }

    // Liga ou desliga uma competência.
    alternarCompetencia(nome) {
        var lista = [];
        var estava = false;
        for (var i = 0; i < this.state.competencias.length; i++) {
            if (this.state.competencias[i] === nome) {
                estava = true;
            } else {
                lista.push(this.state.competencias[i]);
            }
        }
        if (!estava) {
            lista.push(nome);
        }
        var self = this;
        this.setState({ competencias: lista, mensagem: "" }, function () {
            self.revalidar("competencias");
        });
    }

    // Marca ou desmarca o consentimento. Numa caixa de seleção, o que muda é o checked, e não o value.
    alterarConsentimento(evento) {
        var self = this;
        this.setState({ consentimento: evento.target.checked ? "yes" : "", mensagem: "" }, function () {
            self.revalidar("consentimento");
        });
    }

    // Regras de cada campo. Devolve uma mensagem por campo com erro (um objeto vazio se estiver tudo certo).
    // A avaliação não tem regra: começa em 3 e o range só deixa escolher de 1 a 5.
    validar() {
        var estado = this.state;
        var erros = {};
        if (estado.atividade === "") {
            erros.atividade = "Choose the activity you took part in.";
        }
        if (semEspacosNasPontas(estado.nome).length < MINIMO_NOME) {
            erros.nome = "Enter your name.";
        }
        if (estado.universidade === "") {
            erros.universidade = "Choose your university.";
        }
        if (estado.competencias.length === 0) {
            erros.competencias = "Choose at least one competence.";
        }
        if (semEspacosNasPontas(estado.texto).length < MINIMO_TEXTO) {
            erros.texto = "Write at least " + MINIMO_TEXTO + " characters.";
        }
        if (estado.consentimento !== "yes") {
            erros.consentimento = "You need to agree before sending.";
        }
        return erros;
    }

    // Depois de uma alteração, um campo que já mostrava um erro volta a ser validado: o erro só sai quando
    // o campo fica certo. Os campos sem erro só são validados ao enviar, para não aparecerem erros enquanto
    // se preenche o formulário pela primeira vez.
    revalidar(campo) {
        if (this.state.erros[campo] === undefined) {
            return;
        }
        var novos = this.validar();
        var erros = {};
        for (var i = 0; i < CAMPOS_VALIDADOS.length; i++) {
            var nome = CAMPOS_VALIDADOS[i];
            var mensagem = nome === campo ? novos[nome] : this.state.erros[nome];
            if (mensagem !== undefined) {
                erros[nome] = mensagem;
            }
        }
        this.setState({ erros: erros });
    }

    // Valida tudo. Com erros, mostra-os e põe o foco no primeiro campo errado; sem erros, grava o testemunho,
    // limpa o formulário e anuncia que ficou guardado.
    enviar(evento) {
        evento.preventDefault();
        var estado = this.state;
        var erros = this.validar();

        var primeiroErro = null;
        for (var c = 0; c < CAMPOS_VALIDADOS.length; c++) {
            if (primeiroErro === null && erros[CAMPOS_VALIDADOS[c]] !== undefined) {
                primeiroErro = CAMPOS_VALIDADOS[c];
            }
        }
        if (primeiroErro !== null) {
            // O foco só muda depois de o React escrever os erros, para o leitor de ecrã ler o campo já com
            // o aria-invalid e a mensagem.
            this.setState({ erros: erros, mensagem: "" }, function () {
                document.getElementById(ID_DO_CAMPO[primeiroErro]).focus();
            });
            return;
        }

        var novo = {
            id: novoId(estado.testemunhos),
            activityId: parseInt(estado.atividade, 10),
            name: semEspacosNasPontas(estado.nome),
            university: estado.universidade,
            rating: estado.avaliacao,
            competences: estado.competencias,
            text: semEspacosNasPontas(estado.texto),
            date: dataDeHoje()
        };

        // O mais recente fica em primeiro.
        var lista = [novo];
        for (var i = 0; i < estado.testemunhos.length; i++) {
            lista.push(estado.testemunhos[i]);
        }
        gravarTestemunhos(lista);

        var vazio = this.estadoVazio();
        vazio.testemunhos = lista;
        vazio.mensagem = "Thank you! Your testimonial was saved.";
        this.setState(vazio);
    }

    // Apaga só o testemunho com este id. O botão "Remove" desaparece com ele, por isso a zona aria-live diz
    // o que aconteceu (com o nome, para dois "Remove" seguidos serem os dois anunciados).
    remover(id) {
        var lista = [];
        var removido = null;
        for (var i = 0; i < this.state.testemunhos.length; i++) {
            if (this.state.testemunhos[i].id !== id) {
                lista.push(this.state.testemunhos[i]);
            } else {
                removido = this.state.testemunhos[i];
            }
        }
        gravarTestemunhos(lista);
        this.setState({
            testemunhos: lista,
            mensagem: removido !== null ? "The testimonial by " + removido.name + " was removed." : ""
        });
    }

    // Mensagem de erro de um campo, por baixo dele, com o id que o aria-describedby do campo usa.
    erro(campo) {
        if (this.state.erros[campo] === undefined) {
            return null;
        }
        return h("p", { id: "erro-" + campo, className: "form-error" }, this.state.erros[campo]);
    }

    // Junta aos atributos de um campo o que diz se ele tem erro: a classe form-invalid, o aria-invalid e o
    // aria-describedby, que o liga à dica (idDica, "" se não tiver) e à mensagem de erro.
    marcarErro(atributos, campo, idDica) {
        var temErro = this.state.erros[campo] !== undefined;
        var descricao = idDica;
        if (temErro) {
            atributos.className = atributos.className + " form-invalid";
            descricao = descricao === "" ? "erro-" + campo : descricao + " erro-" + campo;
        }
        atributos["aria-invalid"] = temErro ? "true" : "false";
        if (descricao !== "") {
            atributos["aria-describedby"] = descricao;
        }
        return atributos;
    }

    etiqueta(texto, idCampo) {
        return h("label", { className: "form-label", htmlFor: idCampo },
            texto + " ", h("span", { className: "form-required" }, "(required)"));
    }

    renderFormulario() {
        var self = this;
        var estado = this.state;

        // Só as atividades que já aconteceram.
        var opcoesAtividades = [h("option", { key: "nenhuma", value: "" }, "Choose an activity")];
        for (var i = 0; i < atividades.length; i++) {
            if (atividades[i].jaAconteceu) {
                opcoesAtividades.push(h("option", { key: atividades[i].id, value: atividades[i].id.toString() },
                    atividades[i].titulo));
            }
        }

        var opcoesUniversidades = [h("option", { key: "nenhuma", value: "" }, "Choose your university")];
        for (var u = 0; u < universidades.length; u++) {
            opcoesUniversidades.push(h("option", { key: universidades[u], value: universidades[u] }, universidades[u]));
        }
        opcoesUniversidades.push(h("option", { key: "other", value: "Other" }, "Other"));

        // Uma caixa de seleção por competência, cada uma com a sua etiqueta ao lado.
        var caixasCompetencias = competencias.map(function (competencia, posicao) {
            var escolhida = false;
            for (var c = 0; c < estado.competencias.length; c++) {
                if (estado.competencias[c] === competencia.nome) {
                    escolhida = true;
                }
            }
            return h("div", { key: competencia.nome, className: "form-check" },
                h("input", {
                    type: "checkbox",
                    id: "competence-option-" + posicao,
                    className: "form-checkbox",
                    checked: escolhida,
                    onChange: function () {
                        self.alternarCompetencia(competencia.nome);
                    }
                }),
                " ",
                h("label", { htmlFor: "competence-option-" + posicao }, competencia.nome));
        });

        return h("form", { className: "share-form", onSubmit: this.enviar },
            h("h2", { className: "share-subtitle" }, "Send a testimonial"),

            // 1. Activity
            h("div", { className: "form-field" },
                this.etiqueta("Activity", "field-activity"),
                h("select", this.marcarErro({
                    id: "field-activity", name: "atividade", className: "form-select",
                    value: estado.atividade, onChange: this.alterar
                }, "atividade", ""), opcoesAtividades),
                this.erro("atividade")),

            // 2. Name
            h("div", { className: "form-field" },
                this.etiqueta("Name", "field-name"),
                h("input", this.marcarErro({
                    type: "text", id: "field-name", name: "nome", className: "form-input",
                    maxLength: 60, autoComplete: "name",
                    value: estado.nome, onChange: this.alterar
                }, "nome", "")),
                this.erro("nome")),

            // 3. University
            h("div", { className: "form-field" },
                this.etiqueta("University", "field-university"),
                h("select", this.marcarErro({
                    id: "field-university", name: "universidade", className: "form-select",
                    value: estado.universidade, onChange: this.alterar
                }, "universidade", ""), opcoesUniversidades),
                this.erro("universidade")),

            // 4. Rating (sempre válido, começa em 3). O leitor de ecrã lê o aria-valuetext ("4 out of 5")
            // em vez do número sozinho; o "4 / 5" escrito ao lado é só para quem vê.
            h("div", { className: "form-field" },
                h("label", { className: "form-label", htmlFor: "field-rating" }, "How would you rate this activity?"),
                h("div", { className: "form-range-row" },
                    h("input", {
                        type: "range", id: "field-rating", name: "avaliacao", className: "form-range",
                        min: 1, max: 5, step: 1,
                        value: estado.avaliacao, onChange: this.alterar,
                        "aria-valuetext": estado.avaliacao + " out of 5"
                    }),
                    h("span", { className: "form-range-value", "aria-hidden": "true" }, estado.avaliacao + " / 5"))),

            // 5. Competences developed. O erro fica ligado ao grupo, que o leitor de ecrã lê com a legenda
            // quando o foco entra numa das caixas.
            h("fieldset", {
                className: "form-field",
                "aria-describedby": estado.erros.competencias !== undefined ? "erro-competencias" : undefined
            },
                h("legend", { className: "form-label" },
                    "Competences developed ", h("span", { className: "form-required" }, "(required)")),
                caixasCompetencias,
                this.erro("competencias")),

            // 6. Your experience. A dica com os limites fica ligada ao campo, e o leitor de ecrã lê-a com ele.
            // O contador não está numa zona aria-live, para não ser anunciado a cada tecla, mas pode ler-se
            // ao percorrer a página.
            h("div", { className: "form-field" },
                this.etiqueta("Your experience", "field-text"),
                h("textarea", this.marcarErro({
                    id: "field-text", name: "texto", className: "form-textarea",
                    maxLength: MAXIMO_TEXTO,
                    value: estado.texto, onChange: this.alterar
                }, "texto", "dica-texto")),
                h("div", { className: "form-hint-row" },
                    h("p", { id: "dica-texto", className: "form-hint" },
                        "Between " + MINIMO_TEXTO + " and " + MAXIMO_TEXTO + " characters."),
                    h("p", { className: "form-counter" }, estado.texto.length + " / " + MAXIMO_TEXTO)),
                this.erro("texto")),

            // 7. Consent: uma caixa de seleção, com a etiqueta ao lado.
            h("div", { className: "form-field" },
                h("div", { className: "form-check" },
                    h("input", this.marcarErro({
                        type: "checkbox", id: "field-consent", name: "consentimento", className: "form-checkbox",
                        checked: estado.consentimento === "yes", onChange: this.alterarConsentimento
                    }, "consentimento", "")),
                    " ",
                    h("label", { htmlFor: "field-consent" },
                        "I agree that my testimonial may be shown on this site. ",
                        h("span", { className: "form-required" }, "(required)"))),
                this.erro("consentimento")),

            h("button", { type: "submit", className: "form-submit" }, "Send testimonial"),

            // Zona aria-live: está sempre na página (vazia), para o leitor de ecrã anunciar quando o texto muda.
            h("p", { className: "form-message", "aria-live": "polite" }, estado.mensagem));
    }

    // Um testemunho da lista: atividade (ligação para a página dela), nota, nome, universidade, data, texto,
    // competências e o botão "Remove". O React escreve sempre o que as pessoas escreveram como texto.
    renderTestemunho(t) {
        var self = this;
        var atividade = procurarAtividade(t.activityId);
        var titulo = atividade !== null ? atividade.titulo : "EUNICE activity";

        var etiquetas = [];
        for (var i = 0; i < t.competences.length; i++) {
            etiquetas.push(h("li", { key: t.competences[i], className: "activity-type" }, t.competences[i]));
        }

        return h("li", { key: t.id, className: "testimonial" },
            h("h3", { className: "testimonial-title" },
                atividade !== null ? h("a", { href: raizDoSite + atividade.pagina }, titulo) : titulo),
            h("p", { className: "testimonial-meta" },
                "Rating: " + t.rating + " out of 5 · " + t.name + ", " + t.university + " · " + t.date),
            h("p", { className: "testimonial-text" }, t.text),
            etiquetas.length > 0
                ? h("ul", { className: "activity-types", "aria-label": "Competences developed" }, etiquetas)
                : null,
            h("button", {
                type: "button",
                className: "testimonial-remove",
                "aria-label": "Remove the testimonial by " + t.name + " about " + titulo,
                onClick: function () {
                    self.remover(t.id);
                }
            }, "Remove"));
    }

    // Duas colunas acima de 900 px: o formulário e a lista dos testemunhos.
    render() {
        var self = this;
        var testemunhos = this.state.testemunhos;

        return h("div", { className: "share-layout" },
            h("div", { className: "share-form-column" }, this.renderFormulario()),
            h("div", { className: "share-list-column" },
                h("h2", { className: "share-subtitle" }, "Testimonials"),
                testemunhos.length === 0
                    ? h("p", { className: "testimonials-empty" }, "No testimonials yet. Be the first to share your experience.")
                    : h("ul", { className: "testimonials-list" }, testemunhos.map(function (t) {
                        return self.renderTestemunho(t);
                    }))));
    }
}

ReactDOM.render(h(ShareExperienceForm), document.getElementById("formulario-testemunhos"));
