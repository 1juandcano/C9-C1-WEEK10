import { navigateTo } from "@/router/router";
import { isAuthenticated } from "@/utils";

export default function notFoundView() {
  setTimeout(() => {
    document.querySelector("#go-home")?.addEventListener("click", () =>
      navigateTo(isAuthenticated() ? "/dashboard" : "/")
    );
  });
  return `
    <div class="min-h-screen flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-900 text-center p-8">
      <h1 class="text-6xl font-bold text-indigo-400 mb-3">404</h1>
      <p class="text-slate-600 dark:text-slate-400 mb-6">Esta pagina no existe.</p>
      <button id="go-home" class="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
        Volver al inicio
      </button>
    </div>`;
}
