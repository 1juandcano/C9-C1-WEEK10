import { http } from "@/api/http";

const norm = (r) => ({ ...r, id: parseInt(r.id), userId: parseInt(r.userId), functionId: parseInt(r.functionId), tickets: parseInt(r.tickets) });

export const getReservations = async () => (await http.get("/reservations")).map(norm);
export const createReservation = async (data) => norm(await http.post("/reservations", data));
export const updateReservation = (id, data) => http.patch(`/reservations/${id}`, data);
export const deleteReservation = (id) => http.delete(`/reservations/${id}`);
export const getUsers = async () => (await http.get("/users")).map((u) => ({ ...u, id: parseInt(u.id) }));
