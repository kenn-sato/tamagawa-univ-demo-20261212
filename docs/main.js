// Starts the map. kit/ is React, MapConductor and MapLibre, prebuilt by
// MapConductor Studio; app/ is the code in src/, compiled. Exported once:
// changes to src/ show here after exporting again.
import { boot } from './kit/kit.js';

boot({
  "entry": "./App",
  "modules": {
    "./App": "./app/App.js"
  },
  "packages": [
    "@mapconductor/js-sdk-core",
    "@mapconductor/js-sdk-react",
    "@mapconductor/react-for-maplibre",
    "maplibre-gl",
    "react"
  ],
  "cesiumBaseUrl": "https://cdn.jsdelivr.net/npm/cesium@1.146.0/Build/Cesium/"
});
