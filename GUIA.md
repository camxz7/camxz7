# Editar el perfil camxz7

El perfil ya está publicado en [camxz7](https://github.com/camxz7). Edita únicamente el repositorio público [camxz7/camxz7](https://github.com/camxz7/camxz7). No necesitas crear otro ni hacer públicos los repositorios de NEXA.

## 1. Archivos del perfil

| Archivo | Cuándo editarlo |
| --- | --- |
| `README.md` | Canción, letra, presentación y enlaces. Edita en `main` y revisa la pestaña Preview antes de guardar. |
| `assets/fsociety-header.svg` | Encabezado en negro y rojo. SVG estático, sin recursos de terceros. |
| `assets/fsociety-audio.svg` | Cabecera estática de audio. El nombre de la canción se edita solo en el README. |
| `assets/nexa-showcase.svg` | Tarjeta central de NEXA. Los enlaces y el estado detallado de ambas versiones se editan en el README. |
| `assets/camilo-title.svg` | Nombre visible con aparición suave; queda fijo si prefieres reducir el movimiento. |
| `audio/` | Carpeta para tu MP3. Sigue los pasos de [audio/README.md](audio/README.md). |
| `GUIA.md` | Estas instrucciones. |
| `.github/workflows/spotify.yml` | Flujo manual de Spotify. Ya existe y no hay que tocarlo para editar la canción manual. |
| `scripts/spotify-auth.mjs` y `scripts/profile-cards.mjs` | Autorización local de Spotify y generación opcional de las dos tarjetas musicales. |
| `assets/spotify.svg` y `assets/mornye.svg` | Se generan solo cuando activas la publicación correspondiente; no hay que crearlos a mano. |

## 2. Cambiar la canción y la letra

En `README.md`, busca `Pista seleccionada`. Cambia las líneas `pista:` y `artista:` del bloque `audio.log`. Para poner un enlace directo de escucha, sustituye el comentario que empieza con `Opcional:` por un enlace Markdown: texto `Escuchar pista` entre corchetes, seguido de la URL oficial de la canción entre paréntesis. Si no tienes una URL, deja el comentario como está: no se muestra en el perfil. Abre el bloque `<details>` y sustituye el marcador dentro de `text` por el extracto o la letra autorizada. Conserva los delimitadores y las líneas en blanco. Si no tienes permiso para publicar una letra, enlaza su fuente autorizada. El botón **Ver letra** la pliega, pero no la hace privada. No borres los comentarios `SPOTIFY:START/END` y `MORNYE:START/END`: los scripts los usan para cambiar únicamente su sección.

## 3. Spotify, opcional y desactivado

No hace falta comprar Spotify. Si no tienes Premium, deja la opción apagada y usa la sección manual. El [nivel Personal de Spotify](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers) exige Premium al propietario de la app. No uses las credenciales de Nexa ni de otra integración.

1. Usa el flujo y los scripts que ya están en el repositorio. Crea una app propia en el [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) y registra **exactamente** `http://127.0.0.1:4378/callback`. El flujo usa únicamente `user-read-currently-playing` y `user-read-recently-played`. [Guía oficial de Authorization Code](https://developer.spotify.com/personal/documentation/web-api/concepts/authorization-code-flow).
2. En tu Linux, con Node 22+ y Bash, ejecuta esto desde la carpeta del perfil (no pegues los valores en comandos, archivos versionados ni chats):

   ~~~bash
   read -rsp 'Client ID: ' SPOTIFY_CLIENT_ID; printf '\n'
   read -rsp 'Client Secret: ' SPOTIFY_CLIENT_SECRET; printf '\n'
   export SPOTIFY_CLIENT_ID SPOTIFY_CLIENT_SECRET
   node scripts/spotify-auth.mjs
   ~~~

   Abre el enlace oficial que imprime el script y autoriza tu propia cuenta. El archivo `~/.camxz7-spotify-refresh-token` queda **fuera del repo**, con permisos de lectura/escritura solo para ti. Si ya existe el archivo, el script se niega a sobrescribirlo. Si Spotify caduca o revoca el token, vuelve a autorizar y sustituye el secreto. [Guía de refresh tokens](https://developer.spotify.com/personal/documentation/web-api/concepts/refresh-tokens).
3. Usa tres **Repository secrets** en Settings → Secrets and variables → Actions: `SPOTIFY_CLIENT_ID` (ID de la app), `SPOTIFY_CLIENT_SECRET` (secreto de la app) y `SPOTIFY_REFRESH_TOKEN` (línea del archivo privado). Con GitHub CLI ya autenticado, puedes cargarlos sin mostrar valores en pantalla:

   ~~~bash
   printf '%s' "$SPOTIFY_CLIENT_ID" | gh secret set SPOTIFY_CLIENT_ID -R camxz7/camxz7
   printf '%s' "$SPOTIFY_CLIENT_SECRET" | gh secret set SPOTIFY_CLIENT_SECRET -R camxz7/camxz7
   gh secret set SPOTIFY_REFRESH_TOKEN -R camxz7/camxz7 < "$HOME/.camxz7-spotify-refresh-token"
   unset SPOTIFY_CLIENT_ID SPOTIFY_CLIENT_SECRET
   ~~~

   Una vez cargado y verificado, puedes eliminar la copia local del token. No compartas el código de autorización ni el token. Nunca escribas valores en el YAML. [GitHub: secretos de Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions).
4. Antes de activarlo, revisa las [reglas de atribución de Spotify](https://developer.spotify.com/documentation/design). La tarjeta usa texto, no descarga portadas, incluye un enlace directo a la pista y lleva marca de tiempo. Para publicar con la marca gráfica de Spotify, utiliza su logo oficial según la guía. Se publica **pista y artista**; el repositorio es público y esos datos pueden quedar en el historial de Git y en cachés aun si ocultas la tarjeta. No actives la opción si no quieres compartirlos.
5. La publicación parte apagada. Si quieres hacer públicos esos datos, en **Variables** crea `SPOTIFY_PROFILE_PUBLISH=true`. Ve a **Actions → Update Spotify profile card → Run workflow** en la rama predeterminada. El flujo actual es manual. Escribe solo el bloque de Spotify y `assets/spotify.svg`, sin modificar la canción manual. Si quieres actualizaciones periódicas, tras comprobar un primer resultado, añade debajo de `workflow_dispatch:` estas dos líneas con la misma indentación de nivel de evento:

   ~~~yaml
     schedule:
       - cron: '17,47 * * * *'
   ~~~

   GitHub puede retrasar o saltar ejecuciones programadas; la tarjeta es una instantánea, incluso cuando indica que se estaba reproduciendo al tomarla. Si falla la API, la tarjeta anterior conserva su hora y la opción manual sigue funcionando. Para apagarlo, elimina la variable y restaura el bloque de Spotify del README; si no volverás a usarlo, revoca también el acceso de la app y elimina sus secretos. Borrar el bloque **no** borra commits anteriores.

## 4. Mornye desde Linux

[Mornye](https://github.com/mornyeapp/Mornye) no ofrece un endpoint de cuenta pública para este perfil. En Linux, algunas versiones anuncian una sesión de escritorio por MPRIS; compruébalo con Mornye abierto y una pista reproduciéndose:

~~~bash
playerctl --list-all
playerctl --player='mornye' metadata xesam:title
playerctl --player='mornye' metadata xesam:artist
node scripts/profile-cards.mjs mornye 'mornye' --apply
~~~

Sustituye `mornye` por el identificador de Mornye que devuelva `playerctl` (el script exige que sea Mornye para no publicar por accidente otro reproductor). Esta orden solo modifica tus archivos locales; revisa el diff antes de subir `README.md` y `assets/mornye.svg`. No toma portada, URL de archivos, letras ni historial. Si tu versión no aparece en MPRIS o no entrega ambos campos, no intentes conectarla por una API inventada: usa la selección manual del README.

## 5. Ver en tema claro, oscuro y en móvil

1. Abre [Settings → Appearance](https://github.com/settings/appearance) y prueba **Light** y **Dark** por separado. Vuelve a [tu perfil](https://github.com/camxz7) tras cada cambio. GitHub controla el fondo alrededor del README; el fondo negro está dentro del SVG y se conserva en ambos temas.
2. En el perfil, revisa que el encabezado cargue, que **Ver letra** abra y que el apartado **Ver stack completo** y los iconos se lean bien en la vista móvil. Comprueba que los dos enlaces de NEXA están marcados como privados.
3. Las ilustraciones conservan su fondo negro al cambiar de tema. El título Camilo aparece suavemente y queda fijo con Reducir movimiento.
4. Para revisar cambios en los scripts sin Spotify ni Mornye: `node --test scripts/profile-cards.test.mjs`. Un resultado local no confirma que una cuenta esté vinculada.

Referencias: [README de perfil de GitHub](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme), [Playerctl](https://github.com/altdesktop/playerctl) y [Mornye](https://github.com/mornyeapp/Mornye).

Los iconos de `assets/stack/` se muestran encima de la serpiente. Los iconos de [Skill Icons](https://github.com/tandpfun/skill-icons/tree/7f7e691e71aec64e8354bf697835e009d1ad80f8) se guardan en el repositorio con su [licencia MIT](assets/stack/LICENSE-skill-icons.txt). Las insignias JSON, iOS y APK son locales.

## Serpiente de contribuciones

GitHub Actions genera `assets/contribution-snake.svg` con [Platane/snk](https://github.com/Platane/snk). Usa el calendario de GitHub de `camxz7`, no necesita credenciales personales y solo publica el SVG. Se actualiza una vez al día. Para actualizarla a mano: **Actions → Actualizar serpiente de contribuciones → Run workflow**. La paleta verde se configura en `.github/workflows/contribution-snake.yml`.
