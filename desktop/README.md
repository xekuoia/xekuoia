# xekuoia para la compu (prueba)

La misma `app/index.html` en una ventana propia, con [Electron](https://www.electronjs.org). Sin servidores ni cuentas.

- La salida se abre sola a pantalla completa en el proyector (segunda pantalla).
- Sigue andando con la ventana principal minimizada o tapada.
- Si la página se cae, vuelve sola con la última sesión guardada y la salida.

```
cd desktop
npm ci
npm start        # abrirla
npm test         # probarla
npm run win      # instalador para Windows, en desktop/dist
```

El instalador también lo arma y lo prueba GitHub (`.github/workflows/desktop.yml`) en una máquina con Windows. Todavía no está firmado, así que Windows avisa al abrirlo.

## Proyectos

Guardar deja una carpeta con `project.json` y `media/`, donde va una copia de cada archivo que usa el proyecto. La primera vez pregunta dónde; después usa siempre ese lugar.
