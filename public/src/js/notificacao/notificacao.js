let timeoutNotificacao;

export function exibirNotificacao(tipo, mensagem) {
  const divNotificacao = document.getElementById("notificacao");
  if (!divNotificacao) return;

  clearTimeout(timeoutNotificacao);

  let classeTipo = "toast-sucesso";
  let icone = "fa-solid fa-check";
  let titulo = "Sucesso!";

  if (tipo === "alerta") {
    classeTipo = "toast-alerta";
    icone = "fa-solid fa-triangle-exclamation";
    titulo = "Alerta!";
  }

  divNotificacao.innerHTML = `
    <div id="toastCard" class="toast ${classeTipo}">
      <div class="toast-icone">
        <i class="${icone}"></i>
      </div>
      <div class="toast-conteudo">
        <p class="toast-titulo">${titulo}</p>
        <p class="toast-descricao">${mensagem}</p>
      </div>
      <div class="toast-progresso">
        <span></span>
      </div>
    </div>
  `;

  const toastCard = document.getElementById("toastCard");
  setTimeout(() => {
    toastCard.classList.add("ativo");
  }, 10);

  timeoutNotificacao = setTimeout(() => {
    toastCard.classList.remove("ativo");
  }, 5000);
}

window.exibirNotificacao = exibirNotificacao;
