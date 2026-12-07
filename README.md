# Seismic — Visor de sismos

Aplicación web interactiva para consultar actividad sísmica reciente utilizando los datos públicos del [USGS](https://earthquake.usgs.gov/).

## Características

- Mapa mundial interactivo con Leaflet
- Marcadores con tamaño basado en la magnitud
- Colores según la antigüedad del evento
- Filtros por período y magnitud mínima
- Ordenamiento por fecha o magnitud
- Actualización automática cada 60 segundos
- Capa opcional con los límites de las placas tectónicas
- Diseño adaptable para escritorio y dispositivos móviles

## Tecnologías

- HTML5
- CSS3
- JavaScript
- [Leaflet](https://leafletjs.com/)
- API GeoJSON de [USGS Earthquake Hazards](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php)
- Mapas de ESRI y CARTO

## Uso

Abre `index.html` directamente en un navegador o ejecútalo desde un servidor local:

```bash
python3 -m http.server 8000
```

Después visita:

```text
http://localhost:8000
```

## Datos

La aplicación obtiene información desde los feeds públicos de terremotos del USGS y permite seleccionar:

- Última hora
- Último día
- Último día con magnitud 2.5 o superior
- Últimos 7 días con magnitud 4.5 o superior
- Últimos 30 días con magnitud 4.5 o superior

## Licencia

Este proyecto no incluye actualmente una licencia. Los datos sísmicos proceden del USGS y están sujetos a los términos de esa fuente.
