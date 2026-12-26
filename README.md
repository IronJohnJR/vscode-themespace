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
- `npm test`: compila la extensión y ejecuta las pruebas.

Para probar la extensión, ábrela en VS Code y pulsa `F5` para iniciar el Extension Development Host.
