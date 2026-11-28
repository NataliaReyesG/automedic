
// =====================================
// AUTOMEDIC - MÓDULO DE USUARIOS
// =====================================

// Usuario ficticio para demostración

const USUARIO_DEMO = {
    id: "USR-001",
    nombre: "Usuario de demostración",
    tipoDocumento: "CC",
    documento: "1234567890",
    password: "Demo1234",
    direccion: "Dirección de ejemplo",
    ciudad: "Bogotá",
    celular: "3000000000",
    estado: "ACTIVO"
};

document.addEventListener("DOMContentLoaded", function () {

    configurarLogin();
    configurarVisibilidadPassword();
    configurarDashboard();

});

// =====================================
// INICIO DE SESIÓN
// =====================================

function configurarLogin() {

    const formulario = document.getElementById("loginForm");

    if (!formulario) {
        return;
    }

    formulario.addEventListener("submit", function (event) {

        event.preventDefault();

        const tipoDocumento = document
            .getElementById("tipoDocumento").value;

        const documento = document
            .getElementById("documento").value.trim();

        const password = document
            .getElementById("password").value;

        const mensajeError = document
            .getElementById("loginError");

        mensajeError.classList.add("d-none");

        // Validar credenciales de demostración

        const credencialesValidas =
            tipoDocumento === USUARIO_DEMO.tipoDocumento &&
            documento === USUARIO_DEMO.documento &&
            password === USUARIO_DEMO.password;

        if (!credencialesValidas) {

            mensajeError.textContent =
                "El documento o la contraseña son incorrectos.";

            mensajeError.classList.remove("d-none");

            return;

        }

        // Guardar únicamente los datos de sesión
        // No guardar la contraseña

        const sesion = {
            id: USUARIO_DEMO.id,
            nombre: USUARIO_DEMO.nombre,
            tipoDocumento: USUARIO_DEMO.tipoDocumento,
            documento: USUARIO_DEMO.documento,
            direccion: USUARIO_DEMO.direccion,
            ciudad: USUARIO_DEMO.ciudad,
            celular: USUARIO_DEMO.celular,
            estado: USUARIO_DEMO.estado
        };

        guardarDatos(STORAGE_KEYS.SESION, sesion);

        // Redireccionar al dashboard

        window.location.href = "pages/dashboard.html";

    });

}

// =====================================
// MOSTRAR U OCULTAR CONTRASEÑA
// =====================================

function configurarVisibilidadPassword() {

    const boton = document.getElementById("togglePassword");
    const password = document.getElementById("password");

    if (!boton || !password) {
        return;
    }

    boton.addEventListener("click", function () {

        const mostrar = password.type === "password";

        password.type = mostrar ? "text" : "password";

        const icono = boton.querySelector("i");

        icono.classList.toggle("bi-eye", !mostrar);
        icono.classList.toggle("bi-eye-slash", mostrar);

        boton.setAttribute(
            "aria-label",
            mostrar ? "Ocultar contraseña" : "Mostrar contraseña"
        );

        boton.setAttribute(
            "aria-pressed",
            String(mostrar)
        );

    });

}

// =====================================
// SESIÓN Y DASHBOARD
// =====================================

function configurarDashboard() {

    const nombreUsuario = document.getElementById("nombreUsuario");

    if (!nombreUsuario) {
        return;
    }

    const sesion = obtenerDatos(
        STORAGE_KEYS.SESION,
        null
    );

    if (!sesion) {

        window.location.replace("../index.html");

        return;

    }

    nombreUsuario.textContent = sesion.nombre;

    const botonCerrarSesion =
        document.getElementById("cerrarSesion");

    if (botonCerrarSesion) {

        botonCerrarSesion.addEventListener("click", function () {

            eliminarDatos(STORAGE_KEYS.SESION);

            window.location.replace("../index.html");

        });

    }

}
