# Avance del Sprint 2 (Fase 1: escena, cámara, picking, interior, buscador y panel)

**Estado: A MEDIAS.** La lógica pura y sus pruebas están terminadas; el render 3D y la interfaz están a medio escribir y
**todavía no se ven en pantalla** (la página `/` sigue siendo el tablero de estado del Sprint 1).

Verificado en esta entrega: `npm run lint` (0 avisos), `npm run typecheck`, `npm test` (**95 pruebas**, 13 archivos) y `npm run build`.
No se re-ejecutaron las pruebas de base de datos ni e2e (Sprint 1, sin cambios). Lo escrito en `escena/componentes/` y `texturas.ts`
**compila pero nunca se ejecutó en un navegador**.

## Hecho y probado (lógica pura, sin React)
| Módulo | Qué contiene |
|---|---|
| `datos/indices.ts` | `construirIndices()`: relaciones resueltas (espacio→edificio, personal→espacio, carrera→lugares…), geometría derivada (`orient`, `esRect`, `tieneInterior`), rectángulos BSP, entrada. |
| `camara/orbital.ts` | Cámara orbital del original: suavizado `1−e^(−6.5·dt)`, giro/pan/zoom/pellizco, teclado WASD/QE/±, límites 9°–88° y 90–5200, vistas general/aérea/perfil, `volarPanel`/`enfocarCaja` (panel lateral o inferior en celular). |
| `escena/paredes.ts` | Muros, tapas y parapetos extruidos con **sentido de giro verificado** (cara frontal = normal exterior) para los 20 edificios reales; `anguloAristaCercana` para orientar puertas. |
| `escena/interior.ts` | Alturas de muros/techo, opacidad del techo y `zPlanta` (plantas separadas 30 u). |
| `escena/seleccion.ts` | Selección de edificio/espacio/persona/carrera/extraescolar, abrir/cerrar interior, clic/doble clic/vacío, selector de planta (puro: devuelve estado + comando de cámara). |
| `escena/tour.ts` | Recorrido del Escaparate tecnológico (4.6 s por parada). |
| `escena/{arboles,cajas,estacionamiento,prng}.ts` | 178 árboles → 178 troncos + 534 lóbulos instanciables; autos, arco, canastas y porterías como cajas; cajones y autos de los estacionamientos; PRNG reproducible. |
| `escena/picking.ts` | Doble clic/toque (340 ms, 7 px), umbral de arrastre, escala de arrastre. |
| `panel/vista.ts` | `construirPanel()`: modelo de vista por tipo (edificio, espacio, persona, carrera con escaparate, extraescolar) con filas navegables y botones. |
| `escena/store.ts`, `ui/store.ts` | Stores de Zustand (selección, hover, recorrido; búsqueda, filtros, ayuda) y `camara/api.ts` (puente con el controlador). |

## Escrito, compila, SIN ejecutar en navegador
`escena/texturas.ts` (suelo procedural a 2×, fachada, placa, sombra), `escena/componentes/`: `Maqueta`, `Arboles`, `CajasInstanciadas`,
`Marcadores`, `Luces`, `entrada` (manejadores de puntero), `geometrias`. Activos: `public/texturas/caminos.webp` (70 KB, antes 4 MB) y 7 sprites de Poncho en `public/poncho/`.

## Falta (en este orden)
1. `escena/componentes/Edificios.tsx`: `EdificioMesh` (muros con fachada, techo translúcido, parapeto, contorno dorado, puerta, hover/selección/apertura con `amortiguar`), `ZonaMesh` (zonas planas), `InteriorEdificio` (losas, muros de planta, espacios por tipo y color, tabiques sin raycast).
2. `camara/componentes/ControlCamara.tsx`: punteros (1 dedo gira, 2 mueven y hacen zoom; botón derecho/Shift/central = pan), rueda (`deltaY/100`), teclado (ignorar campos de texto), `useFrame` → `camera.position.set(ojo.x, ojo.z, ojo.y)`, `lookAt(objX, objZ, objY)`, near/far; registrar `camaraApi.actual`.
3. `EscenaCanvas.tsx` (`<Canvas flat dpr={[1,2]} camera={{fov: 42}} style={{touchAction:'none'}}>`, cargado con `dynamic(..., {ssr:false})`) + `TickRecorrido`.
4. `GET /api/mapa` → `{ fuente: 'supabase'|'demo', mapa, ajustes }` (con `MapaPublicadoSchema.parse`) y `npm run datos:snapshot` que genera `public/mapa-demo.json` desde los CSV (la ruta importa ese JSON para el modo demostración).
5. Interfaz (`ui/componentes/`): `GuiaApp` (TanStack Query + `construirIndices` + `useEscena.cargar`), `BarraBusqueda` (atajo `/`, combobox ARIA, flechas/Enter/Esc, filtros; «Profesores» solo si el ajuste `busqueda.incluir_profesores` es true), `PanelInfo` (lateral 380 px / hoja inferior en celular, desde `construirPanel`; «Cómo llegar» deshabilitado hasta el Sprint 3), `BotonesVista` (3D/aérea/perfil/zoom), `Tooltip`, `Cargando`, `Ayuda`.
6. i18n: espacio `Guia` y `Panel` en `messages/{es,en}.json`. Claves que ya espera `construirPanel`: tags `edificio|espacio|administrativo|profesor|carrera|extraescolar`; etiquetas `plantas|horario|tipo|clave|personas|ubicacion|puesto|titular|area|carrera|perfil|datos|logros|lugares|instructor|lugar|plantaBaja|plantaAlta|espacios`; botones `llegar|interior|cerrarInterior|recorrido|detenerRecorrido`.
7. Páginas: `/` = guía; el tablero actual pasa a `/estado` (actualizar `tests/e2e/humo.spec.ts`).
8. API de pruebas `window.__guia3d` (solo con `NEXT_PUBLIC_EXPOSE_TEST_API=1`): `listo`, `estado()`, `proyectarEdificio(codigo)` para hacer clic real en el canvas desde Playwright. WebGL en Chromium sin GPU: probar `--use-angle=swiftshader --enable-unsafe-swiftshader` (sin verificar).
9. Pruebas e2e 3D (clic en edificio → panel; doble clic → interior; `/` + «director» → Dirección General con su planta; filtros; perfil táctil), medición de FPS, captura de pantalla de revisión, docs y zip.

## Decisiones técnicas ya tomadas (no repensar)
* **Luces**: ambiente `#6A6C78`, sol `#E4D8C4` en (−450, 800, 350), relleno `#4A5875` en (500, 250, −600); todas con factor π; `Canvas flat` (sin tone mapping). Ajustar a ojo contra el original.
* **Coordenadas**: (x, y, z) del mapa → Three (x, z, y); ángulos del mapa → `rotation.y = −ang`; el suelo es un plano `rotation.x = −π/2` en (W/2, 0.05, H/2) con textura a 2× (3200×1676, `flipY` por defecto).
* **Fachada**: una repetición cada 32 u en horizontal y cada `PISO_ALTO` en vertical; las UV de abajo valen `1 − alto/PISO_ALTO` (la textura se repite).
* **Clic vs arrastre**: en R3F `e.delta <= 4` px; un solo `DetectorDobleToque` global; los edificios hacen `stopPropagation`, el suelo limpia la selección.
* **Panel y cámara**: panel lateral → `volarPanel` desplaza 0.17·dist; hoja inferior (ancho < 768 px) → `vertical = true` desplaza 0.14·dist hacia la cámara.
* **Interior**: los muros se ocultan con apertura ≥ 0.6, el techo se desvanece en la primera mitad, solo un edificio abierto a la vez; los tabiques usan `raycast={() => null}`.
* **Instancing**: árboles = 2 mallas instanciadas, autos + decorado = 1; solo los objetos con manejadores entran al raycast de R3F.
* El comportamiento exacto de teclas del original (`/`, Tab, H, I, F, espacio, R, 1/2/3, L, C, G, M, [ ]) está en `ITSM_Guia3D.pde` (`keyPressed`); el HUD completo es del Sprint 3.
