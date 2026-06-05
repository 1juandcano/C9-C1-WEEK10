import { getSession, isAdmin, showToast, showLoader, hideLoader, statusBadge, formatDate } from "@/utils";
import { getReservations, updateReservation, deleteReservation, getUsers } from "@/services/reservations.service";
import { getFunctions, updateFunction } from "@/services/functions.service";

const PAGE_SIZE = 8;
let allReservations = [];
let allFunctions = [];
let allUsers = [];
let currentPage = 1;
let filterStatus = "";

const render = () => {
  const session = getSession();
  const container = document.querySelector("#reservations-container");

  let filtered = isAdmin()
    ? allReservations
    : allReservations.filter((r) => r.userId === session.id);

  if (filterStatus) filtered = filtered.filter((r) => r.status === filterStatus);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = 1;
  const page = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  if (!page.length) {
    container.innerHTML = `<p class="text-slate-400 text-sm">No hay reservas que mostrar.</p>`;
  } else {
    container.innerHTML = page.map(resRow).join("");
  }
  renderPagination(totalPages);
  bindResButtons();
};

const funcsMap = () => Object.fromEntries(allFunctions.map((f) => [f.id, f]));
const usersMap = () => Object.fromEntries(allUsers.map((u) => [u.id, u.name]));

const resRow = (r) => {
  const fn = funcsMap()[r.functionId];
  const canEdit = (r.status !== "cancelled") && (isAdmin() || r.userId === getSession().id);
  const canDelete = isAdmin();

  return `
    <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
      <div class="flex flex-col gap-1">
        <span class="font-semibold text-slate-800 dark:text-slate-100 text-sm">${fn?.movie || "Funcion eliminada"}</span>
        <span class="text-xs text-slate-400">${fn ? `${fn.room} — ${formatDate(fn.date)} ${fn.time}` : "—"}</span>
        ${isAdmin() ? `<span class="text-xs text-slate-400">Usuario: <strong>${usersMap()[r.userId] || "—"}</strong></span>` : ""}
        <span class="text-xs text-slate-400">Entradas: <strong>${r.tickets}</strong> — Reservado: ${formatDate(r.reservedAt)}</span>
      </div>
      <div class="flex items-center gap-2 flex-wrap">
        ${statusBadge(r.status)}
        ${canEdit ? `<button class="btn-edit-res text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 transition-colors" data-id="${r.id}">
          ${isAdmin() ? "Gestionar" : "Modificar"}
        </button>` : ""}
        ${canDelete ? `<button class="btn-del-res text-xs px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900 text-red-600 dark:text-red-300 hover:bg-red-100 transition-colors" data-id="${r.id}">Eliminar</button>` : ""}
        ${!isAdmin() && r.status !== "cancelled" ? `<button class="btn-cancel-res text-xs px-3 py-1.5 rounded-lg bg-orange-50 dark:bg-orange-900 text-orange-600 dark:text-orange-300 hover:bg-orange-100 transition-colors" data-id="${r.id}">Cancelar</button>` : ""}
      </div>
    </div>`;
};

const renderPagination = (totalPages) => {
  const el = document.querySelector("#res-pagination");
  if (!el || totalPages <= 1) { if (el) el.innerHTML = ""; return; }
  el.innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map((i) =>
    `<button class="${i === currentPage ? "bg-indigo-600 text-white" : "bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50"} px-3 py-1.5 rounded-lg text-sm font-medium transition-colors" data-page="${i}">${i}</button>`
  ).join("");
  el.querySelectorAll("[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => { currentPage = parseInt(btn.dataset.page); render(); });
  });
};

const bindResButtons = () => {
  document.querySelectorAll(".btn-edit-res").forEach((btn) => {
    btn.addEventListener("click", () => openEditModal(parseInt(btn.dataset.id)));
  });
  document.querySelectorAll(".btn-del-res").forEach((btn) => {
    btn.addEventListener("click", () => confirmDeleteRes(parseInt(btn.dataset.id)));
  });
  document.querySelectorAll(".btn-cancel-res").forEach((btn) => {
    btn.addEventListener("click", () => cancelReservation(parseInt(btn.dataset.id)));
  });
};

const openEditModal = (id) => {
  const r = allReservations.find((x) => x.id === id);
  const fn = funcsMap()[r.functionId];

  // admin puede cambiar estado; usuario solo puede cambiar cantidad (si funcion no inicio)
  const adminOptions = ["pending", "confirmed", "cancelled"];
  const labels = { pending: "Pendiente", confirmed: "Confirmada", cancelled: "Cancelada" };

  document.body.insertAdjacentHTML("beforeend", `
    <div id="res-edit-modal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-30 p-4">
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 class="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">${isAdmin() ? "Gestionar reserva" : "Modificar reserva"}</h2>
        <p class="text-sm text-slate-400 mb-4">${fn?.movie || "—"}</p>
        <form id="res-edit-form" class="flex flex-col gap-3">
          ${isAdmin() ? `
            <label class="text-sm text-slate-600 dark:text-slate-300 font-medium">Estado
              <select name="status" class="mt-1 w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white">
                ${adminOptions.map((s) => `<option value="${s}" ${r.status === s ? "selected" : ""}>${labels[s]}</option>`).join("")}
              </select>
            </label>` : `
            <label class="text-sm text-slate-600 dark:text-slate-300 font-medium">Cantidad de entradas
              <input name="tickets" type="number" min="1" max="${(fn?.availableSeats || 0) + r.tickets}" value="${r.tickets}"
                class="mt-1 w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white"/>
            </label>`}
          <div class="flex gap-2 justify-end mt-2">
            <button type="button" id="res-edit-cancel" class="px-4 py-2 rounded-lg text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 transition-colors">Cancelar</button>
            <button type="submit" class="px-4 py-2 rounded-lg text-sm bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-medium">Guardar</button>
          </div>
        </form>
      </div>
    </div>`);

  const modal = document.querySelector("#res-edit-modal");
  const close = () => { modal.remove(); document.removeEventListener("keydown", onEsc); };
  const onEsc = (e) => { if (e.key === "Escape") close(); };
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  document.addEventListener("keydown", onEsc);
  document.querySelector("#res-edit-cancel").addEventListener("click", close);

  document.querySelector("#res-edit-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    showLoader();
    try {
      if (isAdmin()) {
        const newStatus = form.status.value;
        // si admin cancela, devolver cupos
        if (newStatus === "cancelled" && r.status !== "cancelled" && fn) {
          await updateFunction(fn.id, { availableSeats: fn.availableSeats + r.tickets });
          const fi = allFunctions.findIndex((f) => f.id === fn.id);
          allFunctions[fi].availableSeats += r.tickets;
        }
        await updateReservation(r.id, { status: newStatus });
        const ri = allReservations.findIndex((x) => x.id === r.id);
        allReservations[ri].status = newStatus;
      } else {
        const newTickets = parseInt(form.tickets.value);
        const diff = newTickets - r.tickets; // positivo = mas entradas, negativo = menos
        if (fn && diff > fn.availableSeats) { showToast("No hay suficientes cupos.", "error"); hideLoader(); return; }
        if (fn) {
          await updateFunction(fn.id, { availableSeats: fn.availableSeats - diff });
          const fi = allFunctions.findIndex((f) => f.id === fn.id);
          allFunctions[fi].availableSeats -= diff;
        }
        await updateReservation(r.id, { tickets: newTickets });
        const ri = allReservations.findIndex((x) => x.id === r.id);
        allReservations[ri].tickets = newTickets;
      }
      showToast("Reserva actualizada.");
      close();
      render();
    } catch { showToast("Error al actualizar.", "error"); }
    finally { hideLoader(); }
  });
};

const cancelReservation = async (id) => {
  if (!confirm("¿Cancelar esta reserva?")) return;
  const r = allReservations.find((x) => x.id === id);
  if (r.status === "cancelled") { showToast("Ya esta cancelada.", "info"); return; }
  const fn = funcsMap()[r.functionId];
  showLoader();
  try {
    await updateReservation(id, { status: "cancelled" });
    if (fn) {
      await updateFunction(fn.id, { availableSeats: fn.availableSeats + r.tickets });
      const fi = allFunctions.findIndex((f) => f.id === fn.id);
      allFunctions[fi].availableSeats += r.tickets;
    }
    const ri = allReservations.findIndex((x) => x.id === id);
    allReservations[ri].status = "cancelled";
    render();
    showToast("Reserva cancelada. Cupos devueltos.");
  } catch { showToast("Error al cancelar.", "error"); }
  finally { hideLoader(); }
};

const confirmDeleteRes = async (id) => {
  if (!confirm("¿Eliminar esta reserva?")) return;
  const r = allReservations.find((x) => x.id === id);
  const fn = funcsMap()[r.functionId];
  showLoader();
  try {
    await deleteReservation(id);
    if (fn && r.status !== "cancelled") {
      await updateFunction(fn.id, { availableSeats: fn.availableSeats + r.tickets });
    }
    allReservations = allReservations.filter((x) => x.id !== id);
    render();
    showToast("Reserva eliminada.");
  } catch { showToast("Error al eliminar.", "error"); }
  finally { hideLoader(); }
};

export const reservationsController = async () => {
  try {
    showLoader();
    [allReservations, allFunctions, allUsers] = await Promise.all([getReservations(), getFunctions(), getUsers()]);
    render();
  } catch {
    document.querySelector("#reservations-container").innerHTML =
      `<p class="text-red-500 text-sm">Error al cargar reservas. Verifica que json-server este activo.</p>`;
  } finally { hideLoader(); }

  document.querySelector("#filter-res-status")?.addEventListener("change", (e) => {
    filterStatus = e.target.value; currentPage = 1; render();
  });
};
