import request from "../request.js";

const empresaId = sessionStorage.getItem("ID_EMPRESA");

export function getUnidades() {
  return request(`/empresa/${empresaId}`);
}
