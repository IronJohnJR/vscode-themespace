# ThemeSpace

Extensión de Visual Studio Code para guardar temas personalizados y generar archivos `.code-workspace`.

## Uso

1. Abre una carpeta en VS Code.
2. Ejecuta **ThemeSpace: Create Theme** desde la paleta de comandos.
3. Ingresa el nombre y un objeto JSON con IDs de color de VS Code y sus valores, por ejemplo:

   ```json
   {
     "editor.background": "#1e1e1e",
     "editor.foreground": "#d4d4d4"
   }
   ```

4. Ejecuta **ThemeSpace: Generate Workspace File** y selecciona uno o varios temas. Elige **Todos los temas** para combinarlos todos.
5. Selecciona dónde guardar el archivo generado. Los colores de los temas seleccionados se combinan; si un color se repite, prevalece el valor del último tema seleccionado.

Los temas se guardan en `.vscode/themespace.json` dentro de la primera carpeta del workspace abierto. Si se crea un tema con el mismo nombre que uno existente, la extensión pide confirmación antes de reemplazarlo.

## Desarrollo

- `npm install`: instala las dependencias de desarrollo.
- `npm run compile`: compila la extensión TypeScript en `dist/`.
- `npm run check-types`: comprueba los tipos sin generar archivos.
- `npm test`: compila la extensión y ejecuta las pruebas.

Para probar la extensión, ábrela en VS Code y pulsa `F5` para iniciar el Extension Development Host.

## Administrador visual de temas

Además de los comandos existentes **ThemeSpace: Create Theme** y **ThemeSpace: Generate Workspace File**, el comando **ThemeSpace: Open theme manager** abre el editor visual del MVP.

El administrador permite crear, editar, renombrar y eliminar temas, elegir colores con un valor hexadecimal (`#RRGGBB` o `#RRGGBBAA`) o con el selector de color del sistema, y aplicar una vista previa temporal en la ventana actual. La vista previa se puede cancelar para restaurar la configuración previa o confirmar para conservarla en el workspace abierto.

Las definiciones del administrador se guardan como archivos JSON en el almacenamiento global de la extensión, separados de `.vscode/themespace.json`, que sigue siendo utilizado por los comandos existentes.

Al seleccionar uno o varios temas (o **Generar todos**) se exporta una carpeta `tema-studio-export` con un manifiesto de extensión de temas, un archivo de tema y un `.code-workspace` por cada tema seleccionado. Si hay archivos con los mismos nombres, se pide confirmación antes de reemplazarlos.

## Visual Studio Code

Para descubrir y ejecutar visualmente las pruebas `node:test` desde la vista **Testing** de VS Code, instala la extensión [node:test runner](https://marketplace.visualstudio.com/items?itemName=connor4312.nodejs-testing). Requiere Node.js 19 o superior.

Como las pruebas usan los archivos compilados en `dist/`, el workspace ya incluye esta configuración en `.vscode/settings.json` para buscarlas en `tests` y compilar antes de ejecutarlas:

```json
{
  "nodejs-testing.include": ["./tests"],
  "nodejs-testing.pretest": ["npm", "run", "compile"]
}
```

Luego ejecuta **Testing: Refresh Tests** desde la paleta de comandos. Esta extensión es opcional: `npm test` sigue siendo suficiente para ejecutar todas las pruebas desde la terminal.

## Entorno

Instalar typescript local al proyecto

```bash
npm install -D typescript
```



