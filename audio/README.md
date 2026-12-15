# Subir el MP3 del perfil

Este repositorio es público. Sube solo un archivo propio o uno que tengas permiso para redistribuir. Si no tienes ese permiso, deja el enlace al video oficial que ya aparece en el perfil.

1. Abre [la carpeta de audio](https://github.com/camxz7/camxz7/tree/main/audio) y elige **Add file → Upload files**. Sube tu MP3 con el nombre exacto `cancion.mp3` y guarda en `main`. La [subida por navegador](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) admite hasta 25 MiB por archivo.
2. En el [README del perfil](https://github.com/camxz7/camxz7/edit/main/README.md), busca `<!-- [Abrir MP3]` y quita `<!--` y `-->` de esa línea. Debe quedar así:

   ```markdown
   [Abrir MP3](https://raw.githubusercontent.com/camxz7/camxz7/main/audio/cancion.mp3)
   ```

3. Guarda el README y comprueba el enlace desde [el perfil](https://github.com/camxz7). Según el navegador, el MP3 se abrirá en otra pestaña o se descargará. El README no incluye un reproductor ni inicia reproducción automática.

Para cambiar la pista, reemplaza `audio/cancion.mp3` y actualiza el título y el artista en `audio.log`.
