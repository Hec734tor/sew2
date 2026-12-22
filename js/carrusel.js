
 /* ***************************************/
/*             LaVuelta2026              */
/*  carrusel.js-Carrusel de fotografías  */
/* ***************************************/
/*  Héctor Gavilán Menéndez - UO306079   */
/* ***************************************/

"use strict";
class Carrusel {
 
    constructor(busqueda) {
        this.busqueda = busqueda;   // término de búsqueda para la API de Flickr
        this.actual = 0;            // índice de la foto que se muestra
        this.maximo = 4;       
        this.fotografias = [];      // fotos procesadas del JSON
    }
 
    /**
     * Devuelve un objeto JSON con las fotos que responden al término de búsqueda.
     */
    getFotografias() {
        $.ajax({
            dataType: "jsonp",
            url: "https://api.flickr.com/services/feeds/photos_public.gne",
            jsonp: "jsoncallback",
            method: "GET",
            data: {
                tags: this.busqueda,
                tagmode: "any",
                format: "json"
            },
            success: (datos) => {
                this.json = datos;
                this.procesarJSONFotografias(datos);
                this.mostrarFotografias();
            },
            error: () => {
                this.mostrarError();
            }
        });
    }
 
    
    procesarJSONFotografias(json) {
        this.fotografias = [];
        const numeroFotos = this.maximo + 1;
 
        for (const item of json.items) {
            if (this.fotografias.length === numeroFotos) {
                break;
            }
 
            const url = item.media.m.replace("_m.", "_z.");
            const repetida = this.fotografias.some((foto) => foto.url === url);
 
            if (!repetida) {
                const titulo = item.title.trim();
                this.fotografias.push({
                    url: url,
                    titulo: titulo !== "" ? titulo : "Fotografía de La Vuelta 2026"
                });
            }
        }
 

        if (this.fotografias.length < numeroFotos) {
            this.maximo = this.fotografias.length - 1;
        }
    }
 
    mostrarFotografias() {
        if (this.fotografias.length === 0) {
            this.mostrarError();
            return;
        }
 
        const primera = this.fotografias[this.actual];
 
        const articulo = $("<article>");
        articulo.append($("<h2>").text("Instantáneas de LaVuelta"));
        articulo.append($("<img>").attr({
            src: primera.url,
            alt: primera.titulo
        }));
 
        $("main").append(articulo);
 
        setInterval(this.cambiarFotografia.bind(this), 3000);
    }
 
    cambiarFotografia() {
        this.actual++;
        if (this.actual > this.maximo) {
            this.actual = 0;
        }
 
        const foto = this.fotografias[this.actual];
        $("article h2 + img").attr({
            src: foto.url,
            alt: foto.titulo
        });
    }
 
    mostrarError() {
        const articulo = $("<article>");
        articulo.append($("<h2>").text("Instantáneas de LaVuelta"));
        articulo.append($("<p>").text("No se han podido cargar las fotografías de Flickr."));
        $("main").append(articulo);
    }
}