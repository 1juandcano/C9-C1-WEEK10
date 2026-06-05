import { saveSession, showToast } from "@/utils";
import { navigateTo } from "@/router/router";
import { loginUser } from "@/services/auth.service";

export const loginController = () => {
  const form = document.querySelector("#loginForm");
  const errorEl = document.querySelector("#login-error");

  const showError = (msg) => { errorEl.textContent = msg; errorEl.classList.remove("hidden"); };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.classList.add("hidden");
    const email = form.email.value.trim();
    const password = form.password.value.trim();
    if (!email || !password) { showError("Completa todos los campos."); return; }

    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Cargando...";

    try {
      const users = await loginUser(email, password);
      if (!users.length) { showError("Credenciales incorrectas."); return; }
      const u = users[0];
      saveSession({ id: parseInt(u.id), name: u.name, role: u.role });
      showToast(`Bienvenido, ${u.name}`);
      navigateTo("/dashboard");
    } catch {
      showError("No se pudo conectar con la API.");
    } finally {
      btn.disabled = false; btn.textContent = "Ingresar";
    }
  });
};
