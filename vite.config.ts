import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Studio's secrets (see .env.example) are MC_ names; VITE_ stays Vite's own.
  envPrefix: ['VITE_', 'MC_'],
  plugins: [react()],
  worker: { format: 'es' },
});
