"use strict";
// console.log("1. Inicio del programa");
// setTimeout(() => {
//     console.log("2. Procesando datos...");
// }, 9000);
// console.log("3. Finalizando el programa");
console.log("Hola desde TypeScript");
// const boton = document.getElementById("miBoton");
// if (boton) {
//     boton.addEventListener("click", () => {
//         console.log("¡Botón presionado!");
//         document.body.style.backgroundColor = "lightblue";
//     });
// }
//crear una condicion si es mayor de de 18 anos con operador ternario
const edad = 10;
const resultado = (edad >= 18) ? "Eres mayor de edad" : "Eres menor de edad";
console.log(resultado);
//arreglos
let materias = ["POE", "GSW", "Estructuras de datos", "Mate"];
console.log(materias);
//como imprimir uno por uno
materias.forEach((materia) => {
    console.log("La materia es: " + materia);
});
//imprimir  el arreglo solo cnn comas
console.log(materias.join(", "));
let NAlumno = {
    nombre: "Juan",
    edad: 20,
    activo: true
};
console.log(NAlumno);
//# sourceMappingURL=practica.js.map