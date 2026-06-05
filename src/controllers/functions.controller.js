import { isAdmin, showToast, showLoader, hideLoader, statusBadge, formatDate } from "@/utils";
import { getFunctions, createFunction, updateFunction, deleteFunction } from "@/services/functions.service";

const PAGE_SIZE = 6;
let allFunctions = [];
let currentPage = 1;
let searchTerm = "";
let filterStatus = "";

// renderiza las cards de funciones
const render = () => {
  const container = document.querySelector("#functions-container");
  let filtered = allFunctions;
  if (searchTerm) filtered = filtered.filter((f) => f.movie.toLowerCase().includes(searchTerm));
  if (filterStatus) filtered = filtered.filter((f) => f.status === filterStatus);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = 1;
  const page = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  if (!page.length) {
    container.innerHTML = `<p class="text-slate-400 text-sm col-span-3">No hay funciones que mostrar.</p>`;
  } else {
    container.innerHTML = page.map(fnCard).join("");
  }
  renderPagination(totalPages, "#pagination");
  bindFnButtons();
};

const fnCard = (f) => `
  <article class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 flex flex-col gap-3" data-fn-id="${f.id}">
    <div class="flex items-start justify-between gap-2">
      <h3 class="font-semibold text-slate-800 dark:text-slate-100 text-base leading-tight">${f.movie}</h3>
      ${statusBadge(f.status)}
    </div>
    <div class="text-xs text-slate-500 dark:text-slate-400 flex flex-col gap-1">
      <span>Sala: <strong class="text-slate-700 dark:text-slate-300">${f.room}</strong></span>
      <span>Fecha: <strong class="text-slate-700 dark:text-slate-300">${formatDate(f.date)} — ${f.time}</strong></span>
      <span>Cupos: <strong class="text-slate-700 dark:text-slate-300">${f.availableSeats} / ${f.totalSeats}</strong></span>
    </div>
    <div class="flex gap-2 flex-wrap mt-1">
      ${f.status === "active" ? `<button class="btn-reserve text-xs px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition-colors" data-id="${f.id}">Reservar</button>` : ""}
      ${isAdmin() ? `
        <button class="btn-edit-fn text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 transition-colors" data-id="${f.id}">Editar</button>
        <button class="btn-del-fn text-xs px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900 text-red-600 dark:text-red-300 hover:bg-red-100 transition-colors" data-id="${f.id}">Eliminar</button>
      ` : ""}
    </div>
  </article>`;

const renderPagination = (totalPages, selector) => {
  const el = document.querySelector(selector);
  if (!el || totalPages <= 1) { if (el) el.innerHTML = ""; return; }
  el.innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1).map((i) =>
    `<button class="${i === currentPage ? "bg-indigo-600 text-white" : "bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50"} px-3 py-1.5 rounded-lg text-sm font-medium transition-colors" data-page="${i}">${i}</button>`
  ).join("");
  el.querySelectorAll("[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => { currentPage = parseInt(btn.dataset.page); render(); });
  });
};

const bindFnButtons = () => {
  document.querySelectorAll(".btn-reserve").forEach((btn) => {
    btn.addEventListener("click", () => openReserveModal(parseInt(btn.dataset.id)));
  });
  document.querySelectorAll(".btn-edit-fn").forEach((btn) => {
    btn.addEventListener("click", () => openFnModal("edit", parseInt(btn.dataset.id)));
  });
  document.querySelectorAll(".btn-del-fn").forEach((btn) => {
    btn.addEventListener("click", () => confirmDeleteFn(parseInt(btn.dataset.id)));
  });
};

// modal crear/editar funcion (solo admin)
const openFnModal = (mode, id = null) => {
  const fn = id ? allFunctions.find((f) => f.id === id) : null;
  document.body.insertAdjacentHTML("beforeend", `
    <div id="fn-modal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-30 p-4">
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 class="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">${mode === "create" ? "Nueva funcion" : "Editar funcion"}</h2>
        <form id="fn-form" class="flex flex-col gap-3">
          <label class="text-sm text-slate-600 dark:text-slate-300 font-medium">Pelicula *
            <input name="movie" value="${fn?.movie || ""}" class="mt-1 w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white" placeholder="Nombre de la pelicula"/>
          </label>
          <label class="text-sm text-slate-600 dark:text-slate-300 font-medium">Sala *
            <input name="room" value="${fn?.room || ""}" class="mt-1 w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white" placeholder="Sala 1"/>
          </label>
          <div class="grid grid-cols-2 gap-3">
            <label class="text-sm text-slate-600 dark:text-slate-300 font-medium">Fecha *
              <input name="date" type="date" value="${fn?.date || ""}" class="mt-1 w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white"/>
            </label>
            <label class="text-sm text-slate-600 dark:text-slate-300 font-medium">Hora *
              <input name="time" type="time" value="${fn?.time || ""}" class="mt-1 w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white"/>
            </label>
          </div>
          <label class="text-sm text-slate-600 dark:text-slate-300 font-medium">Capacidad total *
            <input name="totalSeats" type="number" min="1" value="${fn?.totalSeats || ""}" class="mt-1 w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white"/>
          </label>
          <label class="text-sm text-slate-600 dark:text-slate-300 font-medium">Estado
            <select name="status" class="mt-1 w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white">
              <option value="active" ${fn?.status === "active" ? "selected" : ""}>Activa</option>
              <option value="cancelled" ${fn?.status === "cancelled" ? "selected" : ""}>Cancelada</option>
            </select>
          </label>
          <div class="flex gap-2 justify-end mt-2">
            <button type="button" id="fn-cancel" class="px-4 py-2 rounded-lg text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 transition-colors">Cancelar</button>
            <button type="submit" class="px-4 py-2 rounded-lg text-sm bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-medium">Guardar</button>
          </div>
        </form>
      </div>
    </div>`);

  const modal = document.querySelector("#fn-modal");
  const close = () => { modal.remove(); document.removeEventListener("keydown", onEsc); };
  const onEsc = (e) => { if (e.key === "Escape") close(); };
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  document.addEventListener("keydown", onEsc);
  document.querySelector("#fn-cancel").addEventListener("click", close);

  document.querySelector("#fn-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const movie = form.movie.value.trim();
    const room = form.room.value.trim();
    const date = form.date.value;
    const time = form.time.value;
    const totalSeats = parseInt(form.totalSeats.value);
    const status = form.status.value;

    if (!movie || !room || !date || !time || !totalSeats) { showToast("Completa todos los campos obligatorios.", "error"); return; }

    showLoader();
    try {
      if (mode === "create") {
        const nueva = await createFunction({ movie, room, date, time, totalSeats, availableSeats: totalSeats, status });
        allFunctions.push(nueva);
        showToast("Funcion creada.");
      } else {
        await updateFunction(fn.id, { movie, room, date, time, totalSeats, status });
        const idx = allFunctions.findIndex((f) => f.id === fn.id);
        allFunctions[idx] = { ...allFunctions[idx], movie, room, date, time, totalSeats, status };
        showToast("Funcion actualizada.");
      }
      close();
      render();
    } catch { showToast("Error al guardar.", "error"); }
    finally { hideLoader(); }
  });
};

// modal para reservar entradas (usuarios)
const openReserveModal = (fnId) => {
  const fn = allFunctions.find((f) => f.id === fnId);
  if (!fn || fn.status === "cancelled") { showToast("Esta funcion no esta disponible.", "error"); return; }
  if (fn.availableSeats === 0) { showToast("No hay cupos disponibles.", "error"); return; }

  document.body.insertAdjacentHTML("beforeend", `
    <div id="reserve-modal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-30 p-4">
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 class="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">Reservar entradas</h2>
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">${fn.movie} — ${formatDate(fn.date)} ${fn.time}</p>
        <p class="text-sm text-slate-600 dark:text-slate-300 mb-4">Cupos disponibles: <strong>${fn.availableSeats}</strong></p>
        <form id="reserve-form" class="flex flex-col gap-3">
          <label class="text-sm text-slate-600 dark:text-slate-300 font-medium">Cantidad de entradas *
            <input name="tickets" type="number" min="1" max="${fn.availableSeats}" value="1"
              class="mt-1 w-full border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 dark:text-white"/>
          </label>
          <div class="flex gap-2 justify-end mt-2">
            <button type="button" id="res-cancel" class="px-4 py-2 rounded-lg text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 transition-colors">Cancelar</button>
            <button type="submit" class="px-4 py-2 rounded-lg text-sm bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-medium">Confirmar reserva</button>
          </div>
        </form>
      </div>
    </div>`);

  const modal = document.querySelector("#reserve-modal");
  const close = () => { modal.remove(); document.removeEventListener("keydown", onEsc2); };
  const onEsc2 = (e) => { if (e.key === "Escape") close(); };
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  document.addEventListener("keydown", onEsc2);
  document.querySelector("#res-cancel").addEventListener("click", close);

  document.querySelector("#reserve-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const tickets = parseInt(e.target.tickets.value);
    if (!tickets || tickets < 1) { showToast("Ingresa una cantidad valida.", "error"); return; }
    if (tickets > fn.availableSeats) { showToast(`Solo hay ${fn.availableSeats} cupos disponibles.`, "error"); return; }

    const { getSession } = await import("@/utils");
    const { createReservation } = await import("@/services/reservations.service");
    const { updateFunction: uf } = await import("@/services/functions.service");
    const session = getSession();
    const today = new Date();
    const reservedAt = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;

    showLoader();
    try {
      await createReservation({ userId: session.id, functionId: fn.id, tickets, reservedAt, status: "pending" });
      // actualizar cupos disponibles
      const newAvailable = fn.availableSeats - tickets;
      await uf(fn.id, { availableSeats: newAvailable });
      const idx = allFunctions.findIndex((f) => f.id === fn.id);
      allFunctions[idx].availableSeats = newAvailable;
      showToast("Reserva creada. Estado: pendiente.");
      close();
      render();
    } catch { showToast("Error al crear la reserva.", "error"); }
    finally { hideLoader(); }
  });
};

const confirmDeleteFn = async (id) => {
  if (!confirm("¿Eliminar esta funcion?")) return;
  showLoader();
  try {
    await deleteFunction(id);
    allFunctions = allFunctions.filter((f) => f.id !== id);
    render();
    showToast("Funcion eliminada.");
  } catch { showToast("Error al eliminar.", "error"); }
  finally { hideLoader(); }
};

export const functionsController = async () => {
  try {
    showLoader();
    allFunctions = await getFunctions();
    render();
  } catch {
    document.querySelector("#functions-container").innerHTML =
      `<p class="text-red-500 text-sm col-span-3">Error al cargar funciones. Verifica que json-server este activo.</p>`;
  } finally { hideLoader(); }

  document.querySelector("#btn-new-function")?.addEventListener("click", () => openFnModal("create"));
  document.querySelector("#search-input")?.addEventListener("input", (e) => {
    searchTerm = e.target.value.toLowerCase().trim(); currentPage = 1; render();
  });
  document.querySelector("#filter-status")?.addEventListener("change", (e) => {
    filterStatus = e.target.value; currentPage = 1; render();
  });
};
