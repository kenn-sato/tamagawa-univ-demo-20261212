import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { setMapLibreWorkerUrl } from '@mapconductor/react-for-maplibre';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import '@mapconductor/react-for-maplibre/style.css';
import './index.css';
import App from './App';

// MapLibre GL JS v6 is ESM-only and loads its worker from a URL, which the
// bundler has to hand it once, before the first map is created.
setMapLibreWorkerUrl(maplibreWorkerUrl);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
