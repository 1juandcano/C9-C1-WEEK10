const API_URL = "http://localhost:3001";

const request = async (endpoint, options = {}) => {
  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    return text ? JSON.parse(text) : {};
  } catch (err) {
    console.error("API:", err);
    throw err;
  }
};

export const http = {
  get:    (ep)       => request(ep),
  post:   (ep, data) => request(ep, { method: "POST",   body: JSON.stringify(data) }),
  patch:  (ep, data) => request(ep, { method: "PATCH",  body: JSON.stringify(data) }),
  put:    (ep, data) => request(ep, { method: "PUT",    body: JSON.stringify(data) }),
  delete: (ep)       => request(ep, { method: "DELETE" }),
};
