# mentis · inteligencia del conocimiento

App personal de escritorio para organizar lo que estás aprendiendo. Es un solo archivo: descarga `index.html` y ábrelo con doble clic.

## Qué tiene

- **Inicio:** «Ahora aprendiendo», con indicadores de lo que está en proceso y las novedades de documentación.
- **Biblioteca:** Libros, Cursos, Certificaciones, Investigaciones, Casos de estudio, Enseñanzas y Documentación.
- **Plan:** Horario semanal, Calendario, Objetivos y Competencias.
- **Ajustes:** activar Investigaciones y Enseñanzas, clasificaciones, red de conexiones y respaldo.
- Búsqueda con ⌘K o Ctrl+K, y tema oscuro o claro.

## Tus datos

- Se guardan solo en el navegador donde abres la app. No hay cuenta, servidor ni sincronización entre equipos.
- Si borras los datos del navegador, se pierden. Descarga un respaldo desde **Ajustes**.
- Los archivos adjuntos admiten hasta 1 MB cada uno, y el navegador limita el espacio total.
- Los datos iniciales son de ejemplo e inventados.
- No subas tus respaldos a este repositorio: es público.

## Pruebas

```
npm install --no-save playwright
node tests/app.test.js
```
