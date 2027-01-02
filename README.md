# mentis

Tu biblioteca de aprendizaje: libros, cursos, certificados y el plan para estudiarlos. En computadora y teléfono.

**Abrir:** https://virgiliosmith.github.io/mentis/

## Qué hay aquí

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Toda la aplicación: diseño y funciones |
| `pdf/` | Lector de PDF (pdf.js, de Mozilla) que lee la fecha de los certificados |
| `app.webmanifest`, `icono-180.png`, `icono-512.png` | Nombre e icono al añadir mentis al teléfono |
| `sw.js` | Limpia lo que guardaban en el navegador las versiones anteriores |

## Cómo se publica

Lo que llega a la rama `main` sale solo en la web en un minuto o dos. Los cambios se preparan y se prueban antes en otra rama.

La rama `claude/historial-antes-1.1` guarda todo lo anterior a la versión 1.1: no hay que borrarla.

## Tus datos

- Hace falta una cuenta e internet. Los datos se guardan en tu cuenta (Supabase, la misma de Vive y soma) y cada persona ve solo lo suyo.
- La primera vez que entras, se copian tus datos desde donde estaban antes. Allí no se borra nada.
- En el navegador solo queda la sesión, abierta hasta que se cierre en Ajustes. En un equipo prestado, ciérrala al terminar.
- La URL para TickTick es opcional: quien la tenga puede ver los títulos y fechas.
- Este repositorio es público: no subas aquí datos personales.

En Ajustes hay un tutorial con ejemplos.
