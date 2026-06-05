import { removeSession, isAdmin } from "@/utils";
import { navigateTo } from "@/router/router";

export default function Sidebar(activePath = "") {
  const links = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/functions", label: "Cartelera" },
    { path: "/reservations", label: isAdmin() ? "Todas las reservas" : "Mis reservas" },
  ];

  const navLinks = links.map((l) => {
    const active = activePath === l.path;
    return `<a href="${l.path}" data-link
      class="px-3 py-2 rounded-lg text-sm font-medium transition-colors
      ${active ? "bg-indigo-600 text-white" : "text-slate-300 hover:bg-slate-700 hover:text-white"}">
      ${l.label}
    </a>`;
  }).join("");

  setTimeout(() => {
    document.querySelectorAll("[data-link]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        navigateTo(a.getAttribute("href"));
      });
    });
    document.querySelector("#logoutBtn")?.addEventListener("click", () => {
      removeSession();
      navigateTo("/");
    });
    document.querySelector("#darkToggle")?.addEventListener("click", () => {
      const dark = document.documentElement.classList.toggle("dark");
      localStorage.setItem("darkMode", dark);
    });
  });

  return `
    <aside class="w-64 shrink-0 bg-slate-900 dark:bg-slate-950 text-white h-screen flex flex-col p-5 sticky top-0">
      <h2 class="text-xl font-bold text-indigo-400 mb-1">CineApp</h2>
      <p class="text-xs text-slate-400 mb-8">${isAdmin() ? "Administrador" : "Usuario"}</p>
      <nav class="flex flex-col gap-1 flex-1">${navLinks}</nav>
      <div class="flex flex-col gap-2 mt-4">
        <button id="darkToggle" class="text-left text-xs text-slate-400 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-700 transition-colors">
          Modo oscuro
        </button>
        <button id="logoutBtn" class="text-left text-sm text-red-400 hover:text-white hover:bg-red-500 px-3 py-2 rounded-lg transition-colors cursor-pointer">
          Cerrar sesion
        </button>
      </div>
    </aside>`;
}
