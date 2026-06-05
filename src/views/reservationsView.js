import Sidebar from "@/components/Sidebar";
import { reservationsController } from "@/controllers/reservations.controller";
import { isAdmin } from "@/utils";

export default function reservationsView() {
  setTimeout(() => reservationsController());
  return `
    <div class="flex min-h-screen bg-slate-100 dark:bg-slate-900">
      ${Sidebar("/reservations")}
      <main class="flex-1 p-8">
        <div class="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 class="text-2xl font-bold text-slate-800 dark:text-slate-100">
            ${isAdmin() ? "Todas las reservas" : "Mis reservas"}
          </h1>
          <div class="flex gap-3 flex-wrap items-center">
            <select id="filter-res-status"
              class="border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">Todos los estados</option>
              <option value="pending">Pendiente</option>
              <option value="confirmed">Confirmada</option>
              <option value="cancelled">Cancelada</option>
            </select>
          </div>
        </div>
        <div id="reservations-container" class="flex flex-col gap-4">
          <p class="text-slate-400 text-sm">Cargando...</p>
        </div>
        <div id="res-pagination" class="flex justify-center gap-2 mt-8"></div>
      </main>
    </div>`;
}
