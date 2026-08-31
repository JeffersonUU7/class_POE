/**
 * ================================================================
 * SPIDER-VERSE: REGISTRO DE HÉROES
 * Sistema de reclutamiento multiversal
 * ================================================================
 */


// ================================================================
// PASO 1: INTERFAZ
// ================================================================

interface Heroe {
    id: number;
    nombre: string;
    universo: string;
    esFavorito: boolean;
}


// ================================================================
// PASO 2: ELEMENTOS DEL DOM
// ================================================================

const DOM = {

    txtNombre:
        document.getElementById('txtNombre') as HTMLInputElement,

    selectUniverso:
        document.getElementById('selectCarrera') as HTMLSelectElement,

    btnAgregar:
        document.getElementById('btnAgregar') as HTMLButtonElement,

    btnLimpiar:
        document.getElementById('btnLimpiar') as HTMLButtonElement,

    btnOrdenar:
        document.getElementById('btnOrdenar') as HTMLButtonElement,

    selectFiltro:
        document.getElementById('selectFiltro') as HTMLSelectElement,

    listaHeroes:
        document.getElementById('listaEstudiantes') as HTMLElement,

    estado:
        document.getElementById('estado') as HTMLParagraphElement,

    contadorHeroes:
        document.getElementById('contadorHeroes') as HTMLElement,

    emptyState:
        document.getElementById('emptyState') as HTMLElement,

    dimensionFooter:
        document.getElementById('dimensionFooter') as HTMLElement
};


// ================================================================
// PASO 3: ESTADO GLOBAL
// ================================================================

let heroes: Heroe[] = [];

let idCounter: number = 1;


// ================================================================
// PASO 4: CONTADOR
// ================================================================

function actualizarContador(): void {

    const total = heroes.length;

    DOM.contadorHeroes.textContent = total.toString();

    if (heroes.length > 0) {

        const ultimoUniverso =
            heroes[heroes.length - 1].universo;

        DOM.dimensionFooter.textContent =
            ultimoUniverso;

    } else {

        DOM.dimensionFooter.textContent = '—';

    }
}


// ================================================================
// PASO 5: ESTADO
// ================================================================

function actualizarEstado(mensaje?: string): void {

    if (mensaje) {

        DOM.estado.textContent = mensaje;

    } else {

        const total = heroes.length;

        if (total === 0) {

            DOM.estado.textContent =
                'Estado: Esperando reclutas del multiverso...';

        } else {

            const plural = total > 1 ? 's' : '';

            DOM.estado.textContent =
                `Estado: ${total} héroe${plural} reclutado${plural} en el Spider-Verse`;

        }
    }

    // Mostrar los héroes actuales en consola
    console.log(
        'Registro actual de héroes:',
        heroes
    );
}


// ================================================================
// PASO 6: ESTADO VACÍO
// ================================================================

function toggleEmptyState(): void {

    if (heroes.length === 0) {

        DOM.emptyState.classList.remove('hidden');

    } else {

        DOM.emptyState.classList.add('hidden');

    }
}


// ================================================================
// PASO 7: FILTRAR HÉROES
// ================================================================

function obtenerHeroesFiltrados(): Heroe[] {

    const filtro = DOM.selectFiltro.value;

    if (filtro === 'todos') {

        return [...heroes];

    }

    if (filtro === 'favoritos') {

        return heroes.filter(
            heroe => heroe.esFavorito
        );

    }

    return heroes.filter(
        heroe => heroe.universo === filtro
    );
}


// ================================================================
// PASO 8: RENDERIZAR HÉROES
// ================================================================

function renderizarHeroes(): void {

    const heroesFiltrados =
        obtenerHeroesFiltrados();


    // Si no hay héroes para mostrar
    if (heroesFiltrados.length === 0) {

        DOM.listaHeroes.innerHTML = '';

        toggleEmptyState();

        actualizarContador();

        return;
    }


    // Crear las tarjetas
    DOM.listaHeroes.innerHTML =
        heroesFiltrados.map(heroe => `

        <div
            class="hero-card ${heroe.esFavorito ? 'favorito' : ''}"
            data-id="${heroe.id}"
        >

            <div class="hero-info">

                <span class="hero-name">
                    ${heroe.nombre}
                </span>

                <span class="hero-universe">

                    Origen:

                    <span class="dimension-badge">
                        ${heroe.universo}
                    </span>

                </span>

            </div>


            <div class="hero-botones">

                <button
                    class="btn-favorito"
                    data-id="${heroe.id}"
                >
                    ${
                        heroe.esFavorito
                            ? '★ Quitar de favoritos'
                            : '☆ Marcar como favorito'
                    }
                </button>


                <button
                    class="btn-eliminar"
                    data-id="${heroe.id}"
                >
                    Expulsar
                </button>

            </div>

        </div>

    `).join('');


    toggleEmptyState();

    actualizarContador();
}


// ================================================================
// PASO 9: EVENTOS DE LOS BOTONES
// ================================================================

function setupEventosHeroes(): void {

    DOM.listaHeroes.addEventListener(
        'click',
        (event: MouseEvent) => {

            const target =
                event.target as HTMLElement;


            // -----------------------------------------------
            // BOTÓN ELIMINAR
            // -----------------------------------------------

            const btnEliminar =
                target.closest('.btn-eliminar');


            if (btnEliminar) {

                const id =
                    parseInt(
                        btnEliminar.getAttribute('data-id') || '0'
                    );

                if (id > 0) {

                    eliminarHeroe(id);

                }

                return;
            }


            // -----------------------------------------------
            // BOTÓN FAVORITO
            // -----------------------------------------------

            const btnFavorito =
                target.closest('.btn-favorito');


            if (btnFavorito) {

                const id =
                    parseInt(
                        btnFavorito.getAttribute('data-id') || '0'
                    );

                if (id > 0) {

                    toggleFavorito(id);

                }

            }

        }
    );
}


// ================================================================
// PASO 10: ELIMINAR HÉROE
// ================================================================

function eliminarHeroe(id: number): void {

    const heroeEliminado =
        heroes.find(
            heroe => heroe.id === id
        );


    heroes =
        heroes.filter(
            heroe => heroe.id !== id
        );


    // Si había llegado a 6, vuelve a permitir agregar
    if (heroes.length < 6) {

        DOM.btnAgregar.disabled = false;

    }


    renderizarHeroes();


    if (heroeEliminado) {

        actualizarEstado(
            `${heroeEliminado.nombre} ha sido expulsado del Spider-Verse`
        );

    }
}


// ================================================================
// PASO 11: AGREGAR HÉROE
// ================================================================

function agregarHeroe(): void {

    const nombre =
        DOM.txtNombre.value.trim();

    const universo =
        DOM.selectUniverso.value;


    // -----------------------------------------------
    // VALIDACIÓN DE NOMBRE VACÍO
    // -----------------------------------------------

    if (nombre === '') {

        actualizarEstado(
            'Ingresa un alias o nombre para el héroe'
        );

        DOM.txtNombre.focus();

        return;
    }


    // -----------------------------------------------
    // PUNTO 5: MÁXIMO 20 CARACTERES
    // -----------------------------------------------

    if (nombre.length > 20) {

        actualizarEstado(
            'El nombre no puede superar los 20 caracteres'
        );

        DOM.txtNombre.focus();

        return;
    }


    // -----------------------------------------------
    // PUNTO 4: NOMBRES DUPLICADOS
    // -----------------------------------------------

    const nombreRepetido =
        heroes.some(
            heroe =>
                heroe.nombre.toLowerCase() ===
                nombre.toLowerCase()
        );


    if (nombreRepetido) {

        actualizarEstado(
            'Ese héroe ya está registrado'
        );

        DOM.txtNombre.focus();

        return;
    }


    // -----------------------------------------------
    // PUNTO 6: MÁXIMO 6 HÉROES
    // -----------------------------------------------

    if (heroes.length >= 6) {

        DOM.btnAgregar.disabled = true;

        actualizarEstado(
            'El equipo ya tiene 6 héroes. Elimina uno para agregar otro'
        );

        return;
    }


    // -----------------------------------------------
    // PUNTO 8: FAVORITO INICIAL
    // -----------------------------------------------

    const nuevoHeroe: Heroe = {

        id: idCounter++,

        nombre: nombre,

        universo: universo,

        esFavorito: false
    };


    heroes.push(nuevoHeroe);


    DOM.txtNombre.value = '';

    DOM.txtNombre.focus();


    renderizarHeroes();


    // Deshabilitar cuando llegue a 6
    if (heroes.length >= 6) {

        DOM.btnAgregar.disabled = true;

        actualizarEstado(
            'Se alcanzó el límite de 6 héroes'
        );

    } else {

        actualizarEstado(
            `${nombre} ha sido reclutado en el Spider-Verse`
        );

    }
}


// ================================================================
// PASO 12: LIMPIAR CAMPOS
// ================================================================

function limpiarCampos(): void {

    DOM.txtNombre.value = '';

    DOM.selectUniverso.selectedIndex = 0;

    DOM.txtNombre.focus();

    actualizarEstado(
        'Campos limpiados. Listo para nuevo recluta'
    );
}


// ================================================================
// PASO 13: FAVORITOS
// ================================================================

function toggleFavorito(id: number): void {

    const heroe =
        heroes.find(
            heroe => heroe.id === id
        );


    if (!heroe) {

        return;

    }


    // Cambiar verdadero por falso o falso por verdadero
    heroe.esFavorito =
        !heroe.esFavorito;


    renderizarHeroes();


    if (heroe.esFavorito) {

        actualizarEstado(
            `${heroe.nombre} fue marcado como favorito`
        );

    } else {

        actualizarEstado(
            `${heroe.nombre} fue quitado de favoritos`
        );

    }
}


// ================================================================
// PASO 14: FILTRO
// ================================================================

function configurarFiltro(): void {

    DOM.selectFiltro.addEventListener(
        'change',
        () => {

            renderizarHeroes();

            console.log(
                'Filtro seleccionado:',
                DOM.selectFiltro.value
            );

        }
    );
}


// ================================================================
// PASO 15: ORDEN ALFABÉTICO
// ================================================================

function ordenarAlfabeticamente(): void {

    heroes.sort(
        (a, b) =>
            a.nombre.localeCompare(
                b.nombre
            )
    );


    renderizarHeroes();


    actualizarEstado(
        'Héroes ordenados alfabéticamente'
    );


    console.log(
        'Héroes ordenados:',
        heroes
    );
}


// ================================================================
// PASO 16: INICIALIZACIÓN
// ================================================================

function init(): void {

    console.log(
        'Iniciando sistema de reclutamiento Spider-Verse...'
    );


    // PUNTO 1: FECHA Y HORA

    const fechaHora =
        new Date();

    console.log(
        'Fecha y hora de inicio:',
        fechaHora.toLocaleString()
    );


    // Botón agregar
    DOM.btnAgregar.addEventListener(
        'click',
        agregarHeroe
    );


    // Botón limpiar
    DOM.btnLimpiar.addEventListener(
        'click',
        limpiarCampos
    );


    // Botón ordenar
    DOM.btnOrdenar.addEventListener(
        'click',
        ordenarAlfabeticamente
    );


    // Tecla Enter
    DOM.txtNombre.addEventListener(
        'keydown',
        (event: KeyboardEvent) => {

            if (event.key === 'Enter') {

                event.preventDefault();

                agregarHeroe();

            }

        }
    );


    // Eventos de las tarjetas
    setupEventosHeroes();


    // Configurar filtro
    configurarFiltro();


    // Estado inicial
    actualizarEstado();

    toggleEmptyState();


    console.log(
        'Sistema Spider-Verse listo para reclutar héroes multiversales'
    );


    console.log(
        `${DOM.selectUniverso.options.length} universos disponibles para reclutamiento`
    );
}


// ================================================================
// PUNTO DE ENTRADA
// ================================================================

document.addEventListener(
    'DOMContentLoaded',
    init
);