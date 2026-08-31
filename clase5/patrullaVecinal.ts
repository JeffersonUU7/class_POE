// ==========================================================
// IMPORTACIÓN
// ==========================================================

// Importamos la clase EventEmitter desde el módulo "events" de Node.js.
// EventEmitter nos permite crear eventos personalizados y hacer que
// otros objetos escuchen esos eventos.

import { EventEmitter } from "events";


// ==========================================================
// INTERFAZ
// ==========================================================

// Una interfaz NO crea objetos.
// Solo define cómo deben estar estructurados los datos.
//
// En este caso, cualquier alerta vecinal deberá contener:
//
// - ubicacion
// - tipoIncidente
// - descripcion
// - urgencia

interface AlertaVecinal {

    // Lugar donde ocurrió el incidente.
    ubicacion: string;

    // Tipo de incidente.
    tipoIncidente: "Sospechoso" | "Emergencia" | "Accidente" | "Incidencia";

    // Descripción del problema.
    descripcion: string;

    // Nivel de urgencia.
    urgencia: "Alta" | "Media" | "Baja";

}


// ==========================================================
// CLASE EMISORA
// ==========================================================

// La Central Vecinal HEREDA de EventEmitter.
//
// Gracias a "extends EventEmitter"
// esta clase obtiene métodos como:
//
// emit()
// on()
// once()

class CentralVecinal extends EventEmitter {

    // --------------------------------------------------------
    // Método para reportar un incidente.
    //
    // Recibe:
    // - ubicación
    // - tipo de incidente
    // - descripción
    // - urgencia
    //
    // Luego crea una alerta y la envía a todos los escuchadores.
    // --------------------------------------------------------

    public reportarIncidente(

        ubicacion: string,
        tipoIncidente: "Sospechoso" | "Emergencia" | "Accidente" | "Incidencia",
        descripcion: string,
        urgencia: "Alta" | "Media" | "Baja"

    ): void {

        // Mostrar un mensaje en consola.
        // Esto NO es un evento.
        // Solo informa que ocurrió un incidente.

        console.log(
            `\n🚨 [Central Vecinal]: ¡ALERTA VECINAL! ${ubicacion} - ${tipoIncidente} - Urgencia: ${urgencia}`
        );

        // Crear un objeto siguiendo la interfaz AlertaVecinal.

        const detallesAlerta: AlertaVecinal = {

            ubicacion,
            tipoIncidente,
            descripcion,
            urgencia

        };

        // =====================================================
        // EMITIR EL EVENTO
        // =====================================================
        //
        // emit(nombreEvento, datos)
        //
        // nombreEvento -> "alertaVecinal"
        //
        // datos -> detallesAlerta
        //
        // Todos los objetos que estén escuchando este evento
        // recibirán automáticamente la información.
        //

        this.emit("alertaVecinal", detallesAlerta);

    }

}


// ==========================================================
// PATRULLA SPIDER
// ==========================================================

// Esta clase representa un escuchador.
//
// La Patrulla Spider NO sabe cuándo ocurre un incidente.
//
// Simplemente tiene una función que reaccionará cuando
// alguien la llame.

class PatrullaSpider {

    public movilizarEquipo(alerta: AlertaVecinal): void {

        if (alerta.urgencia === "Alta") {

            console.log(
                "🕷️ Patrulla Spider: Movilizando equipo completo con Spider-Man"
            );

        } else {

            console.log(
                "🕷️ Patrulla Spider: Enviando patrulla de reconocimiento"
            );

        }

    }

}


// ==========================================================
// AMBULANCIA COMUNITARIA
// ==========================================================

// Otro escuchador.
//
// Solo responde cuando el incidente es una
// Emergencia o un Accidente.

class AmbulanciaComunitaria {

    public enviarEmergencia(alerta: AlertaVecinal): void {

        if (

            alerta.tipoIncidente === "Emergencia" ||

            alerta.tipoIncidente === "Accidente"

        ) {

            console.log(
                `🚑 Ambulancia Comunitaria: Unidad médica en camino a ${alerta.ubicacion}`
            );

        }

    }

}


// ==========================================================
// VECINOS VIGILANTES
// ==========================================================

// Este grupo responde a TODOS los incidentes.

class VecinosVigilantes {

    public activarVigilancia(alerta: AlertaVecinal): void {

        console.log(
            `🔦 Vecinos Vigilantes: Vecinos alertados en ${alerta.ubicacion} - Mantener vigilancia`
        );

    }

}


// ==========================================================
// CONSEJO DEL BARRIO
// ==========================================================

// El Consejo evalúa la urgencia del incidente.

class ConsejoBarrio {

    public evaluarIncidente(alerta: AlertaVecinal): void {

        if (

            alerta.urgencia === "Alta" ||

            alerta.urgencia === "Media"

        ) {

            console.log(
                "🏢 Consejo del Barrio: Convocando reunión de emergencia"
            );

        } else {

            console.log(
                "🏢 Consejo del Barrio: Registrando incidente para informe mensual"
            );

        }

    }

}


// ==========================================================
// CREAR OBJETOS
// ==========================================================

// Crear la Central Vecinal.

const central = new CentralVecinal();

// Crear la Patrulla Spider.

const patrullaSpider = new PatrullaSpider();

// Crear la Ambulancia.

const ambulancia = new AmbulanciaComunitaria();

// Crear Vecinos Vigilantes.

const vecinos = new VecinosVigilantes();

// Crear el Consejo del Barrio.

const consejo = new ConsejoBarrio();


// ==========================================================
// SUSCRIPCIÓN AL EVENTO
// ==========================================================

// Cuando ocurra una alerta vecinal,
// la Patrulla Spider reaccionará.

central.on(

    "alertaVecinal",

    (alerta: AlertaVecinal) => {

        patrullaSpider.movilizarEquipo(alerta);

    }

);


// ==========================================================
// SEGUNDO ESCUCHADOR
// ==========================================================

// Ambulancia Comunitaria.

central.on(

    "alertaVecinal",

    (alerta: AlertaVecinal) => {

        ambulancia.enviarEmergencia(alerta);

    }

);


// ==========================================================
// TERCER ESCUCHADOR
// ==========================================================

// Vecinos Vigilantes.

central.on(

    "alertaVecinal",

    (alerta: AlertaVecinal) => {

        vecinos.activarVigilancia(alerta);

    }

);


// ==========================================================
// CUARTO ESCUCHADOR
// ==========================================================

// Consejo del Barrio.

central.on(

    "alertaVecinal",

    (alerta: AlertaVecinal) => {

        consejo.evaluarIncidente(alerta);

    }

);


// ==========================================================
// PRUEBAS
// ==========================================================

// Incidente 1.

central.reportarIncidente(

    "Calle 23",
    "Sospechoso",
    "Hombre sospechoso merodeando las viviendas",
    "Alta"

);


// Incidente 2.

central.reportarIncidente(

    "Avenida 7",
    "Accidente",
    "Choque entre dos vehículos",
    "Media"

);


// Incidente 3.

central.reportarIncidente(

    "Parque Central",
    "Incidencia",
    "Basura acumulada cerca del parque",
    "Baja"

);