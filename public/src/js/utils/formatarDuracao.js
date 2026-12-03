// Formata uma duração (em milissegundos) de forma compacta para leitura rápida.
// Mostra no máximo as duas maiores unidades e omite partes zeradas.
// Exemplos: 4s · 1m 5s · 12m · 1h 1m · 2h
export function formatarDuracao(ms) {
  if (ms == null || isNaN(ms) || ms < 0) {
    return "—";
  }

  let totalSegundos = Math.round(ms / 1000);

  if (totalSegundos < 60) {
    return `${totalSegundos}s`;
  }

  let horas = Math.floor(totalSegundos / 3600);
  let minutos = Math.floor((totalSegundos % 3600) / 60);
  let segundos = totalSegundos % 60;

  if (horas > 0) {
    return minutos > 0 ? `${horas}h ${minutos}m` : `${horas}h`;
  }

  return segundos > 0 ? `${minutos}m ${segundos}s` : `${minutos}m`;
}
