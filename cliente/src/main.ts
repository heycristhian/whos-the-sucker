// Ponto de entrada das telas: monta o App dentro da <div id="app"> do index.html.
import { mount } from "svelte";
import App from "./App.svelte";
import "./estilos.css";

const alvo = document.getElementById("app");
if (!alvo) throw new Error("Faltou a <div id=\"app\"> no index.html");

export default mount(App, { target: alvo });
