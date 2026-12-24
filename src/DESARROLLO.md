# Cómo se desarrolla xekuoia

La app publicada en `app/index.html` es un solo archivo HTML. No se edita a mano: se arma a partir de las piezas de esta carpeta.

## Piezas

| Archivo | Qué tiene |
|---|---|
| `v3.html` | Cabecera y CSS base (solo se usa hasta `</style>`) |
| `extra.css`, `extra2.css` | CSS agregado después (paneles, escenas, MIDI, grabación, marca) |
| `body.html` | Marcado de la interfaz |
| `app.js` | Toda la lógica: render WebGL2, capas, efectos, 3D, dibujo, sonido, MIDI, escenas, proyectos, exportar, grabar video, ayuda, traducciones |
| `fonts/` | Fuentes de Google Fonts (OFL, subconjuntos latin y latin-ext) y su `fonts.css`; `assemble.py` las mete en base64 |
| `vendor/mediabunny.min.mjs` | Exportador MP4 (Mediabunny 1.65.2, MPL-2.0), mismo archivo que el del CDN |
| `img/bienvenida.jpg` | Imagen de la bienvenida, que se ve solo la primera vez que se abre la app (clave `xekuoia-bienvenida`) |
| `assemble.py` | Une todo y escribe `app/index.html` |

## Armar la app

Desde la raíz del repo:

```
python3 src/assemble.py
```

Después de armarla, abrí `app/index.html` en Chrome o Edge (por ejemplo con `python3 -m http.server` desde la raíz y entrando a `http://localhost:8000/app/`).

## Publicar

- **xekuoia.com/app**: se publica sola con GitHub Pages al hacer push a `main`.
- **Versión en Claude** (artefacto "xekuoia"): republicar `app/index.html`.

## Reglas que conviene respetar

- Todo pasa en el navegador de quien la usa. No hay servidor ni cuentas. Entre sesiones se guardan las preferencias en `localStorage` (claves `xekuoia-*` y `bastidor-*`) y una copia de rescate de la sesión sin guardar en IndexedDB (base `xekuoia`: clave `~rescate` y los archivos por hash; los de más de 300 MB no se copian: se guarda solo el acceso al archivo original y se reabre desde ahí). Al abrir, si hay rescate, la app ofrece recuperarlo; lo que no se usa se borra. Si se reinicia la placa de video, guarda el rescate y recarga sola.
- Los archivos de proyecto que abre la app son datos no confiables: todo valor se valida antes de usarse (ver `cleanVal`, `cleanAuto`, `loadScenes`).
- La app tiene que andar sin internet: nada se carga de afuera al abrirla. La única librería es Mediabunny (exportar MP4); viaja dentro de `app/index.html` y antes de usarla se compara su huella con `MB_SRI` (al armar y al ejecutar). Si una vista no deja ejecutarla desde adentro, se baja del CDN con SRI. Para actualizarla: reemplazar `vendor/mediabunny.min.mjs`, y cambiar `MB_URL` y `MB_SRI` en `app.js`.
- Para sumar una fuente fija, agregar sus `.woff2` y su `@font-face` en `fonts/fonts.css`.
- Textos de la interfaz en español; el inglés sale del diccionario `DICT` y los patrones `PATS` de `app.js`.
- Colores y tipografías según el brand kit (ver `../brand/` y el contexto del proyecto).

## Modelos GLB con partes móviles

Un GLB puede traer sus propios controles (hasta 8). La app los muestra primero en la capa Objeto 3D, así caen en las 8 perillas del controlador MIDI. El archivo sigue siendo un GLB común: en otros programas se abre quieto. Un ejemplo es la nave Cóndor XK-01.

- `asset.extras.xekuoia`: `{v:1, nombre, canales:[{id, n, d}], luces:'#rrggbb', motores:'#rrggbb', giro:[x,y,z], escala}`. `n` es el nombre que se ve y `d` (0 a 1) el valor con el que el modelo está posado en el archivo.
- `extras.xekuoia` de cada nodo: lista de `{c, t, v, a}`. `c` es el id del canal y `v` un vector en los ejes del modelo. `t` puede ser `gira` (hasta `a` radianes alrededor de `v`), `rueda` (gira sin parar, `a` vueltas por segundo), `mueve` (se corre `v`) o `escala` (se estira a lo largo de `v`). El punto de giro es el origen del nodo. Los nodos no deben traer rotación propia.
- `extras.xekuoia` de cada material: `{c, tinte, sube, tipo}`. `c` es el canal que le da brillo, `tinte` usa el color de luces (1) o el de motores (2), `sube` es una lista de canales que le suman brillo y `tipo:'llama'` lo dibuja como fuego.
- Partes vivas (plantas que crecen de verdad): `asset.extras.xekuoia.vida` = `{tabla, viento}`. `tabla` es el número de un accessor VEC4 float con 5 filas por órgano (un anillo de un tallo, una hoja, un pétalo, un cristal) y `viento` el canal que lo mece. Cada vértice dice a qué órgano pertenece con el atributo `_ORGANO` (desde 1; 0 es quieto). Las filas son: raíz y canal; base de la planta y canal de la planta; eje con el que se cierra (radianes) y fase; `[nace, dura, nace la planta, dura la planta]`; `[tamaño mínimo, umbral, flexión, banda + sonido]` (banda 0 graves, 1 medios, 2 agudos). El modelo se guarda todo crecido, y `d` es el valor con el que arranca cada perilla.
- Con partes vivas, el material puede llevar `tipo:'hoja'` (deja pasar la luz) o `tipo:'cristal'` (transparente, dobla lo que tiene atrás), se usa el color por vértice (el alfa es la sombra propia) y el objeto tira sombra sobre sí mismo. Un ejemplo es el Terrario Vivo.
- Todo se valida al leer (`rigRead`, `rigMoves`, `vidaRead`, `pbrOf` en `app.js`). El material **Realista** usa metal, rugosidad, relieve y emisión del GLB, y sirve para cualquier modelo.

## Licencia

GPL-3.0. Copyright © 2026 Sergio "Gio" Casabona.
