# Spider-Verse: Registro de Héroes

## Clase 8 — Miércoles 12/08/2026

Práctica de Programación Orientada a Eventos con TypeScript.

## 1. Objetivo

Modificar el código base del registro de héroes para practicar eventos, validaciones, arreglos, funciones, filtros, ordenamiento y una nueva funcionalidad de favoritos.

Durante cada punto se debe compilar el proyecto y probar el cambio en el navegador antes de continuar.

## 2. Archivos utilizados

- `index.html`: estructura de la página.
- `style.css`: diseño visual.
- `script.ts`: lógica del programa.
- `script.js`: archivo generado después de compilar TypeScript.

## 3. Punto 1 — Fecha y hora

Se modificó la función `init()` para mostrar en la consola la fecha y hora actual.

Se utilizó:

```ts
const fechaHora = new Date();
console.log('Fecha y hora de inicio:', fechaHora.toLocaleString());
```

### Prueba

Abrir la consola del navegador y verificar que aparece la fecha y hora.

## 4. Punto 2 — Nuevo universo

Se agregó al `select` del HTML:

```html
<option value="Tierra-9999 (Spider-Jefferson)">
    Tierra-9999 — Spider-Jefferson
</option>
```

Esto permite seleccionar un universo nuevo al registrar un héroe.

### Prueba

Seleccionar `Tierra-9999`, escribir un nombre y presionar `Reclutar Héroe`.

## 5. Punto 3 — Log de cambios

Dentro de `actualizarEstado()` se agregó:

```ts
console.log('Registro actual de héroes:', heroes);
```

Así se puede observar en la consola cómo cambia el arreglo cuando se agregan o eliminan héroes.

## 6. Punto 4 — Nombres duplicados

Se agregó una validación usando `.some()`:

```ts
const nombreRepetido = heroes.some(
    heroe => heroe.nombre.toLowerCase() === nombre.toLowerCase()
);
```

Si el nombre ya existe, el héroe no se agrega.

Se utilizó `toLowerCase()` para que también se detecten casos como `Peter` y `peter`.

### Prueba

Registrar un héroe y después intentar registrar nuevamente el mismo nombre.

## 7. Punto 5 — Límite de caracteres

Se estableció un máximo de 20 caracteres para el nombre.

Se decidió mostrar un mensaje de error en lugar de cortar automáticamente el nombre. De esta manera el usuario puede corregirlo y conserva el nombre completo que quería escribir.

```ts
if (nombre.length > 20) {
    actualizarEstado('El nombre no puede superar los 20 caracteres');
    DOM.txtNombre.focus();
    return;
}
```

### Prueba

Escribir un nombre de más de 20 caracteres e intentar registrarlo.

## 8. Punto 6 — Máximo de 6 héroes

Se agregó un límite de 6 héroes.

Cuando se llega al máximo:

```ts
DOM.btnAgregar.disabled = true;
```

Cuando se elimina un héroe:

```ts
if (heroes.length < 6) {
    DOM.btnAgregar.disabled = false;
}
```

### Prueba

Registrar 6 héroes y verificar que el botón queda deshabilitado. Después eliminar uno y comprobar que vuelve a habilitarse.

## 9. Punto 7 — Propiedad de favoritos

Se agregó `esFavorito` a la interfaz:

```ts
interface Heroe {
    id: number;
    nombre: string;
    universo: string;
    esFavorito: boolean;
}
```

Esta propiedad permite saber si cada héroe está marcado como favorito.

## 10. Punto 8 — Inicializar favoritos

Al crear un nuevo héroe se agregó:

```ts
esFavorito: false
```

Por lo tanto, todos los héroes nuevos comienzan sin ser favoritos.

## 11. Punto 9 — Botón de favorito

En `renderizarHeroes()` se agregó un botón:

```html
<button class="btn-favorito" data-id="${heroe.id}">
    ${heroe.esFavorito ? 'Quitar de favoritos' : 'Marcar como favorito'}
</button>
```

El texto cambia dependiendo del estado del héroe.

También se agregó la clase `favorito` a la tarjeta cuando corresponde.

## 12. Punto 10 — Función toggleFavorito

Se creó:

```ts
function toggleFavorito(id: number): void
```

La función busca el héroe y cambia su estado:

```ts
heroe.esFavorito = !heroe.esFavorito;
```

Después vuelve a renderizar las tarjetas.

## 13. Punto 11 — Delegación de eventos

El botón de favorito se conectó dentro del mismo evento que ya manejaba el botón `Expulsar`.

Se utiliza:

```ts
const btnFavorito = target.closest('.btn-favorito');
```

No fue necesario crear otro `addEventListener`.

### ¿Por qué no necesita otro addEventListener?

Porque las tarjetas y los botones se crean dinámicamente. El evento está colocado en el contenedor `listaHeroes`, que recibe el clic y mediante `closest()` identifica si se presionó el botón de favorito.

## 14. Bonus visual — Favoritos

Se agregó en CSS:

```css
.hero-card.favorito {
    border: 2px solid var(--spider-gold);
}
```

Cuando un héroe es favorito, su tarjeta muestra un borde dorado.

## 15. Punto 12 — Selector de filtro

Se agregó un nuevo `select` con:

- Todos
- Solo favoritos
- Tierra-616
- Tierra-1610
- Tierra-65

## 16. Punto 13 — Evento change

El filtro utiliza el evento `change`:

```ts
DOM.selectFiltro.addEventListener('change', cambiarFiltro);
```

Se eligió `change` porque el usuario está cambiando la opción seleccionada de un `select`.

Dentro de `renderizarHeroes()` se crea un arreglo filtrado sin modificar el arreglo original:

```ts
let heroesFiltrados = heroes;
```

Después se utiliza `.filter()` según la opción seleccionada.

## 17. Punto 14 — Orden alfabético

Se agregó el botón `Ordenar alfabéticamente`.

La función utiliza:

```ts
heroes.sort((a, b) => a.nombre.localeCompare(b.nombre));
```

Esto ordena los héroes según sus nombres.

## 18. Reto final — Contador por universo

Se eligió la opción C.

Se agregó un resumen que muestra cuántos héroes existen en:

- Tierra-616
- Tierra-1610
- Tierra-65

Se utiliza `.filter()` y `.length` para contar los héroes de cada universo.

## 19. Compilación

Después de realizar los cambios se debe ejecutar:

```bash
npx tsc
```

Si no aparece ningún mensaje de error, la compilación fue correcta.

Después de compilar se debe verificar que se genere o actualice `script.js`.

## 20. Pruebas finales

Se debe comprobar:

- Registrar un héroe.
- Intentar registrar un nombre repetido.
- Intentar registrar un nombre de más de 20 caracteres.
- Registrar 6 héroes.
- Comprobar que el botón se deshabilita.
- Eliminar un héroe y comprobar que vuelve a habilitarse.
- Marcar un héroe como favorito.
- Quitar un héroe de favoritos.
- Usar el filtro de favoritos.
- Usar los filtros por universo.
- Ordenar los héroes alfabéticamente.
- Comprobar el contador por universo.
- Revisar la consola para ver la fecha, hora y cambios del arreglo.

## 21. Resultado

La aplicación final permite registrar héroes del Spider-Verse, controlar la cantidad máxima, evitar nombres repetidos, validar la longitud del nombre, marcar favoritos, filtrar, ordenar y mostrar un resumen por universo.

Todo se realiza utilizando eventos y funciones de TypeScript sobre el código base.
