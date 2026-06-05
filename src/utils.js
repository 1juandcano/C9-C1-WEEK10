export const saveSession = (user) => localStorage.setItem("session", JSON.stringify(user));
export const getSession = () => JSON.parse(localStorage.getItem("session"));
export const removeSession = () => localStorage.removeItem("session");
export const isAuthenticated = () => !!getSession();
export const isAdmin = () => getSession()?.role === "admin";

export const showToast = (message, type = "success") => {
  const container = document.querySelector("#toast-container");
  if (!container) return;
  const colors = { success: "bg-emerald-600", error: "bg-red-600", info: "bg-blue-600" };
  const toast = document.createElement("div");
  toast.className = `${colors[type] || colors.info} text-white px-4 py-3 rounded-lg shadow-lg text-sm max-w-xs`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
};

export const showLoader = () => {
  if (document.querySelector("#global-loader")) return;
  const el = document.createElement("div");
  el.id = "global-loader";
  el.className = "fixed inset-0 bg-black/30 flex items-center justify-center z-40";
  el.innerHTML = `<div class="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin"></div>`;
  document.body.appendChild(el);
};
export const hideLoader = () => document.querySelector("#global-loader")?.remove();

export const formatDate = (d) => {
  if (!d) return "-";
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
};

export const statusBadge = (status, map) => {
  const defaults = {
    active:    { label: "Activa",     cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200" },
    cancelled: { label: "Cancelada",  cls: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300" },
    pending:   { label: "Pendiente",  cls: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200" },
    confirmed: { label: "Confirmada", cls: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" },
  };
  const s = (map || defaults)[status] || { label: status, cls: "bg-gray-100 text-gray-700" };
  return `<span class="px-2 py-0.5 rounded-full text-xs font-semibold ${s.cls}">${s.label}</span>`;
};
