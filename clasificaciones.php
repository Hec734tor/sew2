<?php
declare(strict_types=1);
require_once 'php/controladorClasificaciones.php';
$controlador = new ControladorClasificaciones();
$contenidoMain = $controlador->obtenerContenidoMain();
?>
<!DOCTYPE HTML>
<html lang="es">
<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Clasificaciones</title>
     <link rel="icon" type="image/x-icon" href="multimedia/favicon.ico" />

    <meta name="author" content="Héctor Gavilán Menéndez" />
    <meta name="description" content="Documento clasificaciones.html del proyecto LaVuelta2026" />

    <meta name ="viewport" content ="width=device-width, initial-scale=1.0" />
 <script src="js/menu.js" defer></script>
<script src="js/buscador.js" defer></script>
    <!--Enlace a las hojas de estilo-->
    <link rel="stylesheet" type="text/css" href="estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="estilo/layout.css" />
</head>

<body>
   <!-- contenido de clasificaciones.html  -->
    <header>
        <h1><a href="index.html" title="Página principal de LaVuelta2026">La Vuelta 2026</a></h1>
         <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>
    <nav>
        <a href="index.html" title="Página principal de LaVuelta2026">Inicio</a>
        <a href="ciclista.html" title="Información y datos del ciclista">Ciclista</a>
        <a href="equipo.html" title="Información sobre el equipo del ciclista">Equipo</a>
        <a href="etapa.html" title="Información sobre la etapa">Etapa</a>
        <a href="meteorologia.html" title="Previsión meteorológica de la etapa">Meteorología</a>
        <a href="clasificaciones.php" aria-current="page" title="Clasificaciones generales y por equipos">Clasificaciones</a>
        <a href="juegos.html" title="Juego sobre la LaVuelta2026">Juegos</a>
        <a href="ayuda.html" title="Ayuda y manual de uso del sitio web LaVuelta2026">Ayuda</a>
    </nav>
</header>
 <!--Herramientas-->
<div>
        <search aria-label="Buscador">
        <label for="busqueda">
            <img src="multimedia/buscador.png" alt="Icono de lupa para la búsqueda" />
        </label>
        <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar..." />
        </search>
        
    <a href = "php/admin.php" title = "Acceso a la página de administración de LaVuelta2026" >
    <img src = "multimedia/admin.png" alt = "icono admin" width = "16" height = "16" />
    Admin
    </a>
    </div>

    
    <nav aria-label="migas">
        <ol>
            <li><a href="index.html" title="Página principal de LaVuelta2026">Inicio</a></li>
            <li>>></li>
            <li>Clasificaciones</li>
        </ol>
    </nav>
        <main>
          <?= $contenidoMain ?>
</main>
        <footer>
        <p>Héctor Gavilán Menéndez</p>
        <address>
            <a href="mailto:UO306079@uniovi.es" title="Enviar un correo electrónico al autor">UO306079@uniovi.es</a>
        </address>
    </footer>
</body>
</html>