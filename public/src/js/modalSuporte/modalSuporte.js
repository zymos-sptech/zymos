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
          <label class="suporte-campo-rotulo" for="iptEmail">Seu email *</label>
          <input
            class="suporte-campo-input"
            type="email"
            id="iptEmail"
            name="iptEmail"
            placeholder="Ex: zymos@suporte.com"
            required
          />
          <p class="suporte-erro" id="erroEmail"></p>
        </div>

        <div class="suporte-campo-grupo">
          <label class="suporte-campo-rotulo" for="iptTitulo">Título *</label>
          <input
            class="suporte-campo-input"
            type="text"
            id="iptTitulo"
            name="iptTitulo"
            placeholder="Ex: Os dados da Dashboard não carregam."
            required
          />
          <p class="suporte-erro" id="erroTitulo"></p>
        </div>

        <div class="suporte-campo-grupo">
          <label class="suporte-campo-rotulo" for="iptDescricao"
            >Descrição *</label
          >
          <textarea
            class="suporte-campo-texto-area"
            id="iptDescricao"
            name="iptDescricao"
            rows="4"
            placeholder="Descreva o problema que você está enfrentando..."
            required
          ></textarea>
          <p class="suporte-erro" id="erroDescricao"></p>
        </div>
        <button class="suporte-botao-enviar">Enviar chamado</button>
      </div>
      </aside>
`;


window.openModalSuporte = () => {
  modalSuporte.innerHTML = modal;
};

window.closeModalSuporte = () => {
  modalSuporte.innerHTML = "";
};

document.addEventListener("DOMContentLoaded", () => {
  document.body.append(modalSuporte);
});
