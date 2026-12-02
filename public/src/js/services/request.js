import { exibirNotificacao } from "../notificacao/notificacao.js";

// URL base do backend
const APP_HOST = window.APP_HOST || "localhost";
const APP_PORT = window.APP_PORT || "3333";
const BASE_URL = `http://${APP_HOST}:${APP_PORT}`;

/**
 * Wrapper genérico para requisições com tratamento de timeout e erro 401 (NÃO AUTORIZADO).
 */

export default async function request(endpoint, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  const defaultHeaders = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  let sessaoExpirada = false;

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: defaultHeaders,
    });

    if (response.status === 401) {
      sessaoExpirada = true;
      sessionStorage.clear();
      window.location.href = "/login.html";
      throw new Error("Sessão expirada. Faça login novamente.");
    }

    if (!response.ok) {
      exibirNotificacao("alerta", "Erro ao carregar os dados.");
    }

    if (response.status === 204) {
      return null;
    }

    const text = await response.text();

    if (!text.trim()) {
      return null;
    }

    try {
      return JSON.parse(text);
    } catch (error) {
      console.error("Resposta inválida do servidor:", {
        endpoint,
        response: text,
      });
      exibirNotificacao("alerta", "Erro ao carregar os dados.");
      throw error;
    }
  } catch (error) {
    if (!sessaoExpirada && endpoint !== "/helpdesk") {
      if (error.name === "AbortError") {
        window.openModalFetchErro?.(
          "Tempo limite para tentar carregar os dados, tente novamente mais tarde. Ou entre em contato com o suporte.",
        );
      } else {
        window.openModalFetchErro?.(
          "Erro ao tentar carregar os dados, tente novamente mais tarde ou entre em contato com o nosso suporte.",
        );
      }
    }

    if (error.name === "AbortError") {
      throw new Error(
        "Tempo limite de requisição excedido. Verifique sua conexão.",
      );
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
