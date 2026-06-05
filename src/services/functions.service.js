import { http } from "@/api/http";

const norm = (f) => ({ ...f, id: parseInt(f.id), totalSeats: parseInt(f.totalSeats), availableSeats: parseInt(f.availableSeats) });

export const getFunctions = async () => (await http.get("/functions")).map(norm);
export const getFunctionById = async (id) => norm(await http.get(`/functions/${id}`));

export const createFunction = async (data) => {
  const all = await http.get("/functions");
  const nextId = all.length > 0 ? Math.max(...all.map((f) => parseInt(f.id))) + 1 : 1;
  return norm(await http.post("/functions", { id: nextId, ...data }));
};

export const updateFunction = (id, data) => http.patch(`/functions/${id}`, data);
export const deleteFunction = (id) => http.delete(`/functions/${id}`);
