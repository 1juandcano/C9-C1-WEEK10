import { http } from "@/api/http";

// json-server v1 no filtra por multiples campos, se filtra en cliente
export const loginUser = async (email, password) => {
  const users = await http.get("/users");
  return users.filter((u) => u.email === email && u.password === password);
};
