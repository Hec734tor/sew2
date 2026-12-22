/* ***************************************/
/*             LaVuelta2026              */
/*  etapa.js - Etapa                       */
/* ***************************************/
/*  Héctor Gavilán Menéndez - UO306079   */
/* ***************************************/

"use strict";

class Etapa {
    constructor() {
        this.xml = null;
        this.documento = null;
        this.formatosVideo = { mp4: "video/mp4", webm: "video/webm" };
        this.formatosAudio = { mp3: "audio/mpeg", wav: "audio/wav" };

        $("main > input[type='file']").on("change", (evento) => {
            this.cargarArchivo(evento.target.files[0]);
        });
    }

    cargarArchivo(archivo) {
        if (!archivo || !archivo.name.toLowerCase().endsWith(".xml")) {
            this.mostrarError("El archivo seleccionado no es un archivo XML.");
            return;
        }

        const lector = new FileReader();
        lector.onload = () => {
            this.xml = lector.result;
            this.procesarXML();
        };
        lector.onerror = () => {
            this.mostrarError("No se ha podido leer el archivo seleccionado.");
        };
        lector.readAsText(archivo);
    }

    procesarXML() {
        try {
            this.documento = $($.parseXML(this.xml));
        } catch (error) {
            this.mostrarError("El archivo seleccionado no contiene un XML válido.");
            return;
        }

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        const cargador = new CargadorKML("xml/etapa.kml");
        cargador.leerArchivoKML();

        this.limpiarSelector();
    }

    actualizarTitulo() {
        const numero = this.obtenerTexto("numeroEtapa");
        const salida = this.obtenerTexto("ciudadSalida");
        const meta = this.obtenerTexto("ciudadLlegada");
        const fecha = this.formatearFecha(this.obtenerTexto("fechaEtapa"));

        $("main > h2").text(`Etapa ${numero}: ${salida} a ${meta} (${fecha})`);
    }

    generarInformacionGeneral() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Datos"));

        const longitud = this.documento.find("longitudEtapa");
        const desnivel = this.documento.find("desnivel");
        const velocidad = this.documento.find("velocidadMedia");

        const datos = $("<ul>");
        datos.append($("<li>").text(`Longitud: ${longitud.text().trim()} ${longitud.attr("unidades")}`));
        datos.append($("<li>").text(`Desnivel: ${desnivel.text().trim()} ${desnivel.attr("unidades")}`));
        datos.append($("<li>").text(`Tiempo del ganador: ${this.formatearDuracion(this.obtenerTexto("tiempoGanador"))}`));
        datos.append($("<li>").text(`Velocidad media: ${velocidad.text().trim()} ${velocidad.attr("unidades")}`));
        datos.append($("<li>").text(`Tipo de etapa: ${this.documento.find("tipoEtapa").attr("valor")}`));
        datos.append($("<li>").text(`Coordenadas de la salida: ${this.formatearCoordenadas("salida")}`));
        datos.append($("<li>").text(`Coordenadas de la meta: ${this.formatearCoordenadas("meta")}`));
        seccion.append(datos);

        seccion.append($("<h4>").text("Referencias"));
        const referencias = $("<ul>");
        this.documento.find("referencia").each((indice, referencia) => {
            const url = $(referencia).text().trim();
            const enlace = $("<a>").attr({
                href: url,
                target: "_blank",
                title: `Abrir ${url} en una nueva pestaña`
            }).text(url);
            referencias.append($("<li>").append(enlace));
        });
        seccion.append(referencias);

        $("main").append(seccion);
    }

    generarClasificaciones() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Clasificaciones"));

        const clasificaciones = [
            { titulo: "Clasificación de la etapa", elemento: "clasificadoEtapa" },
            { titulo: "Clasificación general", elemento: "clasificadoGeneral" },
            { titulo: "Clasificación general por equipos", elemento: "clasificadoEquipo" }
        ];

        for (const clasificacion of clasificaciones) {
            seccion.append($("<h4>").text(clasificacion.titulo));

            const lista = $("<ol>");
            this.documento.find(clasificacion.elemento).each((indice, clasificado) => {
                const nodo = $(clasificado);
                const equipo = nodo.attr("equipo");
                const tiempo = this.formatearDuracion(nodo.find("tiempo").text().trim());
                const diferencia = nodo.find("diferencia");

                let texto = nodo.attr("nombre");
                if (equipo) {
                    texto += ` (${equipo})`;
                }
                texto += ` - ${tiempo}`;
                if (diferencia.length > 0) {
                    texto += ` (+${this.formatearDuracion(diferencia.text().trim())})`;
                }

                lista.append($("<li>").text(texto));
            });
            seccion.append(lista);
        }

        $("main").append(seccion);
    }

    generarMultimedia() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Multimedia"));

        const fotos = this.documento.find("foto");
        if (fotos.length > 0) {
            seccion.append($("<h4>").text("Fotografías"));
            fotos.each((indice, foto) => {
                const ruta = $(foto).text().trim();
                seccion.append($("<img>").attr({
                    src: ruta,
                    alt: `Fotografía de la etapa: ${this.nombreRecurso(ruta)}`
                }));
            });
        }

        const videos = this.documento.find("video");
        if (videos.length > 0) {
            seccion.append($("<h4>").text("Vídeos"));
            videos.each((indice, video) => {
                const ruta = $(video).text().trim();
                seccion.append(this.crearReproductor("video", ruta, this.formatosVideo,
                    `Tu navegador no puede reproducir el vídeo de la etapa: ${this.nombreRecurso(ruta)}`));
            });
        }

        const sonidos = this.documento.find("sonido");
        if (sonidos.length > 0) {
            seccion.append($("<h4>").text("Sonidos"));
            sonidos.each((indice, sonido) => {
                const ruta = $(sonido).text().trim();
                seccion.append(this.crearReproductor("audio", ruta, this.formatosAudio,
                    `Tu navegador no puede reproducir el audio de la etapa: ${this.nombreRecurso(ruta)}`));
            });
        }

        $("main").append(seccion);
    }

    generarAltimetria() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Altimetría"));
        seccion.append($("<img>").attr({
            src: "xml/altimetria.svg",
            alt: `Perfil altimétrico de la etapa ${this.obtenerTexto("numeroEtapa")}`
        }));

        $("main").append(seccion);
    }

    limpiarSelector() {
        $("main > label, main > input[type='file']").remove();
    }

    obtenerTexto(elemento) {
        return this.documento.find(elemento).first().text().trim();
    }

    formatearFecha(fecha) {
        const [año, mes, dia] = fecha.split("-");
        return `${dia}/${mes}/${año}`;
    }

    formatearDuracion(duracion) {
        const partes = duracion.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/);
        if (!partes) {
            return duracion;
        }

        const resultado = [];
        if (partes[1]) {
            resultado.push(`${partes[1]} h`);
        }
        if (partes[2]) {
            resultado.push(`${partes[2]} min`);
        }
        if (partes[3]) {
            resultado.push(`${partes[3]} s`);
        }
        return resultado.length > 0 ? resultado.join(" ") : "0 s";
    }

    formatearCoordenadas(punto) {
        const nodo = this.documento.find(punto).first();
        const latitud = nodo.find("latitud").text().trim();
        const longitud = nodo.find("longitud").text().trim();
        const altitud = nodo.find("altitud").text().trim();
        return `latitud ${latitud}, longitud ${longitud}, altitud ${altitud} m`;
    }

    crearReproductor(etiqueta, ruta, formatos, textoAlternativo) {
        const reproductor = $(`<${etiqueta}>`).attr({
            controls: "controls",
            preload: "metadata"
        });

        const punto = ruta.lastIndexOf(".");
        const base = punto > -1 ? ruta.substring(0, punto) : ruta;
        const extension = punto > -1 ? ruta.substring(punto + 1).toLowerCase() : "";

        const extensiones = [extension, ...Object.keys(formatos).filter((otra) => otra !== extension)];
        for (const ext of extensiones) {
            const fuente = $("<source>").attr("src", `${base}.${ext}`);
            if (formatos[ext]) {
                fuente.attr("type", formatos[ext]);
            }
            reproductor.append(fuente);
        }

        reproductor.append(document.createTextNode(textoAlternativo));
        return reproductor;
    }

    nombreRecurso(ruta) {
        const archivo = ruta.split("/").pop();
        return archivo.substring(0, archivo.lastIndexOf(".")) || archivo;
    }

    mostrarError(mensaje) {
        $("main").append($("<p>").text(mensaje));
    }
}

class CargadorKML {
    constructor(ruta_kml) {
        this.ruta_kml = ruta_kml;
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
    }

    leerArchivoKML() {
        fetch(this.ruta_kml)
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error(`Error ${respuesta.status} al leer ${this.ruta_kml}`);
                }
                return respuesta.text();
            })
            .then((texto) => {
                this.xml = texto;
                this.procesarArchivoKML();
                this.insertarCapaKML();
            })
            .catch(() => {
                $("main").append($("<p>").text("No se ha podido cargar el mapa dinámico de la etapa."));
            });
    }

    procesarArchivoKML() {
        const documento = new DOMParser().parseFromString(this.xml, "application/xml");
        const linea = documento.getElementsByTagName("LineString")[0];
        const coordenadas = linea.getElementsByTagName("coordinates")[0].textContent.trim();

        this.puntos_kml = coordenadas.split(/\s+/).map((punto) => {
            const [longitud, latitud] = punto.split(",").map(Number);
            return [latitud, longitud];
        });

        this.salida = this.puntos_kml[0];
    }

    insertarCapaKML() {
        const contenedor = $("<div>");
        $("main").append($("<h3>").text("Mapa dinámico"), contenedor);

        const mapa = L.map(contenedor[0]);

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>"
        }).addTo(mapa);

        L.marker(this.salida).addTo(mapa).bindPopup("Salida de la etapa");

        const recorrido = L.polyline(this.puntos_kml, { color: "red", weight: 4 }).addTo(mapa);

        const limites = recorrido.getBounds();
        for (const [latitud, longitud] of this.puntos_kml) {
            limites.extend([2 * this.salida[0] - latitud, 2 * this.salida[1] - longitud]);
        }
        mapa.setView(this.salida, mapa.getBoundsZoom(limites));
    }
}

