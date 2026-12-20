# Rodilla fuerte

App web instalable (PWA) que guía una rutina de fuerza para la rodilla, 3 días por semana, sesiones A y B alternas. Funciona sin internet.

- Cada ejercicio tiene una animación hecha en código (SVG + JavaScript) con el músculo que trabaja, el ritmo y el error común.
- Registro de series (peso y repeticiones), temporizador de descanso, calendario con racha e historial con gráfica.
- **Los datos se guardan solo en el teléfono** (localStorage). No hay servidor ni cuentas. Se puede exportar e importar una copia en JSON.

> Esta app no sustituye una evaluación presencial de un ortopedista o fisioterapeuta.

## Comandos

```
npm install
npm run dev        # desarrollo
npm test           # medidas de las animaciones, lógica, compilación y pruebas en celular simulado
npm run build      # versión final en dist/
```

Se publica sola en GitHub Pages con cada cambio en `main` (`.github/workflows/deploy.yml`).
