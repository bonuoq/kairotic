# Tutoriales

*[English version](README.md)*

Los tutoriales son lecciones que se abren dentro de Kairotic (pestaña Help, o `(tutorial "id")` en la
REPL). Una lección es una obra local construida paso a paso: cada paso hace sus gestos y deja un punto
en la historia. La barra de lección muestra la nota del paso en que estás, en castellano o en inglés;
◀ ▶ viajan entre pasos; cambiar algo en cualquier paso abre una rama tuya, y la lección sigue en su línea.

## Itinerarios

| itinerario | |
|---|---|
| `patch-code` | Patch ⇄ código |
| `theory` | Notación y teoría |
| `composition` | Composición y CAC |
| `dsp` | Electroacústica y DSP |
| `faust` | Faust |

## Escribir uno

Un archivo Markdown por tutorial, en la carpeta de su itinerario: `docs/tutorials/<itinerario>/<id>.md`.

````markdown
# From patch to code | Del patch al código
track: patch-code
order: 1

## A box | Una caja
@en
A paragraph with `code` and **bold**.
@es
Un párrafo con `código` (un clic lo lleva a la REPL) y **negrita**.

Otro párrafo.
@try.en
Something to do at this step (optional).
@try.es
Algo que hacer en este paso (opcional).
```kairotic
(box :b1 "osc~ 220" 40 110)
```
````

- `# English | Español` es el título; `## English | Español` empieza un paso.
- Cada paso necesita `@en` y `@es`; `@try.*` va en los dos idiomas o en ninguno.
- El bloque `kairotic` contiene los gestos del paso: las mismas líneas que la pestaña Code y la REPL
  (`box`, `connect`, `text!`, `stroke`, `code`…), una forma cada una. Un paso sin código es una nota
  sobre el mismo punto de la historia.
- Da ids explícitos a las cajas (`:b1`) para que los pasos y las notas siguientes puedan nombrarlas.
- Una nota puede llevar **valores vivos**: `{[:b2 1]}` muestra el segundo número escrito en la caja `:b2` (contando
  desde 0, después de su clase), y arrastrarlo en el texto cambia la caja mientras se mueve, como ⌥+arrastrar sobre
  la caja. La construcción comprueba que la caja ya está escrita y que tiene ese número.
- `keep: :b3` justo debajo del título de un paso hace que empiece **limpio**: se van las cajas de los pasos
  anteriores, salvo las nombradas (y las definiciones de paquetes), para que lo que sonaba calle y lo nuevo se vea
  solo y colocado donde se lee bien. `keep:` sin nada no guarda ninguna. Es un evento: un paso atrás, vuelven.

Después construye el catálogo que lee la página, `docs/tutorials/catalog.edn` (también lo hace `site/build.mjs`
en cada construcción). Guarda también los [temas](../topics/README.es.md) de la ayuda:

```sh
node docs/tutorials/build.mjs
```

La construcción comprueba el formato (títulos, los dos idiomas, código equilibrado) y se detiene en el
primer error.
