import { createChamado } from "../services/helpDesk/fetch.js";
import { exibirNotificacao } from "../notificacao/notificacao.js";

const modalSuporte = document.getElementById("modal-suporte");

const modal = `
    <aside class="modal modal-formulario">
      <div class="modal-cabecalho">
        <div class="modal-cabecalho-info">
          <h1 class="modal-titulo">Teve um problema?</h1>
          <p class="modal-subtitulo">Entre em contato conosco.</p>
        </div>
        <button onclick="closeModalSuporte()" type="button" class="modal-fechar">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="modal-corpo">
        <div class="suporte-campo-grupo">
          <label class="suporte-campo-rotulo" for="iptEmailSuporte">Seu email *</label>
          <input
            class="suporte-campo-input"
            type="email"
            id="iptEmailSuporte"
            name="iptEmailSuporte"
            placeholder="Ex: zymos@suporte.com"
            required
          />
          <p class="suporte-erro" id="erroEmailSuporte"></p>
        </div>

        <div class="suporte-campo-grupo">
          <label class="suporte-campo-rotulo" for="iptTituloSuporte">Título *</label>
          <input
            class="suporte-campo-input"
            type="text"
            id="iptTituloSuporte"
            name="iptTituloSuporte"
            placeholder="Ex: Os dados da Dashboard não carregam."
            required
          />
          <p class="suporte-erro" id="erroTituloSuporte"></p>
        </div>

        <div class="suporte-campo-grupo">
          <label class="suporte-campo-rotulo" for="iptDescricaoSuporte"
            >Descrição *</label
          >
          <textarea
            class="suporte-campo-texto-area"
            id="iptDescricaoSuporte"
            name="iptDescricaoSuporte"
            rows="4"
            placeholder="Descreva o problema que você está enfrentando..."
            required
          ></textarea>
          <p class="suporte-erro" id="erroDescricaoSuporte"></p>
        </div>
        <button onclick="criarChamado()" type="button" id="btnEnviarSuporte" class="suporte-botao-enviar">Enviar chamado</button>
      </div>
      </aside>
`;

window.openModalSuporte = () => {
  modalSuporte.innerHTML = modal;
  const iptEmail = modalSuporte.querySelector("#iptEmailSuporte");

  if (iptEmail) {
    iptEmail.value = sessionStorage.getItem("EMAIL") || "";
  }
};

window.closeModalSuporte = () => {
  modalSuporte.innerHTML = "";
};

document.addEventListener("DOMContentLoaded", () => {
  document.body.append(modalSuporte);
});

function exibirErroCampo(inputElement, erroElement, mensagem) {
  erroElement.textContent = mensagem;
  inputElement.classList.toggle("invalido", mensagem !== "");
  inputElement.setAttribute("aria-invalid", mensagem !== "" ? "true" : "false");
}

function validarCamposChamado(iptEmail, iptTitulo, iptDescricao) {
  const email = iptEmail.value.trim();
  const titulo = iptTitulo.value.trim();
  const descricao = iptDescricao.value.trim();

  const erroEmail = modalSuporte.querySelector("#erroEmailSuporte");
  const erroTitulo = modalSuporte.querySelector("#erroTituloSuporte");
  const erroDescricao = modalSuporte.querySelector("#erroDescricaoSuporte");

  let msgEmail = "";
  if (email === "") {
    msgEmail = "Digite seu e-mail.";
  } else if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msgEmail = "Digite um e-mail válido.";
  }
  exibirErroCampo(iptEmail, erroEmail, msgEmail);

  const msgTitulo = titulo === "" ? "Digite o título do chamado." : "";
  exibirErroCampo(iptTitulo, erroTitulo, msgTitulo);

  const msgDescricao =
    descricao === "" ? "Descreva o problema enfrentado." : "";
  exibirErroCampo(iptDescricao, erroDescricao, msgDescricao);

  if (msgEmail !== "" || msgTitulo !== "" || msgDescricao !== "") {
    return null;
  }

  return { email, titulo, descricao };
}

async function criarChamado() {
  const iptEmail = modalSuporte.querySelector("#iptEmailSuporte");
  const iptTitulo = modalSuporte.querySelector("#iptTituloSuporte");
  const iptDescricao = modalSuporte.querySelector("#iptDescricaoSuporte");
  const dados = validarCamposChamado(iptEmail, iptTitulo, iptDescricao);
  if (!dados) {
    const primeiroInvalido = modalSuporte.querySelector(".invalido");
    if (primeiroInvalido) {
      primeiroInvalido.focus();
    }
    return;
  }

  const { email, titulo, descricao } = dados;
  const btnEnviar = modalSuporte.querySelector("#btnEnviarSuporte");

  if (btnEnviar) {
    btnEnviar.disabled = true;
    btnEnviar.innerHTML = `<span class="loader"></span>`;
  }

  try {
    const response = await createChamado(email, titulo, descricao);
    if (response) {
      window.closeModalSuporte();
      exibirNotificacao(
        "sucesso",
        "Chamado enviado com sucesso! Nossa equipe entrará em contato.",
      );
    } else {
      exibirNotificacao(
        "alerta",
        "Não foi possível enviar o chamado. Tente novamente.",
      );
    }
  } catch (erro) {
    console.error(erro);
    exibirNotificacao(
      "alerta",
      "Não foi possível enviar o chamado. Tente novamente.",
    );
  } finally {
    if (btnEnviar) {
      btnEnviar.disabled = false;
      btnEnviar.textContent = "Enviar chamado";
    }
  }
}

window.criarChamado = criarChamado;
