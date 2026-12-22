/* ***************************************/
/*             LaVuelta2026              */
/*  ciudad.js - Ciudad de salida: Falset */
/* ***************************************/
/*  Héctor Gavilán Menéndez - UO306079   */
/* ***************************************/

"use strict";

class Ciudad {

    // Constructor: recibe el nombre, el país y el gentilicio
    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
        this.poblacion = 0;
        this.latitud = 0;
        this.longitud = 0;

        this.apikey = "4c5b648e0fe8d5fe00ca93705256702e";
        this.url = "https://api.openweathermap.org/data/2.5/weather";
        this.meteorologia = null;
    }

    // Rellena el resto de atributos
    rellenarAtributos(poblacion, latitud, longitud) {
        this.poblacion = poblacion;
        this.latitud = latitud;
        this.longitud = longitud;
    }

    // Devuelve el nombre de la ciudad
    getCiudad() {
        return this.nombre;
    }

    // Devuelve el nombre del país
    getPais() {
        return this.pais;
    }

    // Devuelve el gentilicio y la población como una lista no ordenada HTML
    getInformacionSecundaria() {
        return `<ul>
            <li>Gentilicio: ${this.gentilicio}</li>
            <li>Población: ${this.poblacion} habitantes</li>
        </ul>`;
    }

    // Escribe las coordenadas como un párrafo nuevo en la primera sección del main
    escribeCoordenadas() {
        const seccion = document.querySelector("main section");
        const parrafo = document.createElement("p");
        parrafo.textContent = `Coordenadas del centro de la ciudad: latitud ${this.latitud}, longitud ${this.longitud}`;
        seccion.appendChild(parrafo);
    }

    getMeteorologia() {
        $.ajax({
            dataType: "xml",
            url: this.url,
            method: "GET",
            data: {
                lat: this.latitud,
                lon: this.longitud,
                mode: "xml",
                units: "metric",
                lang: "es",
                appid: this.apikey
            },
            success: (datos) => {
                this.procesarXML(datos);
                this.mostrarMeteorologia();
            },
            error: () => {
                this.mostrarErrorMeteorologia();
            }
        });
    }

    procesarXML(datos) {
        const desfase = Number($("timezone", datos).text()) || 0;

        this.meteorologia = {
            temperatura: $("temperature", datos).attr("value"),
            sensacionTermica: $("feels_like", datos).attr("value"),
            humedad: $("humidity", datos).attr("value"),
            unidadHumedad: $("humidity", datos).attr("unit"),
            presion: $("pressure", datos).attr("value"),
            unidadPresion: $("pressure", datos).attr("unit"),
            velocidadViento: $("speed", datos).attr("value"),
            unidadViento: $("speed", datos).attr("unit") || "m/s",
            direccionViento: $("direction", datos).attr("value"),
            codigoViento: $("direction", datos).attr("code"),
            salidaSol: this.horaLocal($("sun", datos).attr("rise"), desfase),
            puestaSol: this.horaLocal($("sun", datos).attr("set"), desfase),
            descripcion: $("weather", datos).attr("value"),
            icono: $("weather", datos).attr("icon")
        };
    }

    mostrarMeteorologia() {
        const datos = this.meteorologia;
        const hoy = new Date().toLocaleDateString("es-ES", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });

        const seccion = $("<section>");
        seccion.append($("<h3>").text(`El tiempo meteorológico hoy (${hoy})`));

        seccion.append($("<img>").attr({
            src: `https://openweathermap.org/img/wn/${datos.icono}@2x.png`,
            alt: `Icono del tiempo actual en ${this.nombre}: ${datos.descripcion}`
        }));

        const lista = $("<ul>");
        lista.append($("<li>").text(`Estado del cielo: ${datos.descripcion}`));
        lista.append($("<li>").text(`Temperatura: ${datos.temperatura} °C`));
        lista.append($("<li>").text(`Sensación térmica: ${datos.sensacionTermica} °C`));
        lista.append($("<li>").text(`Humedad: ${datos.humedad} ${datos.unidadHumedad}`));
        lista.append($("<li>").text(`Presión atmosférica: ${datos.presion} ${datos.unidadPresion}`));
        lista.append($("<li>").text(`Velocidad del viento: ${datos.velocidadViento} ${datos.unidadViento}`));
        lista.append($("<li>").text(`Dirección del viento: ${datos.direccionViento}° (${datos.codigoViento})`));
        lista.append($("<li>").text(`Salida del sol: ${datos.salidaSol}`));
        lista.append($("<li>").text(`Puesta del sol: ${datos.puestaSol}`));
        seccion.append(lista);

        $("main").append(seccion);
    }

    mostrarErrorMeteorologia() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("El tiempo meteorológico hoy"));
        seccion.append($("<p>").text("No se ha podido obtener la información meteorológica de OpenWeatherMap."));
        $("main").append(seccion);
    }

    horaLocal(horaUTC, desfase) {
        if (!horaUTC) {
            return "no disponible";
        }
        const fecha = new Date(Date.parse(horaUTC + "Z") + desfase * 1000);
        return fecha.toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "UTC"
        });
    }
}

// Instancia de la ciudad de salida de la etapa 5
const falset = new Ciudad("Falset", "España", "falsetense");
falset.rellenarAtributos(2890, 41.1462, 0.8201);

// Sección con el nombre, el país y la información secundaria
const seccionCiudad = document.createElement("section");
const tituloCiudad = document.createElement("h3");
tituloCiudad.textContent = `${falset.getCiudad()} (${falset.getPais()})`;
seccionCiudad.appendChild(tituloCiudad);
seccionCiudad.insertAdjacentHTML("beforeend", falset.getInformacionSecundaria());

// La sección va justo después del h2 Meteorología, adyacente al mismo
const encabezadoMeteo = document.querySelector("main > h2");
encabezadoMeteo.insertAdjacentElement("afterend", seccionCiudad);

// Las coordenadas se añaden al final de esa sección
falset.escribeCoordenadas();

falset.getMeteorologia();
