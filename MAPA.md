# MAPA de Bahía Mar (bahiamarterrenas.com)

- Local: http://localhost:3000  ·  Vista previa: GHL Vibe (proyecto 1786543022118088456)  ·  Producción: https://bahiamarterrenas.com
- Cómo arrancarla: `npm run dev` (Next 16). Para probar el paquete de Vibe: `npm run vibe:local` y `cd vibe && npm run dev`.
- Última puesta al día: 2026-11-19 (sección «Master plan» en la home, con pestañas Conjunto / Etapa II / Etapa IV)

## Rutas

| Ruta | Qué es | Debe verse |
|---|---|---|
| / | Home (inglés) | Las Terrenas |
| /villas | Listado de las 5 villas | Villa Horizonte |
| /villas/horizonte | Ficha de una villa | Two levels |
| /contact | Contacto y «Book a call» | Get in touch |
| /legal | Textos legales | Legal notice |
| /es | Home (español) | Las Terrenas |
| /es/villas | Listado de villas (español) | Villa Horizonte |

## Interacciones

### Menú
- ruta: /
- pasos:
  - clic: .btn-menu
  - espera: Select a Villa
- cómo probar a mano: abrir el menú arriba a la derecha, ir a cada enlace y volver; se cierra al elegir.

### Master plan: pestañas
- ruta: /
- pasos:
  - clic: .mp_tab:has-text("Phase II")
  - espera: Phase IV
  - clic: .mp_tab:has-text("Phase IV")
  - clic: .mp_tab:has-text("Whole site")
- cómo probar a mano: en la sección «Master plan» de la home, pulsar cada pestaña; cambia el plano y la pestaña activa queda subrayada. «View full size» abre el plano de 2400 px en otra pestaña (para ampliar con los dedos en iPad/iPhone).

### Cambio de idioma
- ruta: /
- pasos:
  - clic: text=ES
  - url: /es
- cómo probar a mano: el selector EN/ES de abajo a la derecha lleva a la misma página en el otro idioma.

### Formulario «Book a call» (envío real)
- ruta: /contact
- automatica: no
- datos de prueba: Prueba QA · correo de pruebas · «Mensaje de prueba, ignorar»
- cómo probar a mano: solo con el OK de Samuel; el envío crea un contacto en el CRM de GHL.
