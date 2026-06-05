import "@/style.css";
import { router } from "@/router/router";

const saved = localStorage.getItem("darkMode");
if (saved === "true") document.documentElement.classList.add("dark");

document.addEventListener("DOMContentLoaded", () => router());
