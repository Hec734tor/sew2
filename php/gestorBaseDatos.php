<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

   
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
          /* Inicialización de los atributos de la clase */
        $this->server   = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }



      /* Método auxiliar: ejecuta un para ejecutar en script con varias setencias */
    private function ejecutarScriptMultiple(mysqli $conexion, string $script): void
    {
        $conexion->multi_query($script);
        do {
            $resultado = $conexion->store_result();
            if ($resultado instanceof mysqli_result) {
                $resultado->free();
            }
        } while ($conexion->more_results() && $conexion->next_result());
    }

    /* TODO: Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {  $conexion = null;
        try {
            $script = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();
            $this->ejecutarScriptMultiple($conexion, $script);
            return "Base de datos '{$this->database}' creada correctamente.";
        } catch (Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
       $conexion = null;
        try {
            $script = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();
            $this->ejecutarScriptMultiple($conexion, $script);
            return "Base de datos '{$this->database}' borrada correctamente.";
        } catch (Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {
          $conexion = null;
        try {
            $script = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();
            $this->ejecutarScriptMultiple($conexion, $script);
            return "Base de datos '{$this->database}' reinicializada correctamente (tablas vacías).";
        } catch (Exception $e) {
            return "Error al reinicializar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
             
                try {
                    $conexion->query("SET FOREIGN_KEY_CHECKS = 1"); //Reactivo las claves foráneas
                } catch (Exception $e) {
                    
                }
                $conexion->close();
            }
        }
    }
    
    /* TODO: Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $conexion = null;
        $sentencia = null;
        $fichero = null;
        try {
            $ruta = __DIR__ . "/etapas.csv";
            $fichero = fopen($ruta, "r");
            if ($fichero === false) {
                throw new Exception("No se pudo abrir el archivo '$ruta'.");
            }

            $conexion = $this->conectarBaseDatos();
            $sentencia = $conexion->prepare($this->leerScriptSQL("insertarEtapa.sql"));

            /* La primera línea es la cabecera que nos muestra que es cada dato del csv: num;fecha;salida;llegada;distancia;tipo */
            fgetcsv($fichero, 0, ";", "\"", "\\");

            $insertadas = 0;
            while (($linea = fgetcsv($fichero, 0, ";", "\"", "\\")) !== false) {
                if (count($linea) < 5) {
                    continue; /* Línea vacía o incompleta, la saltamos*/
                }

                $etapa      = (int) $linea[0];
                $fecha      = trim($linea[1]);                                  
                $salida     = trim($linea[2]);
                $llegada    = trim($linea[3]);
                $kilometros = (float) str_replace(" km", "", trim($linea[4]));   

                $sentencia->bind_param("isssd", $etapa, $fecha, $salida, $llegada, $kilometros);
                $sentencia->execute();
                $insertadas++;
            }

            return "Se han cargado $insertadas etapas desde etapas.csv.";
        } catch (Exception $e) {
            return "Error al cargar las etapas (CSV): " . $e->getMessage();
        } finally {
            if ($fichero !== null && $fichero !== false) {
                fclose($fichero);
            }
            if ($sentencia !== null && $sentencia !== false) {
                $sentencia->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;
        $sentenciaEquipo = null;
        $sentenciaCorredor = null;
        try {
            $ruta = __DIR__ . "/../js/lavuelta.json";
            $contenido = file_get_contents($ruta);
            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo '$ruta'.");
            }

            $datos = json_decode($contenido, true);
            if (!is_array($datos) || !isset($datos["equipos"])) {
                throw new Exception("El archivo lavuelta.json no tiene el formato esperado.");
            }
            //Preparo las sentencias para evitar inyección SQL
            $conexion = $this->conectarBaseDatos();
            $sentenciaEquipo   = $conexion->prepare($this->leerScriptSQL("insertarEquipo.sql"));
            $sentenciaCorredor = $conexion->prepare($this->leerScriptSQL("insertarCorredor.sql"));

            $numEquipos = 0;
            $numCorredores = 0;

            foreach ($datos["equipos"] as $indice => $equipo) {
                /* El JSON no tiene identificador de equipo: se usa su posición en el archivo (1, 2, 3...) */
                $idEquipo  = $indice + 1;
                $codigoUci = $equipo["codigo_uci"];
                $nombreEq  = $equipo["nombre"];

                $sentenciaEquipo->bind_param("iss", $idEquipo, $codigoUci, $nombreEq);
                $sentenciaEquipo->execute();
                $numEquipos++;

                foreach ($equipo["corredores"] as $corredor) {
                    $dorsal       = (int) $corredor["dorsal"];
                    $nombre       = $corredor["nombre"] . " " . $corredor["apellidos"];
                    $nacionalidad = $corredor["nacionalidad_codigo"];  

                    $sentenciaCorredor->bind_param("issi", $dorsal, $nombre, $nacionalidad, $idEquipo);
                    $sentenciaCorredor->execute();
                    $numCorredores++;
                }
            }

            return "Se han cargado $numEquipos equipos y $numCorredores corredores desde lavuelta.json.";
        } catch (Exception $e) {
            return "Error al cargar equipos y corredores (JSON): " . $e->getMessage();
        } finally {
            if ($sentenciaEquipo !== null && $sentenciaEquipo !== false) {
                $sentenciaEquipo->close();
            }
            if ($sentenciaCorredor !== null && $sentenciaCorredor !== false) {
                $sentenciaCorredor->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        $sentencia = null;
        try {
            $ruta = __DIR__ . "/abandonos.xml";
            $contenido = file_get_contents($ruta);
            if ($contenido === false) {
                throw new Exception("No se pudo leer el archivo '$ruta'.");
            }
            $xml = new SimpleXMLElement($contenido);

            $conexion = $this->conectarBaseDatos();
            $sentencia = $conexion->prepare($this->leerScriptSQL("insertarAbandono.sql"));

            $insertados = 0;
             foreach ($xml->etapa as $etapa) {
                $numEtapa = (int) $etapa["numero"];

                foreach ($etapa->abandono as $abandono) {
                    $dorsal = (int) $abandono["dorsal"];
                    $motivo = trim((string) $abandono);

                    $sentencia->bind_param("iis", $dorsal, $numEtapa, $motivo);
                    $sentencia->execute();
                    $insertados++;
                }
            }

            return "Se han cargado $insertados abandonos desde abandonos.xml.";
        } catch (Exception $e) {
            return "Error al cargar los abandonos (XML): " . $e->getMessage();
        } finally {
            if ($sentencia !== null && $sentencia !== false) {
                $sentencia->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO */
    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */
  private function descargarDatosEtapa(int $numEtapa): array
{
    /* La etapa 21 se lee del fichero CSV */
    if ($numEtapa === 21) {
        $corredores = [];
        $fichero = null;
        try {
            $ruta = __DIR__ . "/etapa21.csv";
            $fichero = fopen($ruta, "r");
            if ($fichero === false) {
                throw new Exception("No se pudo abrir el archivo '$ruta'.");
            }

            /* Cabecera: Puesto;Corredor;Dorsal;Equipo;Tiempo;Diferencia;Bonificacion;Penalizacion */
            fgetcsv($fichero, 0, ";", "\"", "\\");

            while (($linea = fgetcsv($fichero, 0, ";", "\"", "\\")) !== false) {
                if (count($linea) < 8) {
                    continue;
                }
                $corredores[] = new Corredor(
                    trim($linea[0]), trim($linea[1]), trim($linea[2]), trim($linea[3]),
                    trim($linea[4]), trim($linea[5]), trim($linea[6]), trim($linea[7])
                );
            }
        } catch (Exception $e) {
            throw new Exception("Error al leer etapa21.csv: " . $e->getMessage());
        } finally {
            if ($fichero !== null && $fichero !== false) {
                fclose($fichero);
            }
        }
        return $corredores;
    }

    /* El resto de etapas se obtienen con el scraper */
    $scraper = new ScraperVuelta($this->urlBaseEtapa . $numEtapa);
    return $scraper->procesar();
}
    
    /* TODO: Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
         set_time_limit(600);

        $conexion = null;
        $sentencia = null;
        try {
            $conexion = $this->conectarBaseDatos();

            /* Vaciamos las clasificaciones anteriores */
            $conexion->query($this->leerScriptSQL("vaciarClasificacionEtapa.sql"));

            /*Dorsales existentes en la BD */
            $dorsalesValidos = [];
            $resultado = $conexion->query("SELECT dorsal FROM corredores");
            while ($fila = $resultado->fetch_assoc()) {
                $dorsalesValidos[(int) $fila["dorsal"]] = true;
            }
            $resultado->free();

            if (empty($dorsalesValidos)) {
                throw new Exception("No hay corredores en la base de datos. Carga primero el JSON.");
            }

           
            $sentencia = $conexion->prepare($this->leerScriptSQL("insertarClasificacionEtapa.sql"));
            $insertados = 0;

            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {
                $corredores = $this->descargarDatosEtapa($numEtapa);

                foreach ($corredores as $corredor) {
                    /* Se descartan filas sin posición numérica o sin dorsal válido (ej. registro "Sin datos") */
                    if (!ctype_digit($corredor->puesto) || !ctype_digit($corredor->dorsal)) {
                        continue;
                    }
                    $dorsal = (int) $corredor->dorsal;
                    if (!isset($dorsalesValidos[$dorsal])) {
                        continue;
                    }

                    $posicion     = (int) $corredor->puesto;
                    $tiempo       = $this->tiempoEnSegundos($corredor->tiempo);
                    $bonificacion = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalizacion = $this->tiempoEnSegundos($corredor->penalizacion);

                    $sentencia->bind_param("iiiiii", $numEtapa, $dorsal, $posicion, $tiempo, $bonificacion, $penalizacion);
                    $sentencia->execute();
                    $insertados++;
                }
            }

            return "Clasificaciones cargadas desde la etapa 1 hasta la etapa $etapa ($insertados registros).";
        } catch (Exception $e) {
            return "Error al obtener las clasificaciones de las etapas: " . $e->getMessage();
        } finally {
            if ($sentencia !== null && $sentencia !== false) {
                $sentencia->close();
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* TODO: Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
    {
        $datos = [
            'etapaActual' => 0,
            'infoEtapa'   => '',
            'etapa'       => [],
            'general'     => [],
            'equipos'     => []
        ];

        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();

            $resultado = $conexion->query($this->leerScriptSQL("consultarUltimaEtapa.sql"));
            $fila = $resultado->fetch_assoc();
            $resultado->free();

            if ($fila === null || $fila["ultima"] === null) {
                return $datos; 
            }

            $etapa = (int) $fila["ultima"];

            $datos['etapaActual'] = $etapa;
            $datos['infoEtapa']   = $this->obtenerInfoEtapa($conexion, $etapa);
            $datos['etapa']       = $this->obtenerClasificacionEtapaIndividual($conexion, $etapa);
            $datos['general']     = $this->obtenerClasificacionGeneral($conexion, $etapa);
            $datos['equipos']     = $this->obtenerClasificacionEquipos($conexion, $etapa);

            return $datos;
        } catch (Exception $e) {
            
            throw new Exception("Error al obtener las clasificaciones: " . $e->getMessage());
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* TODO: Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $sentencia = $conexion->prepare($this->leerScriptSQL("consultarInfoEtapa.sql"));
        $sentencia->bind_param("i", $etapa);
        $sentencia->execute();
        $fila = $sentencia->get_result()->fetch_assoc();
        $sentencia->close();

        if ($fila === null) {
            return "";
        }

        $fecha = DateTime::createFromFormat("Y-m-d", $fila["fecha"])->format("d/m/Y");

        return $fila["salida"] . " > " . $fila["llegada"] . " - " . $fecha;
    }

    /* TODO: Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
          $sentencia = $conexion->prepare($this->leerScriptSQL("consultarClasificacionEtapa.sql"));
        $sentencia->bind_param("i", $etapa);
        $sentencia->execute();
        $resultado = $sentencia->get_result();

        $clasificacion = [];
        while ($fila = $resultado->fetch_assoc()) {
            $clasificacion[] = [
                'posicion'     => $fila['posicion'],
                'dorsal'       => $fila['dorsal'],
                'ciclista'     => $fila['ciclista'],
                'nacionalidad' => $fila['nacionalidad'],
                'equipo'       => $fila['equipo'],
                'tiempo'       => $fila['tiempo']
            ];
        }
        $sentencia->close();

        return $clasificacion;
    }

    /* TODO: Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $sentencia = $conexion->prepare($this->leerScriptSQL("consultarClasificacionGeneral.sql"));
        $sentencia->bind_param("ii", $hastaEtapa, $hastaEtapa);
        $sentencia->execute();
        $resultado = $sentencia->get_result();

        $clasificacion = [];
        $posicion = 1;
       
        while ($fila = $resultado->fetch_assoc()) {
            $clasificacion[] = [
                'posicion'     => $posicion++,
                'dorsal'       => $fila['dorsal'],
                'ciclista'     => $fila['ciclista'],
                'nacionalidad' => $fila['nacionalidad'],
                'equipo'       => $fila['equipo'],
                'tiempo'       => $fila['tiempo_total']
            ];
        }
        $sentencia->close();

        return $clasificacion;
    }

    /* TODO: Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $sentencia = $conexion->prepare($this->leerScriptSQL("consultarClasificacionEquipos.sql"));
        $sentencia->bind_param("i", $hastaEtapa);
        $sentencia->execute();
        $resultado = $sentencia->get_result();

       
        $tiemposPorEtapa = [];   
        $infoEquipos = [];     
        while ($fila = $resultado->fetch_assoc()) {
            $idEquipo = $fila['id_equipo'];
            $tiemposPorEtapa[$fila['etapa']][$idEquipo][] = (int) $fila['tiempo_segundos'];
            $infoEquipos[$idEquipo] = [
                'codigo_uci' => $fila['codigo_uci'],
                'equipo'     => $fila['equipo']
            ];
        }
        $sentencia->close();

       
        $totales = [];          
        foreach ($tiemposPorEtapa as $equiposEtapa) {
            foreach ($equiposEtapa as $idEquipo => $tiempos) {
                sort($tiempos);  
                $totales[$idEquipo] = ($totales[$idEquipo] ?? 0) + array_sum(array_slice($tiempos, 0, 3));
            }
        }

        
        asort($totales);

        $clasificacion = [];
        $posicion = 1;
        foreach ($totales as $idEquipo => $segundos) {
            $clasificacion[] = [
                'posicion'   => $posicion++,
                'codigo_uci' => $infoEquipos[$idEquipo]['codigo_uci'],
                'equipo'     => $infoEquipos[$idEquipo]['equipo'],
                'tiempo'     => sprintf("%02d:%02d:%02d", intdiv($segundos, 3600), intdiv($segundos % 3600, 60), $segundos % 60)
            ];
        }

        return $clasificacion;
    }


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
