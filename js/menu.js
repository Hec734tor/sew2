/* ************************************************************ */
/*                         LaVuelta2026                         */
/*          menu.js - Menú              */
/* ************************************************************ */
/*              Héctor Gavilán Menéndez - UO306079              */
/* ************************************************************ */

"use strict";
class Menu {
    constructor() {
        this.boton = document.querySelector("header > button");
        this.menu = document.querySelector("header > nav"); 
        this.boton.addEventListener("click", this.desplegar.bind(this));
    }

    desplegar() {
       const nav = document.querySelector("nav"); // primer <nav> del documento: el menú de la cabecera
        const abierto = nav.classList.toggle("abierto"); 

        this.boton.textContent = abierto ? "x" : "☰";
        this.boton.setAttribute("aria-expanded", String(abierto));
        this.boton.setAttribute("aria-label",
            abierto ? "Cerrar menú de navegación" : "Abrir menú de navegación");

    }

}
const menu = new Menu();