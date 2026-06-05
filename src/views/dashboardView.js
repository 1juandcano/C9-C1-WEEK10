import Sidebar from "@/components/Sidebar";
import { dashboardController } from "@/controllers/dashboard.controller";

export default function dashboardView() {
  setTimeout(() => dashboardController());
  return `
    <div class="flex min-h-screen bg-slate-100 dark:bg-slate-900">
      ${Sidebar("/dashboard")}
      <main class="flex-1 p-8">
        <h1 class="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Dashboard</h1>
        <div id="stats" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          ${[1,2,3,4].map(() => `<div class="animate-pulse bg-white dark:bg-slate-800 rounded-xl h-24"></div>`).join("")}
        </div>
        <div id="recent" class="grid grid-cols-1 md:grid-cols-2 gap-5"></div>
      </main>
    </div>`;
}
