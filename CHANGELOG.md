# Changelog

## 1.0.0 — 2026-12-27 (versión fundacional; aún no publicada)

### Creación de temas y workspaces

- El comando **ThemeSpace: Create Theme** guarda temas en `.vscode/themespace.json`, dentro de la primera carpeta abierta del workspace. Cada tema contiene un nombre y un objeto JSON que relaciona IDs de colores de VS Code con valores de texto.
- Si se crea un tema con el mismo nombre que uno existente, ThemeSpace solicita confirmación antes de reemplazarlo.
- El comando **ThemeSpace: Generate Workspace File** permite elegir uno o varios temas, o todos los temas guardados, y genera un archivo `.code-workspace` para cada tema seleccionado.
- El formulario de generación permite cambiar la carpeta de salida, guardar los archivos en una subcarpeta `themes/` y editar el nombre de cada workspace. Los archivos existentes se reemplazan solo después de pedir confirmación.
- Los workspaces incluyen los colores del tema seleccionado y ajustes de desarrollo. En la generación clásica, `folders` apunta a la carpeta del proyecto. En Tema Studio se usa `.` en la raíz del proyecto y `..` desde `themes/` cuando la carpeta de exportación coincide con la del proyecto; la ruta para otros destinos se detalla en 1.0.1.

### Administrador visual y exportación de temas

- **ThemeSpace: Open theme manager** abre Tema Studio. Sus definiciones se guardan en el almacenamiento global de la extensión, separadas de `.vscode/themespace.json`.
- Tema Studio permite crear, editar, renombrar y eliminar temas, elegir entre los tipos oscuro, claro y alto contraste, y editar los colores de fondo, texto, borde/foco, título/barras, sintaxis, literales, alertas, errores y diferencias de texto eliminado/insertado.
- Los colores se pueden introducir como valores hexadecimales `#RRGGBB` o `#RRGGBBAA`, o seleccionar con el control de color del sistema.
- La vista previa aplica temporalmente personalizaciones de colores de interfaz y de tokens del editor en el workspace abierto. Se puede cancelar para restaurar los valores previos o confirmar para conservarlos.
- La exportación genera un manifiesto de extensión de temas y un archivo JSON por tema, además de los workspaces elegidos. Si hay archivos de salida existentes, se solicita confirmación antes de reemplazar esos destinos; no se eliminan otros archivos de la carpeta.

## 1.0.1 — sin publicar

### Interfaz en español e inglés

- La configuración `themespace.language` permite elegir `editor` (predeterminada), `system`, `es` o `en`. `editor` usa el idioma de la interfaz de VS Code; `system` usa el locale del sistema donde se ejecuta el host de la extensión.
- En las opciones automáticas, los locales regionales se comparan por idioma base. Los idiomas sin traducción implementada usan inglés. Si la extensión corre en un host remoto, la opción `system` corresponde al sistema de ese host.
- Se traducen los mensajes y formularios de ejecución de los comandos, Tema Studio y la exportación de workspaces. Los títulos estáticos del manifiesto se traducen con el mecanismo de VS Code y siguen el idioma de la interfaz del editor, independientemente de `themespace.language`.
- Los paneles ya abiertos conservan el idioma con que se crearon hasta volver a abrirlos.

### Comprobación de coherencia de fondos

- `themespace.colorValidation` ofrece `none` (predeterminada), `warn` y `control`. `none` conserva el comportamiento anterior y no añade comprobaciones de luminosidad.
- Se evalúan únicamente los roles `background` y `title` (barras y encabezados). No se evalúan los colores de texto, sintaxis, acentos ni los fondos de diff.
- La comprobación calcula luminancia relativa sRGB y usa `0.5` como umbral: `dark`/`hc-dark` esperan valores menores y `light`/`hc-light`, valores iguales o mayores. En colores `#RRGGBBAA` se evalúa RGB y se ignora alfa.
- `warn` marca los campos incompatibles con un aviso textual y visual, pero permite guardarlos. `control` los marca como error y solicita confirmación al guardar: confirmar permite guardar el tema; cancelar lo deja sin guardar.
- Esta comprobación solo determina la polaridad claro/oscuro de fondos; no calcula contraste WCAG entre texto y fondo ni garantiza accesibilidad.

### Rutas de carpeta en workspaces exportados

- `folders[0].path` se calcula desde la carpeta donde finalmente se escribe cada `.code-workspace` hasta la primera carpeta del workspace abierto. Si el destino coincide con la carpeta del proyecto, el archivo en la raíz usa `.` y el guardado en `themes/` usa `..`.
- Si se elige otro destino, la ruta relativa se calcula hacia la carpeta fuente real, en vez de asumir que el destino de exportación es el proyecto.
- La exportación desde Tema Studio requiere una carpeta de workspace abierta. La carpeta puede ser nueva y no necesita contener un repositorio Git.
