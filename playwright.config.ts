import { defineConfig } from '@playwright/test';

// Las pruebas corren contra el build de producción (npm run build) servido con vite preview,
// en un teléfono simulado (390 x 844, táctil).
export default defineConfig({
  testDir: 'tests',
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173/',
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: true,
    locale: 'es-US',
    timezoneId: 'America/New_York',
    serviceWorkers: 'allow',
  },
  webServer: {
    command: 'npm run preview -- --strictPort',
    url: 'http://localhost:4173/',
    reuseExistingServer: true,
  },
});
