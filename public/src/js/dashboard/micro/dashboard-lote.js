import { formatarNumeroPtBr } from "../funcoes-globais.js";
import { formatarDuracao } from "../../utils/formatarDuracao.js";
import {
  carregarDashboardLote,
  carregarAoVivo,
} from "../../services/micro/fetch-dashboard-lote.js";
import { renderizarGraficoTemperaturaReal } from "../micro/grafico-temperatura-real.js";
import { renderizarGraficoHistoricoLote } from "../micro/grafico-historico-lote.js";
import {
  preencherDetalhesLotePopup,
  configurarEventosPopupLote,
} from "../micro/popup-detalhes-lote.js";

const INTERVALO_AO_VIVO_MS = 2000;

// dados que vieram da API
let dados = null;
let versaoCarregamento = 0;
let timerAoVivo = null;

// ============================================================
// FUNÇÕES AUXILIARES DO DASHBOARD DO LOTE
// ============================================================

function buscarPorId(lista, id) {
  for (let i = 0; i < lista.length; i++) {
    if (String(lista[i].id) === String(id)) {
      return lista[i];
    }
  }
  return null;
}

function buscarProducaoDoLote(idLote) {
  let producaoFallback = null;

  for (let i = 0; i < dados.producoes.length; i++) {
    if (dados.producoes[i].fk_lote == idLote) {
      if (!dados.producoes[i].dt_saida) {
        return dados.producoes[i];
      }
      producaoFallback = dados.producoes[i];
    }
  }
  return producaoFallback;
}

// as leituras já chegam ordenadas pelo fetch
function buscarLeiturasDoLote(idLote, idTanque) {
  let leituras = [];
  console.log(leituras, "buscar leitura do lote");

  for (let i = 0; i < dados.leituras.length; i++) {
    let leitura = dados.leituras[i];
    let mesmoLote = leitura.fk_lote == idLote;
    let mesmoTanque =
      idTanque === null ||
      leitura.fk_tanque === undefined ||
      leitura.fk_tanque == idTanque;

    if (mesmoLote && mesmoTanque) {
      leituras.push(leitura);
    }
  }
  return leituras;
}

function formatarNomeCerveja(cerveja) {
  if (!cerveja) {
    return "Receita não informada";
  }

  if (cerveja.nome === "IPA") {
    return "India Pale Ale (IPA)";
  }
  return cerveja.nome;
}

// ============================================================
// PASSO 1 — TOPO DO DASHBOARD DO LOTE
// ============================================================

function preencherSelectLotes(loteSelecionadoId) {
  let selectEl = document.getElementById("lote");

  if (!selectEl) {
    return;
  }

  let opcoesHTML = "";

  for (let i = 0; i < dados.lotes.length; i++) {
    let lote = dados.lotes[i];
    let cerveja = buscarPorId(dados.cervejas, lote.fk_cerveja);

    let nomeCerveja = "";
    if (cerveja && cerveja.nome) {
      nomeCerveja = cerveja.nome;
    }

    let selected = "";
    if (String(lote.id) === String(loteSelecionadoId)) {
      selected = " selected";
    }

    let sufixoCerveja = "";
    if (nomeCerveja) {
      sufixoCerveja = " · " + nomeCerveja;
    }

    opcoesHTML =
      opcoesHTML +
      '<option value="' +
      lote.id +
      '"' +
      selected +
      ">Lote " +
      lote.codigo +
      sufixoCerveja +
      "</option>";
  }
  selectEl.innerHTML = opcoesHTML;
  selectEl.disabled = false;
}

// Preenche o seletor de unidade com as unidades ativas da empresa
function preencherSelectUnidades(unidades, unidadeSelecionadaId) {
  let selectEl = document.getElementById("unidade");

  if (!selectEl || !unidades) {
    return;
  }

  let opcoesHTML = "";

  for (let i = 0; i < unidades.length; i++) {
    let unidade = unidades[i];

    let selected = "";
    if (String(unidade.id) === String(unidadeSelecionadaId)) {
      selected = " selected";
    }

    opcoesHTML =
      opcoesHTML +
      '<option value="' +
      unidade.id +
      '"' +
      selected +
      ">" +
      unidade.nome +
      "</option>";
  }
  selectEl.innerHTML = opcoesHTML;
}

// Unidade escolhida não tem lotes: avisa no topo e esconde os painéis
function mostrarUnidadeSemLotes(unidade) {
  let selectLoteEl = document.getElementById("lote");
  if (selectLoteEl) {
    selectLoteEl.innerHTML = "<option>Nenhum lote</option>";
    selectLoteEl.disabled = true;
  }

  let tituloEl = document.getElementById("lote-titulo");
  if (tituloEl) {
    tituloEl.textContent = "Nenhum lote nesta unidade";
  }

  let subtituloEl = document.getElementById("lote-subtitulo");
  if (subtituloEl) {
    subtituloEl.textContent = unidade.nome;
  }

  let badgesEl = document.getElementById("lote-badges");
  if (badgesEl) {
    badgesEl.innerHTML = "";
  }

  definirPaginaSemLote(true);
}

function definirPaginaSemLote(semLote) {
  let paginaEl = document.querySelector(".dashboard-lote");
  if (paginaEl) {
    paginaEl.classList.toggle("dashboard-lote--sem-lote", semLote);
  }
}

// Guarda a unidade e o lote na URL, para o F5 abrir no mesmo lugar
function atualizarURL(idUnidade, idLote) {
  let params = new URLSearchParams();
  params.set("unidade", idUnidade);
  if (idLote) {
    params.set("lote", idLote);
  }
  history.replaceState(null, "", "?" + params.toString());
}

function atualizarTopo(lote, cerveja, unidade, producao, tanque) {
  let tituloEl = document.getElementById("lote-titulo");
  let subtituloEl = document.getElementById("lote-subtitulo");
  let badgesEl = document.getElementById("lote-badges");

  if (tituloEl) {
    tituloEl.textContent = "Lote " + lote.codigo;
  }

  if (subtituloEl) {
    subtituloEl.textContent = formatarNomeCerveja(cerveja);
  }

  if (badgesEl) {
    let badges = [];

    let tanqueTexto = "";
    if (tanque && tanque.nome) {
      tanqueTexto = tanque.nome;
    }

    let unidadeTexto = "";
    if (unidade && unidade.nome) {
      unidadeTexto = unidade.nome;
    }

    if (tanqueTexto && unidadeTexto) {
      badges.push(tanqueTexto + " · " + unidadeTexto);
    } else if (tanqueTexto) {
      badges.push(tanqueTexto);
    } else if (unidadeTexto) {
      badges.push(unidadeTexto);
    }

    if (
      cerveja &&
      cerveja.temperatura_min !== null &&
      cerveja.temperatura_min !== undefined &&
      cerveja.temperatura_max !== null &&
      cerveja.temperatura_max !== undefined
    ) {
      badges.push(
        "Faixa " +
          cerveja.temperatura_min +
          "–" +
          cerveja.temperatura_max +
          " °C",
      );
    }

    let badgesHTML = "";
    for (let i = 0; i < badges.length; i++) {
      badgesHTML = badgesHTML + '<span class="badge">' + badges[i] + "</span>";
    }
    badgesEl.innerHTML = badgesHTML;
  }
}

// ============================================================
// PASSO 2 — KPIs DA COLUNA LATERAL
// ============================================================

function buscarAlertaAbertoDoLote(lote, leiturasLote) {
  let alertaMaisRecente = null;

  for (let i = 0; i < dados.alertas.length; i++) {
    let alerta = dados.alertas[i];

    if (!alerta.dt_resolucao) {
      let leitura = buscarPorId(dados.leituras, alerta.fk_leitura);
      let pertenceAoLote = false;

      if (leitura && leitura.fk_lote == lote.id) {
        pertenceAoLote = true;
      } else {
        for (let j = 0; j < leiturasLote.length; j++) {
          if (leiturasLote[j].id == alerta.fk_leitura) {
            pertenceAoLote = true;
            break;
          }
        }
      }

      if (pertenceAoLote) {
        if (
          alertaMaisRecente === null ||
          new Date(alerta.dt_alerta) > new Date(alertaMaisRecente.dt_alerta)
        ) {
          alertaMaisRecente = alerta;
        }
      }
    }
  }
  return alertaMaisRecente;
}

function atualizarKPIAlerta(lote, cerveja, leiturasLote) {
  let valorEl = document.getElementById("kpi-alerta-valor");
  let tagsEl = document.getElementById("kpi-alerta-tags");
  let rodapeEl = document.getElementById("kpi-alerta-rodape");

  if (!valorEl || !tagsEl || !rodapeEl) {
    return;
  }

  let cardAlertaEl = document.getElementById("kpi-alerta");

  console.log(cardAlertaEl)

  let alertaAberto = buscarAlertaAbertoDoLote(lote, leiturasLote);
  console.log(alertaAberto)
  if (!alertaAberto) {
    if (cardAlertaEl) {
      cardAlertaEl.classList.remove("kpi-card--alerta");
    }

    // Lote finalizado: mostra o resultado final, sem atualização
    if (loteEstaFinalizado(lote)) {
      valorEl.innerHTML = "<strong>Encerrado</strong><span>monitoramento</span>";
      tagsEl.innerHTML =
        '<span class="tag"><span class="tag-ponto"></span>Sem alertas em aberto ao finalizar</span>';
      rodapeEl.textContent = "Lote " + lote.codigo;
      return;
    }

    // Lote em andamento sem alerta: mostra a temperatura atual
    let ultimaLeitura = buscarUltimaLeitura(leiturasLote);
    let tempAtualHTML = "";
    if (ultimaLeitura && !isNaN(Number(ultimaLeitura.temperatura))) {
      tempAtualHTML =
        "<span>" + formatarNumeroPtBr(Number(ultimaLeitura.temperatura), 1) + " °C</span>";
    }

    valorEl.innerHTML = "<strong>Dentro do ideal</strong>" + tempAtualHTML;
    tagsEl.innerHTML =
      '<span class="tag"><span class="tag-ponto"></span>Sem alertas em aberto</span>';
    rodapeEl.textContent = "";
    return;
  }

  if (cardAlertaEl) {
    cardAlertaEl.classList.add("kpi-card--alerta");
  }

  let leituraAlerta = buscarPorId(dados.leituras, alertaAberto.fk_leitura);

  let tempAlerta = null;
  if (leituraAlerta && leituraAlerta.temperatura !== undefined) {
    tempAlerta = Number(leituraAlerta.temperatura);
  }

  let tempMin = null;
  let tempMax = null;
  if (cerveja) {
    tempMin = Number(cerveja.temperatura_min);
    tempMax = Number(cerveja.temperatura_max);
  }

  let tituloAlerta = "Acima do ideal";
  if (alertaAberto.fk_tipo_alerta === 1) {
    tituloAlerta = "Abaixo do ideal";
  }

  // Valor: tipo do alerta + temperatura que gerou o alerta
  let tempAlertaHTML = "";
  if (tempAlerta !== null && !isNaN(tempAlerta)) {
    tempAlertaHTML = "<span>" + formatarNumeroPtBr(tempAlerta, 1) + " °C</span>";
  }
  valorEl.innerHTML = "<strong>" + tituloAlerta + "</strong>" + tempAlertaHTML;

  // Informação: quanto passou do limite
  let tagTexto = "";
  if (tempAlerta !== null && !isNaN(tempAlerta)) {
    if (
      alertaAberto.fk_tipo_alerta === 2 &&
      tempMax !== null &&
      !isNaN(tempMax)
    ) {
      let diffAcima = Math.max(0, tempAlerta - tempMax);
      tagTexto = "+" + formatarNumeroPtBr(diffAcima, 1) + " °C acima do limite";
    } else if (
      alertaAberto.fk_tipo_alerta === 1 &&
      tempMin !== null &&
      !isNaN(tempMin)
    ) {
      let diffAbaixo = Math.max(0, tempMin - tempAlerta);
      tagTexto = "-" + formatarNumeroPtBr(diffAbaixo, 1) + " °C abaixo do limite";
    }
  }

  if(tagTexto){
    tagsEl.innerHTML = '<span class="tag"><span class="tag-ponto"></span>' + tagTexto + "</span>";
  }else{
    tagsEl.innerHTML = "";
  }

  let horaAlerta = "";
  if (alertaAberto.dt_alerta) {
    horaAlerta = String(alertaAberto.dt_alerta).slice(11, 19);
  }

  if (horaAlerta) {
    rodapeEl.textContent = "Desde " + horaAlerta;
  } else {
    rodapeEl.textContent = "";
  }
}

// status_lote 2 = Finalizado
function loteEstaFinalizado(lote) {
  return lote.fk_status_lote == 2;
}

// leitura com a data de medição mais recente
function buscarUltimaLeitura(leiturasLote) {
  let ultima = null;
  for (let i = 0; i < leiturasLote.length; i++) {
    if (
      ultima === null ||
      new Date(leiturasLote[i].dt_medicao) > new Date(ultima.dt_medicao)
    ) {
      ultima = leiturasLote[i];
    }
  }
  return ultima;
}

function atualizarKPIAderencia(lote, cerveja, leiturasLote) {
  let valorEl = document.getElementById("kpi-aderencia-valor");
  let barraEl = document.getElementById("kpi-aderencia-barra");
  let rodapeEl = document.getElementById("kpi-aderencia-rodape");

  if (!valorEl || !barraEl || !rodapeEl) {
    return;
  }

  rodapeEl.textContent = "Lote " + lote.codigo;

  if (!cerveja || leiturasLote.length === 0) {
    valorEl.innerHTML = "<strong>—</strong><span>sem leituras</span>";
    barraEl.style.width = "0%";
    return;
  }

  let tempMin = Number(cerveja.temperatura_min);
  let tempMax = Number(cerveja.temperatura_max);
  let totalValidas = 0;
  let dentroFaixa = 0;

  for (let i = 0; i < leiturasLote.length; i++) {
    let temp = Number(leiturasLote[i].temperatura);
    if (!isNaN(temp)) {
      totalValidas = totalValidas + 1;
      if (temp >= tempMin && temp <= tempMax) {
        dentroFaixa = dentroFaixa + 1;
      }
    }
  }

  if (totalValidas === 0) {
    valorEl.innerHTML = "<strong>—</strong><span>sem leituras</span>";
    barraEl.style.width = "0%";
    return;
  }

  let percentualExato = (dentroFaixa / totalValidas) * 100;
  let percentualArredondado = Math.round(percentualExato * 10) / 10;
  let larguraBarra = Math.max(0, Math.min(100, percentualExato));

  let complemento = "até agora";
  if (loteEstaFinalizado(lote)) {
    complemento = "resultado final";
  }

  valorEl.innerHTML =
    "<strong>" + formatarNumeroPtBr(percentualArredondado, 1) + "%</strong>" +
    "<span>" + complemento + "</span>";
  barraEl.style.width = larguraBarra + "%";
}

function atualizarKPIProgresso(lote, cerveja) {
  let valorEl = document.getElementById("kpi-progresso-valor");
  let barraEl = document.getElementById("kpi-progresso-barra");
  let rodapeEl = document.getElementById("kpi-progresso-rodape");
  let lateralEl = document.getElementById("kpi-progresso-lateral");

  if (!valorEl || !barraEl || !rodapeEl || !lateralEl) {
    return;
  }

  let totalDias = 14;
  if (cerveja && cerveja.tempo_fermentacao_dias) {
    totalDias = Number(cerveja.tempo_fermentacao_dias);
  }

  let loteFinalizado = loteEstaFinalizado(lote);

  // Lote finalizado conta os dias até a data de fim, não até hoje
  let dataBase = new Date();
  if (loteFinalizado && lote.dt_fim) {
    dataBase = new Date(lote.dt_fim);
  }
  let dataInicio = new Date(lote.dt_inicio);

  let diaAtual =
    Math.floor((dataBase - dataInicio) / (1000 * 60 * 60 * 24)) + 1;

  if (isNaN(diaAtual) || diaAtual < 1) {
    diaAtual = 1;
  }

  if (diaAtual > totalDias) {
    diaAtual = totalDias;
  }

  let percentual = 0;
  if (totalDias > 0) {
    percentual = Math.round((diaAtual / totalDias) * 100);
  }

  let larguraBarra = Math.max(0, Math.min(100, percentual));

  valorEl.innerHTML =
    "<strong>" + diaAtual + "</strong><span>de " + totalDias + " dias</span>";
  rodapeEl.textContent = "Lote " + lote.codigo;

  if (loteFinalizado) {
    barraEl.style.width = "100%";
    barraEl.classList.add("barra-preenchimento--concluida");
    lateralEl.textContent = "Concluída";
  } else {
    barraEl.style.width = larguraBarra + "%";
    barraEl.classList.remove("barra-preenchimento--concluida");
    lateralEl.textContent = percentual + "% de progresso";
  }
}

function atualizarKPIs(lote, cerveja, leiturasLote) {
  atualizarKPIAlerta(lote, cerveja, leiturasLote);
  atualizarKPIAderencia(lote, cerveja, leiturasLote);
  atualizarKPIProgresso(lote, cerveja);
}

// ============================================================
// PASSO 4 — TABELA DE HISTÓRICO DE DESVIOS
// ============================================================

function buscarAlertasDoLote(lote, leiturasLote) {
  let alertasDoLote = [];

  for (let i = 0; i < dados.alertas.length; i++) {
    let alerta = dados.alertas[i];
    let leitura = buscarPorId(dados.leituras, alerta.fk_leitura);
    let pertenceAoLote = false;

    if (leitura && leitura.fk_lote == lote.id) {
      pertenceAoLote = true;
    } else {
      for (let j = 0; j < leiturasLote.length; j++) {
        if (leiturasLote[j].id == alerta.fk_leitura) {
          pertenceAoLote = true;
          break;
        }
      }
    }

    if (pertenceAoLote) {
      alertasDoLote.push({
        alerta: alerta,
        leitura: leitura,
      });
    }
  }

  alertasDoLote.sort(function (a, b) {
    return new Date(b.alerta.dt_alerta) - new Date(a.alerta.dt_alerta);
  });

  return alertasDoLote;
}

function formatarInicioDuasLinhas(dtAlerta) {
  if (!dtAlerta) {
    return "—";
  }

  let dataObj = new Date(dtAlerta);
  let horaTexto = String(dtAlerta).slice(11, 19);

  if (isNaN(dataObj.getTime())) {
    if (horaTexto) {
      return horaTexto;
    }
    return "—";
  }

  let dataFormatada = dataObj.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return dataFormatada + "<br>" + horaTexto;
}

function formatarTipoDuasLinhas(alerta) {
  if (alerta.fk_tipo_alerta === 1) {
    return "Temperatura<br>abaixo do ideal";
  }

  if (alerta.fk_tipo_alerta === 2) {
    return "Temperatura<br>acima do ideal";
  }

  return "Desvio";
}

function formatarDuracaoTabela(alerta) {
  if (!alerta || !alerta.dt_alerta) {
    return "—";
  }

  if (!alerta.dt_resolucao) {
    return "Em aberto";
  }

  let inicioMs = new Date(alerta.dt_alerta).getTime();
  let fimMs = new Date(alerta.dt_resolucao).getTime();

  if (isNaN(inicioMs) || isNaN(fimMs) || fimMs < inicioMs) {
    return "—";
  }

  return formatarDuracao(fimMs - inicioMs);
}

function atualizarTabelaDesvios(lote, leiturasLote) {
  let corpoTabelaEl = document.getElementById("historico-desvios-corpo");

  if (!corpoTabelaEl) {
    return;
  }

  let registros = buscarAlertasDoLote(lote, leiturasLote);

  if (registros.length === 0) {
    // Estado vazio: lote sem desvios (estilo em components/dashboard.css → ESTADO VAZIO)
    corpoTabelaEl.innerHTML =
      '<tr class="tabela-vazio"><td colspan="5">' +
      '<div class="estado-vazio estado-vazio--compacto">' +
      '<div class="estado-vazio-icone">' +
      '<i class="fa-solid fa-clipboard-list"></i>' +
      '<span class="estado-vazio-selo"><i class="fa-solid fa-check"></i></span>' +
      "</div>" +
      '<h3 class="estado-vazio-titulo">Nenhum desvio registrado para este lote</h3>' +
      '<p class="estado-vazio-texto">' +
      "A temperatura se manteve dentro da faixa ideal. Se acontecer algum desvio, ele aparece aqui." +
      "</p>" +
      '<span class="estado-vazio-status"><span class="estado-vazio-ponto"></span>Dentro da faixa ideal</span>' +
      "</div>" +
      "</td></tr>";
    return;
  }

  let linhasHTML = "";

  for (let i = 0; i < registros.length; i++) {
    let alerta = registros[i].alerta;
    let leitura = registros[i].leitura;
    let inicioHTML = formatarInicioDuasLinhas(alerta.dt_alerta);
    let tipoHTML = formatarTipoDuasLinhas(alerta);
    let picoHTML = "—";

    if (
      leitura &&
      leitura.temperatura !== undefined &&
      !isNaN(Number(leitura.temperatura))
    ) {
      picoHTML =
        "<strong>" +
        formatarNumeroPtBr(Number(leitura.temperatura), 1) +
        "°C</strong>";
    }

    let duracaoTexto = formatarDuracaoTabela(alerta);
    let estaAberto = !alerta.dt_resolucao;
    let statusTexto = "Resolvido";
    let statusClasse = "badge-status-desvio badge-status-desvio--resolvido";

    if (estaAberto) {
      statusTexto = "Aberto";
      statusClasse = "badge-status-desvio badge-status-desvio--aberto";
    }

    linhasHTML =
      linhasHTML +
      "<tr>" +
      "<td>" +
      inicioHTML +
      "</td>" +
      "<td>" +
      tipoHTML +
      "</td>" +
      "<td>" +
      picoHTML +
      "</td>" +
      "<td>" +
      duracaoTexto +
      "</td>" +
      '<td><span class="' +
      statusClasse +
      '">' +
      statusTexto +
      "</span></td>" +
      "</tr>";
  }
  corpoTabelaEl.innerHTML = linhasHTML;
}

// ============================================================
// CONTROLE GERAL DO DASHBOARD DO LOTE
// ============================================================

function montarContextoLote() {
  let lote = dados.lote;
  let producao = buscarProducaoDoLote(lote.id);
  let tanque = null;

  if (producao) {
    tanque = buscarPorId(dados.tanques, producao.fk_tanque);
  }

  let idTanque = null;
  if (tanque) {
    idTanque = tanque.id;
  }

  return {
    lote: lote,
    cerveja: buscarPorId(dados.cervejas, lote.fk_cerveja),
    producao: producao,
    tanque: tanque,
    leiturasLote: buscarLeiturasDoLote(lote.id, idTanque),
  };
}

// partes que mudam a cada leitura
function atualizarPartesAoVivo(contexto) {
  atualizarKPIs(contexto.lote, contexto.cerveja, contexto.leiturasLote);
  renderizarGraficoTemperaturaReal(
    contexto.lote,
    contexto.cerveja,
    contexto.tanque,
    contexto.leiturasLote,
  );
  atualizarTabelaDesvios(contexto.lote, contexto.leiturasLote);
}

function renderizarDashboardLote() {
  let contexto = montarContextoLote();

  atualizarTopo(
    contexto.lote,
    contexto.cerveja,
    dados.unidade,
    contexto.producao,
    contexto.tanque,
  );
  atualizarPartesAoVivo(contexto);
  renderizarGraficoHistoricoLote(
    contexto.lote,
    contexto.cerveja,
    dados.lotes,
    dados.leituras,
  );
  preencherDetalhesLotePopup(
    contexto.lote,
    contexto.cerveja,
    dados.unidade,
    contexto.tanque,
  );
}

function agendarAoVivo(versao) {
  timerAoVivo = setTimeout(async function () {
    try {
      let idLote = dados.lote.id;
      let novos = await carregarAoVivo(dados.unidade.id, idLote);

      // o usuário trocou de lote enquanto a requisição estava em andamento
      if (versao !== versaoCarregamento) {
        return;
      }

      // troca só as leituras do lote atual e mantém as dos lotes comparados
      let outrasLeituras = dados.leituras.filter((l) => l.fk_lote != idLote);
      dados.leituras = outrasLeituras.concat(novos.leituras);
      dados.alertas = novos.alertas;

      atualizarPartesAoVivo(montarContextoLote());
    } catch (error) {
      console.log(error);
    }

    if (versao === versaoCarregamento) {
      agendarAoVivo(versao);
    }
  }, INTERVALO_AO_VIVO_MS);
}

// idLote: lote escolhido (null = o fetch escolhe)
// idUnidadeEscolhida: só é enviado quando o usuário troca de unidade
async function atualizarDashboardLote(idLote, idUnidadeEscolhida) {
  versaoCarregamento = versaoCarregamento + 1;
  let versao = versaoCarregamento;
  clearTimeout(timerAoVivo);

  let idUnidade = null;
  if (idUnidadeEscolhida) {
    idUnidade = idUnidadeEscolhida;
  } else if (dados) {
    idUnidade = dados.unidade.id;
  }

  try {
    let resposta = await carregarDashboardLote(idUnidade, idLote);
    console.log(resposta, "vamos ver");

    if (versao !== versaoCarregamento) {
      return;
    }

    if (!resposta) {
      let tituloEl = document.getElementById("lote-titulo");
      if (tituloEl) {
        tituloEl.textContent = "Nenhum lote encontrado";
      }
      return;
    }

    // unidade sem lotes: atualiza só os seletores e o topo.
    // "dados" continua o anterior e o ao vivo fica parado (já foi cancelado acima)
    if (!resposta.lote) {
      preencherSelectUnidades(resposta.unidades, resposta.unidade.id);
      mostrarUnidadeSemLotes(resposta.unidade);
      atualizarURL(resposta.unidade.id, null);
      return;
    }

    dados = resposta;
    definirPaginaSemLote(false);
    preencherSelectUnidades(dados.unidades, dados.unidade.id);
    preencherSelectLotes(dados.lote.id);
    atualizarURL(dados.unidade.id, dados.lote.id);
    renderizarDashboardLote();
    agendarAoVivo(versao);
  } catch (error) {
    console.log(error);
    let tituloEl = document.getElementById("lote-titulo");
    if (tituloEl) {
      tituloEl.textContent = "Não foi possível carregar o lote";
    }
  }
}

function inicializarDashboardLote() {
  configurarEventosPopupLote();

  let selectEl = document.getElementById("lote");
  if (selectEl) {
    selectEl.addEventListener("change", function (event) {
      atualizarDashboardLote(event.target.value);
    });
  }

  // troca de unidade: sem lote (null), o fetch abre o primeiro lote em andamento dela
  let selectUnidadeEl = document.getElementById("unidade");
  if (selectUnidadeEl) {
    selectUnidadeEl.addEventListener("change", function (event) {
      atualizarDashboardLote(null, event.target.value);
    });
  }

  // sem id: o fetch usa o ?lote= da URL ou o primeiro em andamento
  atualizarDashboardLote(null);
}

inicializarDashboardLote();
