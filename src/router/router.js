import loginView from "@/views/loginView";
import dashboardView from "@/views/dashboardView";
import functionsView from "@/views/functionsView";
import reservationsView from "@/views/reservationsView";
import notFoundView from "@/views/notFoundView";
import { isAuthenticated, isAdmin } from "@/utils";

const routes = {
  "/": loginView,
  "/dashboard": dashboardView,
  "/functions": functionsView,
  "/reservations": reservationsView,
};

export const navigateTo = (path) => {
  history.pushState({}, "", path);
  router();
};

export const router = () => {
  const app = document.querySelector("#app");
  const path = window.location.pathname;

  // sin sesion solo puede estar en "/"
  if (!isAuthenticated() && path !== "/") {
    history.replaceState({}, "", "/");
    app.innerHTML = loginView();
    return;
  }

  // con sesion no puede volver al login
  if (isAuthenticated() && path === "/") {
    history.replaceState({}, "", "/dashboard");
    app.innerHTML = dashboardView();
    return;
  }

  const view = routes[path] || notFoundView;
  app.innerHTML = view();
};

window.addEventListener("popstate", router);
