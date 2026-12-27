# Código de terceros en el repositorio

*[Read in English](THIRD_PARTY.md)*

El código propio de Kairotic es MPL-2.0. El código de otros que Kairotic adapta, porta, empaqueta o compila mantiene
**su propia licencia** cuando esa licencia es permisiva (MIT, BSD, ISC, Zlib, Apache-2.0) o, dentro del paquete del
editor, la EPL: sus archivos lo dicen en su cabecera SPDX (`MPL-2.0 AND MIT` cuando nuestro código y el suyo comparten
archivo), aparecen aquí y sus avisos van abajo. [`tests/spdx.mjs`](tests/spdx.mjs) falla con una cabecera distinta de
`MPL-2.0` que no esté aquí, y [`tests/licences.mjs`](tests/licences.mjs) con un paquete publicado que lleve código de
esta lista sin declarar su licencia ni incluir este archivo. Las dependencias que se cargan de un CDN, y nunca están
en el repositorio, aparecen en el [README](README.es.md#dependencias).

| Ruta | Licencia (SPDX) | Qué | De dónde |
|---|---|---|---|
| `core/vendor/codemirror.mjs` | MPL-2.0 AND MIT AND EPL-2.0 AND ISC AND EPL-1.0 | el paquete del editor de código | CodeMirror 6 y Lezer (MIT), clojure-mode (EPL-2.0), lezer-clojure (ISC), squint (EPL-1.0): versiones en `core/vendor/codemirror/package-lock.json` |
| `site/vendor/gun/` | MIT OR Zlib OR Apache-2.0 | salas y obras guardadas en Pages | [GUN](https://gun.eco), su licencia en `site/vendor/gun/LICENSE.md` |
| `packages/spectral/assets/shift.mjs` | MPL-2.0 AND MIT | el WebAssembly de `shift~` | [stftPitchShift](https://github.com/jurihock/stftPitchShift) 2.0, compilado; generado por `packages/spectral/native/build.mjs` |
| `studies/28-shift/kairotic/shift.mjs` | MPL-2.0 AND MIT | el mismo módulo, para el Study 28 | stftPitchShift, como arriba |
| `studies/29-live/kairotic/shift.mjs` | MPL-2.0 AND MIT | el mismo módulo, para el Study 29 | stftPitchShift, como arriba |
| `studies/73-polyphony/kairotic/basicpitch.mjs` | Apache-2.0 | las ventanas y la lectura de notas de Basic Pitch, portadas | [Basic Pitch](https://github.com/spotify/basic-pitch) (Spotify), `basic_pitch` y `basic-pitch-ts` |

No figura, porque no hay código suyo en el repositorio: `gendy~` solo toma los nombres de sus parámetros de
[GendyJS](https://github.com/abbernie/gendy) (MIT); su worklet es propio de Kairotic, escrito a partir del GENDY de Xenakis.

Un paquete que publique alguno de estos declara sus licencias en su `package.json` (`"license": "MPL-2.0 AND MIT"`) y
lleva este archivo. Los pesos de modelos que se descargan al ejecutar (los de Basic Pitch, Apache-2.0, en el Study 73)
no están en el repositorio y Kairotic no los redistribuye.

## Tablas contadas sobre los corales de Bach

El corpus de corales de Bach (`studies/_shared/chorales/`) está cortado de **la edición digital de los 370 corales
de J.S. Bach de Craig Stuart Sapp** (© 2009 Craig Stuart Sapp, <https://github.com/craigsapp/bach-370-chorales>),
con licencia [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es). El corpus se queda en los
ensayos bajo esa licencia: nada de lo que Kairotic publica lo carga ([`tests/licences.mjs`](tests/licences.mjs)).

Los archivos de abajo contienen **recuentos** tomados de él — con qué frecuencia aparece un acorde, un movimiento del
bajo, una figura o una cadencia. **No incluyen contenido de la edición.** Kairotic los distribuye bajo la MPL-2.0,
como el resto de su código, y nombra su origen aquí y en cada archivo. Las abreviaturas del cifrado, en el primero,
están contadas sobre el **Bach Chorales Figured Bass dataset** (Ju, Margot, McKay, Dahn y Fujinaga,
<https://github.com/juyaolongpaul/Bach_chorale_FB>), con licencia
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).

| Ruta | Licencia (SPDX) | Qué | Contado por |
|---|---|---|---|
| `packages/rules/assets/continuo.mjs` | MPL-2.0 | las tablas `BACH_…` de `bach-4` y del bajo cifrado | `studies/_shared/chorales/tools/continuo.mjs` |
| `packages/cac/assets/elaboration.mjs` | MPL-2.0 | las tablas de los Estudios 76 y 89 (las del bajo, las del paso de las cadencias, las del enlace y las de los moldes), empaquetadas con sus motores | sus copias en los estudios, con `packages/cac/tools/elaboration.mjs` |
| `studies/63-bridges/kairotic/under-tables.mjs` | MPL-2.0 | las tablas del bajo | `studies/63-bridges/tools/under-tables.mjs` |
| `studies/63-bridges/kairotic/diminution-tables.mjs` | MPL-2.0 | las tablas de las disminuciones | `studies/63-bridges/tools/diminution-tables.mjs` |
| `studies/76-continuo/kairotic/under-tables.mjs` | MPL-2.0 | las tablas del bajo, para el Estudio 76 | su copia del Estudio 63 |
| `studies/76-continuo/kairotic/diminution-tables.mjs` | MPL-2.0 | las tablas de las disminuciones, para el Estudio 76 | su copia del Estudio 63 |
| `studies/94-figured-bass/kairotic/sharing-tables.mjs` | MPL-2.0 | qué voces se mueven en una negra | `studies/94-figured-bass/tools/sharing-tables.mjs` |
| `studies/89-elaboration/engine/cadence_tables.cljc` (y su compilado `kairotic/cadence_tables.mjs`) | MPL-2.0 | las tablas del paso de las cadencias | `studies/89-elaboration/tools/count.mjs` |

Un archivo de la app, de un paquete o del relay solo puede nombrar el corpus en un comentario que diga de dónde
salen sus recuentos, y solo si está en esta tabla; `tests/licences.mjs` falla en otro caso.

## Avisos

Los avisos van tal como los dan sus autores, en inglés: ver [THIRD_PARTY.md](THIRD_PARTY.md#notices).
