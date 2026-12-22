/* ************************************************************ */
/*                         LaVuelta2026                         */
/*          formulario.js - Procesamiento del formulario        */
/* ************************************************************ */
/*              Héctor Gavilán Menéndez - UO306079              */
/* ************************************************************ */

"use strict";

class Formulario {

    constructor() {
        // Número de preguntas acertadas
        this.puntuacion = 0;

        // Respuestas que no puntúan 
        this.dureza = "";
        this.descripcion = "";
        this.usuario = "";

      
        this.parrafoCalificacion = null;

        // Respuestas correctas de la etapa 5
        this.solucion = {
            numeroEtapa: 5,
            fecha: "2026-08-26",
            salida: "falset",
            llegada: "roquetes",
            tipo: "media_montaña",
            hitos: ["puerto", "bonificado"],
            longitud: 173.3,
            desnivel: 1662
        };

        const casillas = document.querySelectorAll('input[name="hitos"]');
        for (const casilla of casillas) {
            casilla.addEventListener("change", () => {
                if (casilla.checked) {
                    for (const otra of casillas) {
                        if (otra !== casilla) {
                            otra.checked = false;
                        }
                    }
                }
            });
        }

        const boton = document.querySelector('form button[type="submit"]');
        boton.addEventListener("click", this.analizar.bind(this));
    }

    analizar(event) {
        event.preventDefault();

        // Formulario más próximo al botón pulsado
        const form = event.target.closest("form");
        this.formulario = form;
        this.puntuacion = 0;

        // 7. Dureza de la etapa (no puntúa)
        this.dureza = form.querySelector('input[name="durezaEtapa"]').value;

        // 10. Descripción de la etapa (no puntúa)
        this.descripcion = form.querySelector('textarea[name="descripcionEtapa"]').value.trim();

        // Nombre del participante (no puntúa)
        this.usuario = form.querySelector('input[name="nombreParticipante"]').value.trim();

        // 1. Número de la etapa
        const numero = form.querySelector('input[name="numeroEtapa"]').value;
        if (numero !== "" && Number(numero) === this.solucion.numeroEtapa) {
            this.puntuacion++;
        }

        // 2. Fecha de la etapa
        const fecha = form.querySelector('input[name="fechaEtapa"]').value;
        if (fecha === this.solucion.fecha) {
            this.puntuacion++;
        }

        // 3. Lugar de salida
        const salida = form.querySelector('select[name="lugarSalida"]').value;
        if (salida === this.solucion.salida) {
            this.puntuacion++;
        }

        // 4. Lugar de llegada
        const llegada = form.querySelector('select[name="lugarLlegada"]').value;
        if (llegada === this.solucion.llegada) {
            this.puntuacion++;
        }

        // 5. Tipo de etapa
        const tipo = form.querySelector('input[name="tipoEtapa"]:checked');
        if (tipo !== null && tipo.value === this.solucion.tipo) {
            this.puntuacion++;
        }

        // 6. Hito presente en la etapa 
        const hito = form.querySelector('input[name="hitos"]:checked');
        if (hito !== null && this.solucion.hitos.includes(hito.value)) {
            this.puntuacion++;
        }

        // 8. Longitud en kilómetros
        const longitud = form.querySelector('input[name="longitudEtapa"]').value;
        if (longitud !== "" && Number(longitud) === this.solucion.longitud) {
            this.puntuacion++;
        }

        // 9. Desnivel acumulado en metros
        const desnivel = form.querySelector('input[name="desnivelEtapa"]').value;
        if (desnivel !== "" && Number(desnivel) === this.solucion.desnivel) {
            this.puntuacion++;
        }

        this.calificar();
    }

    // Crea un párrafo con la calificación y lo añade debajo del formulario
    calificar() {
        const usuario = this.usuario === "" ? "Participante" : this.usuario;
        const descripcion = this.descripcion === "" ? "está vacía" : `es "${this.descripcion}"`;

        // Si ya se había calificado antes, se sustituye el párrafo anterior
        if (this.parrafoCalificacion !== null) {
            this.parrafoCalificacion.remove();
        }

        const parrafo = document.createElement("p");
        parrafo.textContent = `${usuario} has obtenido ${this.puntuacion} puntos, ` +
            `la dureza que has asignado a la etapa es ${this.dureza} y tu descripción ${descripcion}`;
        this.formulario.insertAdjacentElement("afterend", parrafo);

        this.parrafoCalificacion = parrafo;
    }
}

const formulario = new Formulario();