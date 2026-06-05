import Sidebar from "@/components/Sidebar";
import { functionsController } from "@/controllers/functions.controller";
import { isAdmin } from "@/utils";

export default function functionsView() {
  setTimeout(() => functionsController());
  return `
    <div class="flex min-h-screen bg-slate-100 dark:bg-slate-900">
      ${Sidebar("/functions")}
      <main class="flex-1 p-8">
        <div class="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 class="text-2xl font-bold text-slate-800 dark:text-slate-100">Cartelera</h1>
          <div class="flex gap-3 flex-wrap items-center">
            <input id="search-input" type="text" placeholder="Buscar pelicula..."
              class="border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48"/>
            <select id="filter-status"
              class="border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Todos los estados</option>
              <option value="active">Activa</option>
              <option value="cancelled">Cancelada</option>
            </select>
            ${isAdmin() ? `
              <button id="btn-new-function"
                class="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors">
                + Nueva funcion
              </button>` : ""}
          </div>
        </div>
        <div id="functions-container" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <p class="text-slate-400 text-sm">Cargando...</p>
        </div>
        <div id="pagination" class="flex justify-center gap-2 mt-8"></div>
      </main>
    </div>`;
}
