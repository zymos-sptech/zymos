export function formatarNumeroPtBr(valor, casasDecimais) {
  let numero = Number(valor);
  if (isNaN(numero)) {
    return "—";
  }

  let casas = 1;
  if (typeof casasDecimais === "number" && !isNaN(casasDecimais)) {
    casas = casasDecimais;
  }

  return numero.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas
  });
}

// Converte uma data vinda da API (ISO em UTC, ex: "2026-12-03T17:00:00.000Z")
// para a hora local do navegador, no formato "14:00:00".
export function formatarHora(dataTexto) {
  if (!dataTexto) {
    return "";
  }

  let dataObj = new Date(dataTexto);
  if (isNaN(dataObj.getTime())) {
    return "";
  }

  return dataObj.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
