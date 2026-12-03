# Diseño — «club clásico reinventado»

La sala de un club de ajedrez antiguo: mesas de nogal, herrajes de latón y tapete verde. Fuente de verdad de los valores: `src/styles/tokens.css`. Decisiones: ADR-004 y ADR-024.

## Reglas

- Ningún color, tamaño ni duración fuera de `tokens.css`. Si falta uno, se añade allí y aquí.
- El latón (`--color-accent`) es escaso: marca, foco, marcos y el estado activo. No se usa para rellenar superficies.
- El fieltro y el tablero son iguales en los dos temas: la mesa es la mesa.
- El significado nunca depende solo del color (glifo o texto siempre presentes).
- Sin mayúsculas sostenidas en etiquetas ni numeraciones decorativas.
- «Club con efectos»: el movimiento puede ser dramático (entradas escalonadas, mate en la portada, análisis que se revela), pero siempre se apaga con `prefers-reduced-motion`.

## Color

| Token | Oscuro (defecto) | Claro | Uso |
|---|---|---|---|
| `--color-bg` | `#1c1410` | `#e9e1cf` | Fondo de página (nogal / hueso) |
| `--color-surface` | `#261b15` | `#f3ede0` | Paneles, botones |
| `--color-raised` | `#33251c` | `#ddd3be` | Paneles elevados, marco de la mesa |
| `--color-text` | `#efe4cf` | `#2a1d15` | Texto principal |
| `--color-text-muted` | `#bca98c` | `#5e4b3a` | Texto secundario |
| `--color-accent` | `#d4a84b` | `#6e4f0f` | Latón |
| `--color-focus` | `#e8c766` | `#6e4f0f` | Anillo de foco |
| `--color-felt` | `#1e4a38` | = | Tapete bajo el tablero |
| `--color-on-felt` / `-muted` | `#efe4cf` / `#d0bb9a` | = | Texto sobre el tapete |
| `--color-board-light` / `-dark` | `#d9c7a0` / `#3f6a54` | = | Casillas (boj / fieltro) |

Contraste medido (WCAG): texto principal ≥ 12,5:1; secundario ≥ 5,5:1; latón ≥ 4,8:1 sobre todos sus fondos; texto sobre fieltro ≥ 5,3:1; coordenadas ≥ 4,9:1. Axe lo comprueba en CI en los dos temas, sobre las páginas reales (`tests/e2e/home.spec.ts` y `report.spec.ts`).

## Etiquetas de jugada

El matiz da el tono; el glifo, el significado. Glifo en `--color-on-label` (`#1c1410`) salvo «error grave» y «jaque mate» (`--color-on-label-strong`). Todos ≥ 5,3:1.

| Etiqueta | Marca | Color |
|---|---|---|
| Brillante | `!!` | `#26c2a3` (el teal de chess.com, por elección de la usuaria) |
| Gran jugada | `!` | `#9c86d6` |
| Mejor | estrella | `#5db585` |
| Buena | visto | `#a3b596` |
| Libro | libro | `#b08a64` |
| Imprecisión | `?!` | `#e49b3f` |
| Error | `?` | `#e0663e` |
| Error grave | `??` | `#b4283a` |
| Oportunidad perdida | aspa | `#d46a9c` |
| Jaque mate (no es una etiqueta de jugada: marca al rey) | `#` | `#c61c2a` |

Componente: `src/ui/MoveBadge.tsx` (`role="img"` con el nombre como etiqueta accesible).

En el tablero (`Board`, prop `marks`): la etiqueta de la jugada va sobre la esquina superior derecha de la casilla a la que llegó la pieza, con un tercio fuera de la casilla para no tapar la pieza, y el `#` en la del rey que recibe el mate (se ve sin analizar la partida). Miden un 5 % del ancho del tablero, con un aro `--border-inlay` oscuro para despegarlas de la casilla, y «se posan» cuando la pieza ha llegado. Ocultas a los lectores de pantalla: la línea de estado ya dice la jugada y su etiqueta.

Icono de la app: `public/favicon.svg` (peón de marfil sobre fieltro con la insignia `!!` de latón).

## Tipografía

- **Young Serif** (`--font-display`, un solo peso): títulos, nombres de apertura, cifras grandes.
- **Atkinson Hyperlegible Next** (`--font-ui`, variable): todo lo demás. Cifras tabulares (`tabular-nums`) en evaluaciones y precisión.
- Escala (rem): 0,875 · 1 · 1,125 · 1,3125 · 1,5 · 2,25 · 3 · display `clamp(3, 9vw, 4.5)`. Interlineado 1,45 en interfaz, 1,6 en serif corrida, 1,1 en títulos. Medida ≤ 68ch.
- Fuentes autoalojadas vía `@fontsource`, subconjunto latino: ~61 KB (presupuesto 120 KB).

## Espacio, radios y bordes

- Rejilla de 4 px: `--space-1` … `--space-8` = 4, 8, 12, 16, 24, 32, 48, 64 px.
- Radios: `--radius-sm` 4 px (barra de evaluación), `--radius-md` 8 px (botones, campos, tarjetas), `--radius-lg` 14 px (paneles, tapetes), `--radius-round` (insignias, botones secundarios, interruptor de tema).
- `--border-inlay` 2 px: el filete de latón (marcos, foco). `--border-hairline` 1 px en `--color-border`: el canto de la madera en paneles, tarjetas, barra superior y separadores.

## Profundidad

- `--shadow-1` para lo que se apoya (botones, tarjetas, campos hundidos con `inset`); `--shadow-2` para lo que se levanta (paneles, tapetes, tarjeta al pasar el ratón).
- `--sheen`: brillo muy leve arriba de cada superficie; `--glow-brass`: halo de latón tenue en la cabecera de la página.
- Clase `.panel` (base.css): panel de madera con canto, brillo y sombra. Formularios de la portada, filtros y hoja lateral de la partida.
- En el tapete, los botones secundarios se hunden en `--color-felt-well`.

## Disposición

- `--page-wide` 80rem: ancho de la portada y de la página de una partida. El resto de páginas se queda en `--measure`.
- **Portada:** la marca y las dos entradas (usuario, PGN) a la izquierda; a la derecha, la mesa del club (marco de madera, filete de latón, tapete) donde se juega en bucle el final de la partida de la Ópera (Morphy, París, 1858): 15. Axd7+ Cxd7 16. Db8+!! Cxb8 17. Td8#. El rey negro late en rojo en cada jaque y, mateado, cae tumbado. La partida se puede abrir en el visor. Con movimiento reducido se muestra directamente el mate.
- **Partida (≥ 64rem):** dos columnas sobre el tapete. A la izquierda el tablero, que se queda fijo al desplazar y nunca pasa de `--board-max` (44rem) ni del alto de la ventana; a la derecha, los datos de la partida y la planilla (`--color-surface`, mínimo `--side-min` 22rem) con todo el análisis: precisión, apertura, gráfico, jugada actual, lista de jugadas y recuento de etiquetas. Por debajo de 64rem, lo mismo en una columna.
- La precisión va en dos placas con los colores de la barra de evaluación (clara para las blancas, oscura para las negras).
- Sobre el tapete no se usa el latón para texto ni bordes de botones: en el tema claro es demasiado oscuro. Se usan `--color-on-felt` y `--color-on-felt-muted`.

## Movimiento

- `--duration-fast` 120 ms (hover, paso del escalonado) · `--duration-base` 220 ms (aparición de insignias) · `--duration-slow` 420 ms (barra de evaluación, entradas, fundido al cambiar de tema) · `--duration-dramatic` 900 ms (gráfico que se dibuja, destello de casilla, rey que cae).
- `--ease-out` para desplazamientos; `--ease-spring` (con rebote) para lo que «se posa»: insignias, puntos del gráfico, barra de evaluación, rey que cae.
- `@keyframes pop` (base.css) para todo lo que aparece creciendo; `enter` para pantallas, héroe y tarjetas (escalonadas con `--i`, máximo 8).
- Análisis: cada insignia salta al llegar su veredicto, la brillante destella; el gráfico se traza de izquierda a derecha; la precisión cuenta desde 0; la casilla de una brillante destella en turquesa y la de un garrafal o un mate en rojo.
- Con `prefers-reduced-motion: reduce`, las cuatro duraciones pasan a 0 ms; la cuenta de la precisión y el bucle de la portada se saltan por JS, y la revelación al desplazar (`animation-timeline`) solo existe sin esa preferencia.

## Tablero

- chessground con `chessground.base.css` y tema propio en `src/ui/Board.css`: casillas en colores planos (gradiente cónico), coordenadas en minúscula con el color de la casilla opuesta.
- Piezas **merida** (SVG en `public/pieces/merida/`).

## Atribuciones

- Piezas merida: Armando Hernández Marroquín, GPLv2+ (vía lichess-org/lila).
- Young Serif: Bastien Sozeau, OFL-1.1.
- Atkinson Hyperlegible Next: Braille Institute, OFL-1.1.
- chessground: lichess, GPL-3.0-or-later.
