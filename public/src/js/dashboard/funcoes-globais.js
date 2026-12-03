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