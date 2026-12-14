# Cómo activar el perfil camxz7

## 1. Crear el README del perfil

1. En [GitHub → New repository](https://github.com/new), elige el propietario **camxz7**, nombre **camxz7** y visibilidad **Public**. GitHub solo muestra el README del perfil cuando existe un README no vacío en la raíz de ese repositorio público. Si ya tienes el repo, comprueba esos requisitos y no crees otro.
2. Descomprime el paquete. Copia el **contenido** de la carpeta del paquete a la raíz del repo, no la carpeta que lo contiene. Para el diseño básico solo necesitas `README.md` y `assets/`. Si usas Git local, revisa los archivos con `git status` y `git diff --cached` antes de subirlos. Los proyectos Nexa permanecen privados.
3. Edita los marcadores de contacto. Si todavía no quieres usar un canal, borra su línea en lugar de hacer público un dato privado.

## 2. Cambiar la canción y la letra

En `README.md`, busca `04 / Selected track`. Cambia `TRACK` y `ARTIST`. Dentro de `<details>`, cambia solo el contenido del bloque `text`; conserva los delimitadores y las líneas en blanco. Para una letra ajena que no tengas autorización de publicar, pon un enlace a su fuente autorizada debajo del reproductor y deja el bloque de letra sin copiar. Abrir el desplegable no vuelve privada la letra: sigue en un repositorio público.

## 3. Spotify, opcional y desactivado

No hace falta comprar Spotify. Si no tienes Premium, deja la opción apagada y usa la sección manual. El [nivel Personal de Spotify](https://developer.spotify.com/personal/documentation/web-api/concepts/access-tiers) exige Premium al propietario de la app. No uses las credenciales de Nexa ni de otra integración.

1. Copia `scripts/`, `.github/workflows/spotify.yml` y `.gitignore` además del README y los SVG del perfil. Crea una app propia en el [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) y registra **exactamente** `http://127.0.0.1:4378/callback`. El flujo usa únicamente `user-read-currently-playing` y `user-read-recently-played`. [Guía oficial de Authorization Code](https://developer.spotify.com/personal/documentation/web-api/concepts/authorization-code-flow).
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
5. Si estás de acuerdo, en **Variables** crea `SPOTIFY_PROFILE_PUBLISH=true`. Ve a **Actions → Update Spotify profile card → Run workflow** en la rama predeterminada. El flujo actual es manual. Escribe solo el bloque de Spotify y `assets/spotify.svg`, sin modificar la canción manual. Si quieres actualizaciones periódicas, tras comprobar un primer resultado, añade debajo de `workflow_dispatch:` estas dos líneas con la misma indentación de nivel de evento:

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

## 5. Verificar antes de compartir

- Abre tu perfil y el README con apariencia **Light** y **Dark** desde Settings → Appearance. Confirma que el terminal y la tarjeta se lean en ambos modos, los enlaces públicos abran y el desplegable de letra funcione.
- Prueba un ancho de móvil y verifica que los enlaces de repos privados indiquen que requieren acceso. Revisa también qué ve una sesión sin iniciar.
- Verificación local del generador: `node --test scripts/profile-cards.test.mjs`. Las pruebas simulan Spotify; no demuestran que tu cuenta ya esté vinculada. No se probó una sesión MPRIS real. Los SVG locales no dependen de un generador externo de métricas; las cifras están fechadas. Usa el enlace de GitHub para ver las actuales.

Referencias: [README de perfil](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme), [programación de workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), [Playerctl](https://github.com/altdesktop/playerctl) y [lanzamientos de Mornye](https://github.com/mornyeapp/Mornye/releases).
