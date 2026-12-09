# Seismic - Visor de sismos

Aplicacion web interactiva para visualizar actividad sismica reciente en un mapa mundial. Los datos se obtienen del servicio publico de USGS y se pueden filtrar por rango de tiempo, magnitud y criterio de ordenamiento.

## Contenido

- [Descripcion](#descripcion)
- [Requisitos](#requisitos)
- [Instalacion](#instalacion)
- [Ejecucion](#ejecucion)
- [Como usar la aplicacion](#como-usar-la-aplicacion)
- [Funcionalidades](#funcionalidades)
- [Alcance](#alcance)
- [Tecnologias y librerias](#tecnologias-y-librerias)
- [Ordenamiento](#ordenamiento)
- [Definicion de clases](#definicion-de-clases)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Fuentes de datos](#fuentes-de-datos)
- [Limitaciones](#limitaciones)

## Descripcion

Seismic es una interfaz responsiva formada por un panel lateral y un mapa interactivo. El panel muestra el numero de sismos visibles, filtros, estado de carga, errores y una lista seleccionable. El mapa representa cada sismo con un marcador circular cuyo radio depende de su magnitud y cuyo color indica su antiguedad.

El proyecto fue desarrollado con tecnologias web sin compilacion ni instalacion de paquetes. Se ejecuta directamente en el navegador y consume informacion GeoJSON mediante solicitudes HTTP.

## Requisitos

- Navegador moderno con JavaScript habilitado (Chrome, Firefox, Edge o Safari).
- Conexion a Internet para cargar los datos sismicos, las teselas del mapa y Leaflet desde CDN.
- Python 3 para iniciar el servidor local recomendado. Alternativamente, puede utilizarse cualquier servidor web estatico.

No se requiere Node.js, npm ni instalar dependencias del proyecto.

## Instalacion

1. Descarga el proyecto como ZIP y extrae su contenido, o clona el repositorio si tienes su URL:

   ```bash
   git clone <URL-del-repositorio>
   ```

2. Asegurate de que `index.html`, `app.js` y `styles.css` esten juntos en la misma carpeta.

3. No hace falta ejecutar un comando de instalacion de paquetes. Leaflet se carga desde un CDN al abrir la aplicacion.

## Ejecucion

Como `app.js` se carga como modulo de JavaScript, ejecuta el proyecto desde un servidor local en lugar de abrir `index.html` con doble clic.

Abre PowerShell o una terminal en la carpeta del proyecto y ejecuta:

```powershell
python -m http.server 8000
```

Si aun no estas en la carpeta del proyecto, primero cambia a ella:

```powershell
cd "C:\ruta\al\Proyecto"
python -m http.server 8000
```

Tambien puedes usar `py -3 -m http.server 8000` en Windows si el comando `python` no esta disponible.

Abre `http://localhost:8000` en el navegador. Para detener el servidor, vuelve a la terminal y presiona `Ctrl+C`.

## Como usar la aplicacion

1. Espera a que se carguen los eventos; el panel muestra el numero de sismos y la hora de la ultima actualizacion.
2. En **Rango de tiempo**, selecciona el periodo y umbral del feed que quieres consultar.
3. Ajusta **Magnitud minima** con el control deslizante. Este filtro se aplica a los eventos cargados.
4. En **Ordenar por**, elige los mas recientes o los de mayor magnitud.
5. Pulsa **Actualizar ahora** para solicitar datos de nuevo. La aplicacion tambien intenta actualizarse automaticamente cada 60 segundos.
6. Selecciona una tarjeta o un marcador para centrar el mapa y consultar los detalles del sismo. En el popup, el enlace lleva a la ficha del evento en USGS cuando esta disponible.
7. Usa el control de capas del mapa (arriba a la derecha) para cambiar entre mapas base o mostrar los limites de placas tectonicas.
8. Consulta la leyenda: el color indica la antiguedad del sismo y el tamano del marcador representa su magnitud.

Si aparece un error de carga, comprueba la conexion a Internet y vuelve a intentar con el boton de actualizacion.

## Funcionalidades

- Consulta de feeds de sismos del USGS.
- Seleccion de rangos temporales desde la ultima hora hasta los ultimos 30 dias.
- Filtro de magnitud minima entre 0.0 y 8.0.
- Ordenamiento por fecha o magnitud.
- Actualizacion manual y actualizacion silenciosa cada 60 segundos.
- Marcadores circulares con color segun antiguedad.
- Popups con ubicacion, magnitud, profundidad, fecha y coordenadas.
- Sincronizacion entre la tarjeta seleccionada y el marcador del mapa.
- Control de mapas base ESRI y CartoDB.
- Capa opcional con limites de placas tectonicas.
- Indicadores de carga, errores y ausencia de resultados.
- Diseno adaptable para escritorio y dispositivos moviles.
- Accesibilidad basica mediante etiquetas, estados ARIA y elementos semanticos.

## Alcance

### Incluye

- Visualizacion de sismos globales publicados por USGS.
- Filtrado local sobre los datos recibidos.
- Representacion geografica mediante Leaflet.
- Alternancia entre mapas base y limite de placas tectonicas.
- Navegacion interactiva de marcadores y tarjetas.
- Presentacion de datos historicos segun el feed seleccionado.

### No incluye

- Prediccion de terremotos.
- Emision de alertas o notificaciones al usuario.
- Procesamiento de datos originales fuera del navegador.
- Almacenamiento local permanente de los sismos.
- Analisis de riesgos estructurales o geologicos.
- Backend propio, autenticacion o base de datos.

## Tecnologias y librerias

| Tecnologia o libreria | Uso | Motivo |
|---|---|---|
| HTML5 | Estructura y elementos interactivos | Permite definir el panel, filtros, lista y contenedor del mapa sin frameworks adicionales. |
| CSS3 | Presentacion responsiva y tema oscuro | Controla la distribucion, estados visuales, responsive design y animaciones. |
| JavaScript moderno | Logica de consulta, filtrado, ordenamiento y renderizado | Es compatible con navegadores actuales y permite trabajar sin un proceso de compilacion. |
| Leaflet 1.9.4 | Mapa, marcadores, popups y capas GeoJSON | Simplifica la integracion de mapas interactivos y es liviana. |
| Fetch API | Solicitudes a las APIs y archivos GeoJSON | API nativa del navegador para consumir datos sin dependencias. |
| Intl API | Formato de fechas y horas | Permite presentar fechas en formato localizado para espanol. |
| USGS Earthquake API | Datos oficiales de sismos | Proporciona feeds actualizados y abiertos en formato GeoJSON. |
| CARTO Dark Matter | Mapa base alternativo | Ofrece un estilo oscuro adecuado para resaltar los epicentros. |
| ESRI World Dark Gray | Mapa base principal | Ofrece una base cartografica global con contraste bajo. |

No se utiliza un gestor de paquetes ni librerias como React, Angular, Vue, jQuery o Bootstrap. Leaflet se carga desde CDN junto con su hoja de estilos.

## Ordenamiento

La funcion `getVisibleEvents()` aplica primero el filtro de magnitud y despues usa `Array.sort()` con comparadores segun la opcion seleccionada.

### Mas recientes primero

Los sismos se ordenan por su propiedad `time` de forma descendente:

- `m` es mas reciente que `n` si `m.properties.time > n.properties.time`.
- Los timestamps mas grandes aparecen primero.

### Mayor magnitud primero

Los sismos se ordenan por magnitud de forma descendente. Si dos sismos tienen la misma magnitud, se comparan por fecha para mantener los mas recientes al principio:

1. Magnitud mayor.
2. En caso de empate, timestamp mayor.

Este es un ordenamiento interno realizado sobre una copia de datos filtrados en `getVisibleEvents()`. JavaScript selecciona internamente la implementacion de `Array.sort()` del motor del navegador; no se implementa manualmente un algoritmo como QuickSort, MergeSort o BubbleSort.

## Definicion de clases

El proyecto no declara clases JavaScript con `class NombreClase {}`. Su organizacion utiliza constantes, funciones y objetos para representar el estado y las entidades de datos. Los archivos GeoJSON de USGS proporcionan objetos de eventos, mientras que Leaflet administra sus propias clases internas para el mapa y las capas.

Las principales estructuras JavaScript son:

| Elemento | Tipo | Responsable |
|---|---|---|
| `FEEDS` | Objeto | Relaciona los identificadores de feed con URL, etiqueta y pie del mapa. |
| `COLORS` | Objeto | Define el color segun antiguedad del sismo. |
| `elements` | Objeto | Guarda las referencias a los controles y contenedores del HTML. |
| `earthquakeLayer` | Grupo Leaflet | Contiene los marcadores circulares de los sismos. |
| `tectonicLayer` | Capa GeoJSON Leaflet | Contiene los limites de placas tectonicas. |
| `allEvents` | Arreglo | Almacena los eventos validos cargados del feed. |
| `activeEventId` | Variable | Identifica el sismo actualmente seleccionado. |

### Clases CSS principales

| Clase | Funcion |
|---|---|
| `.app-shell` | Contenedor principal con panel lateral y mapa. |
| `.sidebar` | Panel lateral con filtros, resumen y lista. |
| `.filters` | Contenedor de rango temporal, magnitud y ordenamiento. |
| `.event-list` | Lista desplazable de sismos recientes. |
| `.event-card` | Tarjeta seleccionable de un sismo. |
| `.magnitude-badge` | Indicador circular con la magnitud. |
| `.map-panel` | Contenedor del mapa. |
| `.map-legend` | Leyenda de antiguedad y magnitud. |
| `.quake-popup` | Contenido visual de los popups de Leaflet. |
| `.error-message` | Mensaje visible cuando falla una consulta. |

La regla `[hidden]` garantiza que los elementos ocultos no se muestren aunque tengan estilos de visualizacion posteriores.

## Estructura del proyecto

```text
Proyecto/
|- index.html  # Estructura, controles y carga de librerias
|- app.js      # Datos, filtros, ordenamiento, mapa y eventos
|- styles.css  # Tema, layout responsivo y estilos de Leaflet
|- README.md   # Documentacion del proyecto
```

## Fuentes de datos

- USGS: feeds GeoJSON de actividad sismica.
- CARTO: teselas de mapa Dark Matter.
- Esri: teselas de mapa World Dark Gray.
- `fraxen/tectonicplates`: limites de placas tectonicas en formato GeoJSON.

Leaflet requiere una conexion a Internet para descargar sus recursos desde CDN y las teselas correspondientes.

## Limitaciones

- Depende de la disponibilidad de APIs y servicios externos.
- El numero de eventos mostrado depende del feed seleccionado por USGS.
- La magnitud representada usa la magnitud publicada por el feed; si no existe, se interpreta como 0.
- Los datos solo se conservan en memoria mientras la pagina permanece abierta.
- En dispositivos pequenos el panel lateral ocupa el primer plano sobre el mapa.
