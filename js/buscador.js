/* ************************************************************ */
/*                         LaVuelta2026                         */
/*          buscador.js - Buscador                              */
/* ************************************************************ */
/*              Héctor Gavilán Menéndez - UO306079              */
/* ************************************************************ */

"use strict";
class Buscador {
   constructor() {
        this.lupa = document.querySelector("search > label > img");
        this.entrada = document.querySelector("search > input");

        this.lupa.addEventListener("click", this.buscar.bind(this));

        this.entrada.addEventListener("keypress", function (evento) {
            if (evento.key === "Enter") {
                this.buscar();
            }
        }.bind(this));
    }  
 buscar() {
        this.limpiar_busqueda(); 

        const resultados = [];
        const texto = this.entrada.value.trim();

        if (texto !== "") {
            const textoEscapado = texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const regexp = new RegExp(textoEscapado, "gi");

           
            const recorrido = document.createTreeWalker(document.querySelector("body"), NodeFilter.SHOW_TEXT);

           
            let nodo = recorrido.nextNode();

          
            while (nodo !== null) {
                regexp.lastIndex = 0; 
                if (regexp.test(nodo.textContent)) {
                    resultados.push(nodo);
                }
                nodo = recorrido.nextNode();
            }

            
            resultados.forEach(function (nodo) {
                const nuevoTexto = nodo.textContent.replaceAll(regexp, "<mark>$&</mark>");

              
                const plantilla = document.createElement("template");
                plantilla.innerHTML = nuevoTexto;
                nodo.replaceWith(plantilla.content);
            });
        }
    }

   //Limpia las busquedas anteriores
    limpiar_busqueda() {
        const marcas = document.querySelectorAll("mark");

        marcas.forEach(function (marca) {
            marca.replaceWith(document.createTextNode(marca.textContent));
        });

        document.body.normalize(); 
    }
}

const buscador = new Buscador();
