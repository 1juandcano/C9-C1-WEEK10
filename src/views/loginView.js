import { loginController } from "@/controllers/login.controller";

export default function loginView() {
  setTimeout(() => loginController());
  return `
    <div class="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <div class="bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-sm border border-slate-700">
        <h1 class="text-2xl font-bold text-white mb-1">CineApp</h1>
        <p class="text-sm text-slate-400 mb-6">Inicia sesion para continuar</p>
        <form id="loginForm" class="flex flex-col gap-4" novalidate>
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1">Correo electronico</label>
            <input type="email" name="email" placeholder="correo@ejemplo.com"
              class="w-full border border-slate-600 rounded-lg px-3 py-2 text-sm bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1">Contrasena</label>
            <input type="password" name="password" placeholder="••••••"
              class="w-full border border-slate-600 rounded-lg px-3 py-2 text-sm bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
          </div>
          <p id="login-error" class="text-red-400 text-xs hidden"></p>
          <button type="submit" class="bg-indigo-600 hover:bg-indigo-700 text-white w-full py-2.5 rounded-lg font-medium transition-colors text-sm">
            Ingresar
          </button>
        </form>
        <p class="text-xs text-slate-500 mt-6 text-center">admin@cine.com / juan@cine.com / maria@cine.com — pass: 123456</p>
      </div>
    </div>`;
}
