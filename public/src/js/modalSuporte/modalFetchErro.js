const modalFetch = document.getElementById("modal-fetch");

const criarModal = (mensagem) => `
  <aside class="modal modal-alerta">
    <div class="modal-alerta-corpo">
      <div class="modal-icone-circulo modal-icone-circulo--perigo">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>

      <div>
        <h2 class="modal-titulo">Falha na requisição</h2>
        <p class="modal-alerta-texto">${mensagem}</p>
      </div>

      <footer class="modal-alerta-rodape">
        <button onclick="window.location.reload()" type="button" class="botao-modal-cancelar modal-fetch-botao">
          <i class="fa-solid fa-rotate-right"></i>
          Tentar novamente
        </button>
        <button onclick="acionarSuporteFetchErro()" type="button" class="botao-modal-confirmar modal-fetch-botao">
          <i class="fa-solid fa-headset"></i>
          Acionar suporte
        </button>
      </footer>
    </div>
  </aside>
`;

window.openModalFetchErro = (
  mensagem = "Não foi possível carregar as informações no momento. Verifique sua conexão e tente novamente ou acione o nosso suporte.",
) => {
  if (!modalFetch || document.getElementById("modal-suporte")?.innerHTML)
    return;
  modalFetch.innerHTML = criarModal(mensagem);
};

window.closeModalFetchErro = () => {
  modalFetch.innerHTML = "";
};

window.acionarSuporteFetchErro = () => {
  window.closeModalFetchErro();
  window.openModalSuporte();
};

document.addEventListener("DOMContentLoaded", () => {
  if (modalFetch) document.body.append(modalFetch);
});
