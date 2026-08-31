//buscar elementos o componentes de html
const boton = document.getElementById("btnAgregar");
const cajaTexto = document.getElementById("txtNombre");
const etiqueta = document.getElementById("lblEstado");
const lista = document.getElementById("lista");
if (!boton || !cajaTexto || !etiqueta || !lista) {
    throw new Error("No se encontraron los elementos HTML necesarios.");
}
//Registro de los eventos
boton.addEventListener("click", AgregarNombre);
function AgregarNombre() {
    //Verificar si hay un nombre
    if (cajaTexto.value.trim() === "") {
        alert("Debe de escribir un Nombre");
        return;
    }
    //cambiar estado de etiqueta
    etiqueta.textContent = "Ultimo registro: " + cajaTexto.value;
    //crear un elemento de lista
    const elemento = document.createElement("li");
    //agregar texto a los elementos 
    elemento.textContent = cajaTexto.value;
    //insertar elemento en la lista
    lista.appendChild(elemento);
    //limpiar texto
    cajaTexto.value = "";
    //colocar nuevamente el cursor en la caja de texto 
    cajaTexto.focus();
}
export {};
//# sourceMappingURL=script.js.map