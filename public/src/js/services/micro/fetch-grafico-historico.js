import {
  getCervejas,
  getLotesUnidades,
  getLeituraSensorLote,
} from "./fetch-dashboard-lote.js";

// dados do grafico-historico-lote.js
export async function carregarGraficoHistorico(idUnidade, idLote) {
  const [lotes, cervejas] = await Promise.all([
    getLotesUnidades(idUnidade),
    getCervejas(),
  ]);

  const lote = (lotes || []).find((l) => l.id == idLote);
  if (!lote) return null;

  const cerveja = (cervejas || []).find((c) => c.id == lote.fk_cerveja) || null;

  // leituras de todos os lotes da mesma receita
  const mesmaReceita = lotes.filter((l) => l.fk_cerveja == lote.fk_cerveja);
  const leituras = await Promise.all(
    mesmaReceita.map((l) => getLeituraSensorLote(l.id)),
  );

  return { lote, cerveja, lotes, leituras: leituras.flat() };
}