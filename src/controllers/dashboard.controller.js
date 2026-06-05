import { getSession, isAdmin, statusBadge, formatDate } from "@/utils";
import { getFunctions } from "@/services/functions.service";
import { getReservations, getUsers } from "@/services/reservations.service";

export const dashboardController = async () => {
  const session = getSession();
  const statsEl = document.querySelector("#stats");
  const recentEl = document.querySelector("#recent");

  try {
    const [funcs, reservations, users] = await Promise.all([getFunctions(), getReservations(), getUsers()]);

    const myRes = isAdmin() ? reservations : reservations.filter((r) => r.userId === session.id);
    const activeFuncs = funcs.filter((f) => f.status === "active").length;
    const pendingRes = myRes.filter((r) => r.status === "pending").length;
    const confirmedRes = myRes.filter((r) => r.status === "confirmed").length;

    const card = (label, val, color) => `
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 flex flex-col gap-1">
        <span class="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">${label}</span>
        <span class="text-3xl font-bold ${color}">${val}</span>
      </div>`;

    if (isAdmin()) {
      const usersCount = users.filter((u) => u.role === "user").length;
      statsEl.innerHTML =
        card("Funciones activas", activeFuncs, "text-emerald-600 dark:text-emerald-400") +
        card("Total reservas", reservations.length, "text-indigo-600 dark:text-indigo-400") +
        card("Reservas pendientes", pendingRes, "text-yellow-600 dark:text-yellow-400") +
        card("Usuarios registrados", usersCount, "text-slate-600 dark:text-slate-300");
    } else {
      statsEl.innerHTML =
        card("Mis reservas", myRes.length, "text-indigo-600 dark:text-indigo-400") +
        card("Confirmadas", confirmedRes, "text-emerald-600 dark:text-emerald-400") +
        card("Pendientes", pendingRes, "text-yellow-600 dark:text-yellow-400") +
        card("Funciones disponibles", activeFuncs, "text-slate-600 dark:text-slate-300");
    }

    // funciones proximas
    const funcsMap = Object.fromEntries(funcs.map((f) => [f.id, f]));
    const usersMap = Object.fromEntries(users.map((u) => [u.id, u.name]));

    const recentFuncs = funcs.slice(0, 3).map((f) => `
      <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 flex flex-col gap-2">
        <div class="flex justify-between items-start gap-2">
          <span class="font-semibold text-slate-800 dark:text-slate-100 text-sm">${f.movie}</span>
          ${statusBadge(f.status)}
        </div>
        <span class="text-xs text-slate-400">${f.room} — ${formatDate(f.date)} ${f.time}</span>
        <span class="text-xs text-slate-400">Cupos: <strong class="text-slate-600 dark:text-slate-300">${f.availableSeats}/${f.totalSeats}</strong></span>
      </div>`).join("");

    const recentRes = myRes.slice(0, 3).map((r) => {
      const fn = funcsMap[r.functionId];
      return `
        <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 flex flex-col gap-2">
          <div class="flex justify-between items-start gap-2">
            <span class="font-semibold text-slate-800 dark:text-slate-100 text-sm">${fn?.movie || "—"}</span>
            ${statusBadge(r.status)}
          </div>
          ${isAdmin() ? `<span class="text-xs text-slate-400">Usuario: ${usersMap[r.userId] || "—"}</span>` : ""}
          <span class="text-xs text-slate-400">Entradas: ${r.tickets} — ${formatDate(r.reservedAt)}</span>
        </div>`;
    }).join("");

    recentEl.innerHTML = `
      <div>
        <h2 class="font-semibold text-slate-700 dark:text-slate-300 mb-3 text-sm uppercase tracking-wide">Proximas funciones</h2>
        <div class="flex flex-col gap-3">${recentFuncs || '<p class="text-slate-400 text-sm">Sin funciones.</p>'}</div>
      </div>
      <div>
        <h2 class="font-semibold text-slate-700 dark:text-slate-300 mb-3 text-sm uppercase tracking-wide">${isAdmin() ? "Ultimas reservas" : "Mis ultimas reservas"}</h2>
        <div class="flex flex-col gap-3">${recentRes || '<p class="text-slate-400 text-sm">Sin reservas.</p>'}</div>
      </div>`;
  } catch {
    statsEl.innerHTML = `<p class="text-red-500 text-sm col-span-4">Error al cargar datos. Verifica que json-server este activo.</p>`;
  }
};
