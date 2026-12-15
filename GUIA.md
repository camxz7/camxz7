# Editing the camxz7 profile

The profile is live at [camxz7](https://github.com/camxz7). Make profile edits in the public [camxz7/camxz7](https://github.com/camxz7/camxz7) repository. The NEXA repositories can stay private.

## Profile files

| File | What it controls |
| --- | --- |
| `README.md` | Intro, project links, stack icons, and spacing. Edit on `main` and check **Preview** before committing. |
| `assets/fsociety-camxz7.svg` | Black and red banner. This static SVG has no external dependencies. |
| `assets/nexa-showcase.svg` | NEXA project card. The detailed version notes and links belong in the README. |
| `assets/camxz7-decode.svg` | Blue pixel lettering with a terminal-style reveal. It stays static when reduced motion is enabled. |
| `GUIA.md` | This guide. |

## Preview in light mode, dark mode, and on mobile

1. Use [Settings → Appearance](https://github.com/settings/appearance) to check **Light** and **Dark**. GitHub controls the page background; the artwork keeps its own dark palette.
2. On the profile, check that the banner and icons load, the stack is readable on mobile, and both NEXA links are marked as private.
3. The green contribution snake sits below the icons, without a separate heading.

See [GitHub’s profile README guide](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme).

The icons in `assets/stack/` include [Skill Icons](https://github.com/tandpfun/skill-icons/tree/7f7e691e71aec64e8354bf697835e009d1ad80f8), distributed under the [MIT license](assets/stack/LICENSE-skill-icons.txt). The JSON, iOS, and APK tiles are local designs.

## Contribution snake

GitHub Actions generates `assets/contribution-snake.svg` once a day with [Platane/snk](https://github.com/Platane/snk), using the contribution calendar for `camxz7`. It publishes only the SVG and requires no personal credentials. To run it manually, open **Actions**, select the workflow in `.github/workflows/contribution-snake.yml`, and click **Run workflow**. The same workflow file defines the green palette.
