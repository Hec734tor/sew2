 /* ***************************************/
/*             LaVuelta2026              */
/*       noticia.js-Noticias                   */
/* ***************************************/
/*  Héctor Gavilán Menéndez - UO306079   */
/* ***************************************/


"user strict";

class Noticias {
    constructor (busqueda) {
         this.busqueda = busqueda;
        this.url = "https://api.thenewsapi.com/v1/news/all";
        this.apikey = "jt2SIkxOOUwl5eMd9ZbC8e6MXxuesCgQVIBFDnEx";
        this.noticias = [];
    }
 buscar() {
        const parametros = new URLSearchParams({
            api_token: this.apikey,
            search: this.busqueda,
            language: "es,en",
            sort: "published_on",
            limit: 3
        });

        return fetch(`${this.url}?${parametros.toString()}`)
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error(`Error HTTP ${respuesta.status}`);
                }
                return respuesta.json();
            })
            .then((datos) => {
                this.procesarInformacion(datos);
                this.mostrarNoticias();
            })
            .catch(() => {
                this.mostrarError();
            });
    }

    procesarInformacion(datos) {
        this.noticias = [];

        for (const noticia of datos.data) {
            const entradilla = noticia.description || noticia.snippet || "";

            this.noticias.push({
                titular: noticia.title,
                entradilla: entradilla.trim(),
                fuente: noticia.source,
                enlace: noticia.url
            });
        }
    }

    mostrarNoticias() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Noticias"));

        if (this.noticias.length === 0) {
            seccion.append($("<p>").text("No se han encontrado noticias sobre La Vuelta 2026."));
        }

        for (const noticia of this.noticias) {
            const articulo = $("<article>");
            articulo.append($("<h4>").text(noticia.titular));

            if (noticia.entradilla !== "") {
                articulo.append($("<p>").text(noticia.entradilla));
            }

            const enlace = $("<a>").attr({
                href: noticia.enlace,
                title: `Leer la noticia completa en ${noticia.fuente}`
            }).text(noticia.fuente);

            articulo.append($("<p>").text("Fuente: ").append(enlace));
            seccion.append(articulo);
        }

        $("main").append(seccion);
    }

    /**
     * Mensaje alternativo si no se pueden obtener las noticias.
     */
    mostrarError() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Noticias"));
        seccion.append($("<p>").text("No se han podido cargar las noticias de TheNewsApi."));
        $("main").append(seccion);
    }
}
