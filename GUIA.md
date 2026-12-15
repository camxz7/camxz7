# Editar el perfil camxz7

El perfil ya está publicado en [camxz7](https://github.com/camxz7). Edita únicamente el repositorio público [camxz7/camxz7](https://github.com/camxz7/camxz7). No necesitas crear otro ni hacer públicos los repositorios de NEXA.

## 1. Archivos del perfil

| Archivo | Cuándo editarlo |
| --- | --- |
| `README.md` | Canción, letra, presentación y enlaces. Edita en `main` y revisa la pestaña Preview antes de guardar. |
| `assets/fsociety-header.svg` | Encabezado en negro y rojo. SVG estático, sin recursos de terceros. |
| `assets/fsociety-audio.svg` | Cabecera estática de audio. El nombre de la canción se edita solo en el README. |
| `assets/nexa-showcase.svg` | Tarjeta central de NEXA. Los enlaces y el estado detallado de ambas versiones se editan en el README. |
| `assets/camilo-console.svg` | Nombre en letras de píxel verdes sin fondo, con aparición progresiva; queda fijo con Reducir movimiento. |
| `audio/` | Carpeta para tu MP3. Sigue los pasos de [audio/README.md](audio/README.md). |
| `GUIA.md` | Estas instrucciones. |

## 2. Cambiar la canción y la letra

En `README.md`, busca **Pista seleccionada** y cambia `pista:` y `artista:` en `audio.log`. Actualiza el enlace al video oficial y, si quieres, el enlace en **Ver letra**. Si publicas un extracto en vez de enlazarlo, asegúrate de tener permiso. Para añadir o reemplazar el MP3, sigue los [pasos de la carpeta de audio](audio/README.md).

## 3. Ver en tema claro, oscuro y en móvil

1. Abre [Settings → Appearance](https://github.com/settings/appearance) y prueba **Light** y **Dark** por separado. Vuelve a [tu perfil](https://github.com/camxz7) tras cada cambio. GitHub controla el fondo alrededor del README; el fondo negro está dentro del SVG y se conserva en ambos temas.
2. En el perfil, revisa que el encabezado cargue, que **Ver letra** abra y que el apartado **Ver stack completo** y los iconos se lean bien en la vista móvil. Comprueba que los dos enlaces de NEXA están marcados como privados.
3. Las ilustraciones conservan su fondo negro al cambiar de tema. El título Camilo aparece letra por letra con un pequeño ascenso y luego queda fijo. Con Reducir movimiento se muestra completo desde el inicio.
Referencia: [README de perfil de GitHub](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme).

Los iconos de `assets/stack/` se muestran encima de la serpiente. Los iconos de [Skill Icons](https://github.com/tandpfun/skill-icons/tree/7f7e691e71aec64e8354bf697835e009d1ad80f8) se guardan en el repositorio con su [licencia MIT](assets/stack/LICENSE-skill-icons.txt). Las insignias JSON, iOS y APK son locales.

## Serpiente de contribuciones

GitHub Actions genera `assets/contribution-snake.svg` con [Platane/snk](https://github.com/Platane/snk). Usa el calendario de GitHub de `camxz7`, no necesita credenciales personales y solo publica el SVG. Se actualiza una vez al día. Para actualizarla a mano: **Actions → Actualizar serpiente de contribuciones → Run workflow**. La paleta verde se configura en `.github/workflows/contribution-snake.yml`.
