/* ***************************************/
/*             LaVuelta2026              */
/*  equipo.js - Equipo del ciclista */
/* ***************************************/
/*  Héctor Gavilán Menéndez - UO306079   */
/* ***************************************/

"use strict";
class Ciclista {

    // Constructor con todos los datos del ciclista
    constructor(dorsal, nombre, apellidos, fechaNacimiento, nacionalidad, codigoNacionalidad) {
        this.dorsal = dorsal;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNacimiento = fechaNacimiento;
        this.nacionalidad = nacionalidad;
        this.codigoNacionalidad = codigoNacionalidad;
    }

    // Devuelve el nombre completo del ciclista (formato: Nombre – Apellidos)
    getNombreCompleto() {
        return `${this.nombre} – ${this.apellidos}`;
    }

    // Devuelve el dorsal del ciclista
    getDorsal() {
        return this.dorsal;
    }

    // Devuelve la fecha de nacimiento y la nacionalidad (formato: fecha, nacionalidad)
    getInformacionAdicional() {
        return `${this.fechaNacimiento}, ${this.nacionalidad}`;
    }
}

class Equipo {

    // Constructor: recibe el nombre, el código UCI y el país
    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.director = "";
        this.categoria = "";
        this.paginaWeb = "";
    }

    // Rellena el resto de atributos
    rellenarAtributos(director, categoria, paginaWeb) {
        this.director = director;
        this.categoria = categoria;
        this.paginaWeb = paginaWeb;
    }

    // Devuelve el nombre del equipo y su código UCI
    datosBasicos() {
        return `${this.nombre} (${this.codigoUCI})`;
    }

    // Devuelve el país al que representa el equipo
    getPais() {
        return this.pais;
    }

    // Devuelve el director y la categoría como una lista no ordenada 
    getInformacionSecundaria() {
        return `<ul>
            <li>Director: ${this.director}</li>
            <li>Categoría: ${this.categoria}</li>
        </ul>`;
    }

    // Escribe el enlace a la ficha del equipo en la primera sección del main
    getPaginaWeb() {
        const seccion = document.querySelector("main section");
        const parrafo = document.createElement("p");
        const enlace = document.createElement("a");
        enlace.href = this.paginaWeb;
        enlace.title = "Ficha del equipo en la web oficial de La Vuelta";
        enlace.textContent = `Ficha de ${this.nombre} en La Vuelta 2026`;
        parrafo.appendChild(enlace);
        seccion.appendChild(parrafo);
    }

    // Lee lavuelta.json con fetch(), se queda con el equipo cuyo código UCI
    async leerEquipo() {
        const respuesta = await fetch("js/lavuelta.json");
        if (!respuesta.ok) {
            throw new Error(`No se ha podido leer lavuelta.json (HTTP ${respuesta.status})`);
        }
        const datos = await respuesta.json();

        const equipo = datos.equipos.find((equipoLeido) => equipoLeido.codigo_uci === this.codigoUCI);
        if (equipo === undefined) {
            throw new Error(`El equipo ${this.codigoUCI} no aparece en lavuelta.json`);
        }

        this.alinearCiclistas(equipo);
    }

     // Crea un objeto Ciclista por cada corredor del equipo y lo guarda en la alineación
    alinearCiclistas(equipo) {
        this.alineacion = [];
        equipo.corredores.forEach((corredor) => {
            const ciclista = new Ciclista(
                corredor.dorsal,
                corredor.nombre,
                corredor.apellidos,
                corredor.fecha_nacimiento,
                corredor.nacionalidad,
                corredor.nacionalidad_codigo
            );
            this.alineacion.push(ciclista);
        });
    }
 // Añade la alineación, ordenada por dorsal
    mostrarAlineacion() {
        const seccion = document.querySelector("main > section:last-of-type");
        const ordenados = [...this.alineacion].sort((a, b) => a.getDorsal() - b.getDorsal());
        console.log(ordenados);
        ordenados.forEach((ciclista) => {
            const articulo = `<article>
                <h4>${ciclista.getNombreCompleto()}</h4>
                <img src="multimedia/icono_ciclista.png" alt="Icono genérico de un ciclista" width="128" height="128" />
                <p>DORSAL: ${ciclista.getDorsal()}</p>
                <p>${ciclista.getInformacionAdicional()}</p>
            </article>`;
            seccion.insertAdjacentHTML("beforeend", articulo);
        });
    }
}


// Instancia del equipo
const alpecin = new Equipo("Alpecin-Premier Tech", "APC", "Bélgica");
alpecin.rellenarAtributos("WILLEMS Frederik", "UCI WorldTeam",
    "https://www.lavuelta.es/es/equipo/APT/alpecin-premier-tech");

// Sección con los datos básicos, el país y la información secundaria
const seccionEquipo = document.createElement("section");
const tituloEquipo = document.createElement("h3");
tituloEquipo.textContent = `${alpecin.datosBasicos()} – ${alpecin.getPais()}`;
seccionEquipo.appendChild(tituloEquipo);
seccionEquipo.insertAdjacentHTML("beforeend", alpecin.getInformacionSecundaria());

const encabezadoEquipo = document.querySelector("main > h2");
encabezadoEquipo.insertAdjacentElement("afterend", seccionEquipo);

// El enlace a la ficha 
alpecin.getPaginaWeb();
alpecin.leerEquipo().then(() => {
    alpecin.mostrarAlineacion();
});