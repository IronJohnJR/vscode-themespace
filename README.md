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

4. Ejecuta **ThemeSpace: Generate Workspace File** y selecciona uno o varios temas. Elige **Todos los temas** para generar un workspace por cada tema.
5. En el formulario web, la primera carpeta abierta en VS Code aparece como destino inicial; puedes cambiarla con **Examinar**. Decide si guardar los workspaces en `themes/` y confirma un nombre editable para cada tema. Cada workspace referencia correctamente la carpeta del proyecto.

Los temas se guardan en `.vscode/themespace.json` dentro de la primera carpeta del workspace abierto. Si se crea un tema con el mismo nombre que uno existente, la extensión pide confirmación antes de reemplazarlo.

## Idioma de la interfaz

ThemeSpace incluye la interfaz en español e inglés. En **Settings**, configura `ThemeSpace: Language` con una de estas opciones:

- `editor` (predeterminada): usa el idioma de visualización de VS Code.
- `system`: usa el idioma del sistema operativo donde se ejecuta el host de la extensión.
- `es`: fuerza español.
- `en`: fuerza inglés.

En las opciones automáticas, los locales regionales se reconocen por su idioma base. Si el idioma detectado no está implementado, ThemeSpace usa inglés. En una sesión remota, `system` corresponde al sistema del host remoto. Los paneles que ya estaban abiertos conservan el idioma con que se crearon; vuelve a abrir Tema Studio o el formulario para aplicar un cambio de idioma.

Los títulos de comandos y las etiquetas estáticas del manifiesto se localizan según el idioma de Visual Studio Code, como define su mecanismo de extensiones. La opción de ThemeSpace controla los mensajes y paneles que la extensión genera en tiempo de ejecución.

## Consistencia de colores de fondo

La opción `themespace.colorValidation` controla la comprobación de los fondos principales del tema:

- `none` (predeterminada): no añade comprobaciones, igual que el comportamiento anterior.
- `warn`: resalta y avisa cuando `Fondo` o `Título y barras` no coinciden con el tipo claro u oscuro; permite guardar.
- `control`: marca la incompatibilidad como error y pide confirmación al guardar. Si confirmas, se guarda; si cancelas, no se guarda.

La comparación usa luminancia relativa sRGB con umbral `0.5`; se ignora el canal alfa. Los temas oscuros y de alto contraste oscuro esperan fondos por debajo del umbral; los claros y de alto contraste claro, por encima. No se evalúan texto, sintaxis, acentos ni colores de diff. Esta regla comprueba polaridad claro/oscuro, no la relación de contraste WCAG entre texto y fondo.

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

Al seleccionar uno o varios temas (o **Generar todos**) se abre un formulario web con el mismo tema visual de VS Code. La primera carpeta del workspace abierto aparece como destino inicial y se puede cambiar con **Examinar**. El formulario también permite guardar los workspaces en `themes/` y editar un nombre por workspace. En la carpeta elegida se genera el manifiesto de extensión y un archivo JSON de tema por tema; los workspaces se guardan en la raíz elegida o en su subcarpeta `themes/`. Cada `.code-workspace` calcula `folders[0].path` desde su ubicación final hasta la primera carpeta del workspace abierto, incluso si se eligió otro destino; por eso normalmente será `.` en la raíz del proyecto y `..` desde `themes/`. Se requiere una carpeta de workspace abierta, pero no que tenga un repositorio Git. Si ya existen archivos de salida, se pide confirmación antes de reemplazarlos.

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



