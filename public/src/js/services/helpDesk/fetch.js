import request from "../request.js";

export async function createChamado(email, titulo, descricao) {
  console.log("entrou no fetch")
  const body = {
    summary: titulo,
    description: descricao,
    email: email,
  };
  const req = await request(`/helpdesk`, {
    method: "POST",
    body: JSON.stringify(body),
  });

  if (!req) return false;

  return true;
}
