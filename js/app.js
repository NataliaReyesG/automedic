
// =====================================
// AUTOMEDIC - CONFIGURACIÓN PRINCIPAL
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    console.log("AutoMedic iniciado correctamente");

    const botonPrueba = document.getElementById("btnPrueba");

    if (botonPrueba) {
        botonPrueba.addEventListener("click", function () {
            alert("¡Bienvenido a AutoMedic!");
        });
    }

});
