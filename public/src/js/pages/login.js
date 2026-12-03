window.passwordVisible = function () {
  let inputPassword = document.getElementById("iptPassword");
  let iconVisible = document.getElementById("iconPasswordVisible");
  let iconInvisible = document.getElementById("iconPasswordInvisible");

  iconVisible.style.display = "block";
  iconInvisible.style.display = "none";
  inputPassword.type = "text";
};

window.passwordInvisible = function () {
  let inputPassword = document.getElementById("iptPassword");
  let iconVisible = document.getElementById("iconPasswordVisible");
  let iconInvisible = document.getElementById("iconPasswordInvisible");

  iconVisible.style.display = "none";
  iconInvisible.style.display = "block";
  inputPassword.type = "password";
};

const iptEmail = document.getElementById("iptEmail");
const iptPassword = document.getElementById("iptPassword");

const erroEmail = document.getElementById("erroEmail");
const erroSenha = document.getElementById("erroSenha");

iptEmail.addEventListener("input", () => {
  let msg = validarEmail(iptEmail.value);
  mostrarErro(iptEmail, erroEmail, msg);
});

iptPassword.addEventListener("input", () => {
  let msg = iptPassword.value.trim() === "" ? "" : "";
  mostrarErro(iptPassword, erroSenha, msg);
});

window.handleFormLogin = async () => {
  let emailVal = iptEmail.value.trim();
  let senhaVal = iptPassword.value;

  let tudoCerto = true;

  let msgEmail = validarEmail(emailVal);
  mostrarErro(iptEmail, erroEmail, msgEmail);
  if (msgEmail !== "") {
    tudoCerto = false;
  }

  let msgSenha = senhaVal === "" ? "Digite sua senha." : "";
  mostrarErro(iptPassword, erroSenha, msgSenha);
  if (msgSenha !== "") {
    tudoCerto = false;
  }

  if (!tudoCerto) {
    const primeiroInvalido = document.querySelector(".campo-entrada.invalido");
    if (primeiroInvalido) {
      primeiroInvalido.focus();
    }
    return;
  }

  await fetch("/usuarios/autenticar", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: emailVal,
      senha: senhaVal,
    }),
  })
    .then(async function (response) {
      if (response.ok) {
        const data = await response.json();
        sessionStorage.ID_USUARIO = data.id;
        ((sessionStorage.NOME = data.nome),
          (sessionStorage.EMAIL = data.email));
        sessionStorage.CARGO = data.cargo;
        sessionStorage.NOME_EMPRESA = data.empresa;
        sessionStorage.ID_EMPRESA = data.id_empresa;
        sessionStorage.QTD_UNIDADE = data.qtd_unidade;
        sessionStorage.PLANO = data.plano;
        console.log(data);

        exibirNotificacao(
          "sucesso",
          "Bem-vindo à Zymos! Redirecionando para o panorama...",
        );

        setTimeout(() => {
          window.location = "../pages/dashboard/panorama.html";
        }, 3000);
      } else {
        mostrarErro(iptEmail, erroEmail, "Email ou senha incorretos.");
        exibirNotificacao("alerta", "Email ou senha incorretos.");
        iptEmail.focus();
      }
    })
    .catch(function (erro) {
      console.log(erro);
      mostrarErro(iptEmail, erroEmail, "Email ou senha incorretos.");
      exibirNotificacao(
        "alerta",
        "Não foi possível realizar o login. Tente novamente.",
      );
      iptEmail.focus();
    });
};
