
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

// =====================================
// INICIALIZACIÓN
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    configurarLogin();
    configurarVisibilidadPassword();
    configurarDashboard();
    configurarRegistro();
    configurarPerfil();

});

// =====================================
// INICIO DE SESIÓN
// =====================================

function configurarLogin() {

    const formulario = document.getElementById("loginForm");

    if (!formulario) {
        return;
    }

    formulario.addEventListener("submit", async function (event) {

        event.preventDefault();

        const tipoDocumento =
            document.getElementById("tipoDocumento").value;

        const documento =
            document.getElementById("documento")
                .value.trim().toUpperCase();

        const password =
            document.getElementById("password").value;

        const mensajeError =
            document.getElementById("loginError");

        mensajeError.classList.add("d-none");

        try {

            const usuarios = obtenerDatos(
                STORAGE_KEYS.USUARIOS,
                []
            );

            let usuarioEncontrado = null;

            // Validar usuario de demostración

            if (
                tipoDocumento === USUARIO_DEMO.tipoDocumento &&
                documento === USUARIO_DEMO.documento &&
                password === USUARIO_DEMO.password
            ) {

                usuarioEncontrado = USUARIO_DEMO;

            } else {

                // Validar usuarios registrados

                const passwordHash =
                    await generarHashPassword(password);

                usuarioEncontrado = usuarios.find(usuario =>

                    usuario.tipoDocumento === tipoDocumento &&
                    usuario.documento === documento &&
                    usuario.passwordHash === passwordHash

                );

            }

            // Validar credenciales

            if (!usuarioEncontrado) {

                mensajeError.textContent =
                    "El documento o la contraseña son incorrectos.";

                mensajeError.classList.remove("d-none");

                return;

            }

            // Validar estado del usuario

            if (usuarioEncontrado.estado !== "ACTIVO") {

                mensajeError.textContent =
                    "Tu cuenta no se encuentra activa.";

                mensajeError.classList.remove("d-none");

                return;

            }

            // Crear sesión sin guardar credenciales

            const sesion = {

                id: usuarioEncontrado.id,
                nombre: usuarioEncontrado.nombre,
                tipoDocumento: usuarioEncontrado.tipoDocumento,
                documento: usuarioEncontrado.documento,
                direccion: usuarioEncontrado.direccion,
                ciudad: usuarioEncontrado.ciudad,
                celular: usuarioEncontrado.celular,
                estado: usuarioEncontrado.estado

            };

            guardarDatos(
                STORAGE_KEYS.SESION,
                sesion
            );

            console.log("Inicio de sesión exitoso");

            // Redireccionar al dashboard

            window.location.href = "pages/dashboard.html";

        } catch (error) {

            console.error(
                "Error en el inicio de sesión:",
                error
            );

            mensajeError.textContent =
                "No fue posible iniciar sesión.";

            mensajeError.classList.remove("d-none");

        }

    });

}

// =====================================
// MOSTRAR U OCULTAR CONTRASEÑA
// =====================================

function configurarVisibilidadPassword() {

    const boton =
        document.getElementById("togglePassword");

    const password =
        document.getElementById("password");

    if (!boton || !password) {
        return;
    }

    boton.addEventListener("click", function () {

        const mostrar = password.type === "password";

        password.type = mostrar ? "text" : "password";

        const icono = boton.querySelector("i");

        if (icono) {

            icono.classList.toggle(
                "bi-eye",
                !mostrar
            );

            icono.classList.toggle(
                "bi-eye-slash",
                mostrar
            );

        }

        boton.setAttribute(
            "aria-label",
            mostrar
                ? "Ocultar contraseña"
                : "Mostrar contraseña"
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

    const nombreUsuario =
        document.getElementById("nombreUsuario");

    if (!nombreUsuario) {
        return;
    }

    const sesion = obtenerDatos(
        STORAGE_KEYS.SESION,
        null
    );

    // Validar que exista una sesión activa

    if (!sesion) {

        window.location.replace("../index.html");

        return;

    }

    // Mostrar nombre del usuario

    nombreUsuario.textContent = sesion.nombre;

    const botonCerrarSesion =
        document.getElementById("cerrarSesion");

    if (botonCerrarSesion) {

        botonCerrarSesion.addEventListener(
            "click",
            function () {

                eliminarDatos(STORAGE_KEYS.SESION);

                window.location.replace("../index.html");

            }
        );

    }

}

// =====================================
// GENERAR HASH DE CONTRASEÑA DEMO
// =====================================

async function generarHashPassword(password) {

    if (!window.crypto || !window.crypto.subtle) {

        throw new Error(
            "Web Crypto no está disponible. Utiliza Live Server o HTTPS."
        );

    }

    const datos = new TextEncoder().encode(password);

    const hash = await crypto.subtle.digest(
        "SHA-256",
        datos
    );

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");

}

// =====================================
// REGISTRO DE USUARIOS
// =====================================

function configurarRegistro() {

    const formulario =
        document.getElementById("registroForm");

    if (!formulario) {
        return;
    }

    formulario.addEventListener("submit", async function (event) {

        event.preventDefault();

        const nombre =
            document.getElementById("nombre").value.trim();

        const tipoDocumento =
            document.getElementById("tipoDocumento").value;

        const documento =
            document.getElementById("documento")
                .value.trim().toUpperCase();

        const direccion =
            document.getElementById("direccion").value.trim();

        const ciudad =
            document.getElementById("ciudad").value;

        const celular =
            document.getElementById("celular").value.trim();

        const password =
            document.getElementById("password").value;

        const confirmarPassword =
            document.getElementById("confirmarPassword").value;

        const mensajeError =
            document.getElementById("registroError");

        mensajeError.classList.add("d-none");

        // Validar campos obligatorios

        if (
            !nombre ||
            !tipoDocumento ||
            !documento ||
            !direccion ||
            !ciudad ||
            !celular ||
            !password ||
            !confirmarPassword
        ) {

            mensajeError.textContent =
                "Completa todos los campos obligatorios.";

            mensajeError.classList.remove("d-none");

            return;

        }

        // Validar número de celular

        if (!/^[0-9]{10}$/.test(celular)) {

            mensajeError.textContent =
                "El número de celular debe tener 10 dígitos.";

            mensajeError.classList.remove("d-none");

            return;

        }

        // Validar longitud de contraseña

        if (password.length < 8) {

            mensajeError.textContent =
                "La contraseña debe tener mínimo 8 caracteres.";

            mensajeError.classList.remove("d-none");

            return;

        }

        // Validar coincidencia de contraseñas

        if (password !== confirmarPassword) {

            mensajeError.textContent =
                "Las contraseñas no coinciden.";

            mensajeError.classList.remove("d-none");

            return;

        }

        try {

            // Consultar usuarios existentes

            const usuarios = obtenerDatos(
                STORAGE_KEYS.USUARIOS,
                []
            );

            // Validar usuarios duplicados

            const usuarioExiste = usuarios.some(usuario =>

                usuario.tipoDocumento === tipoDocumento &&
                usuario.documento === documento

            );

            const esUsuarioDemo =

                tipoDocumento === USUARIO_DEMO.tipoDocumento &&
                documento === USUARIO_DEMO.documento;

            if (usuarioExiste || esUsuarioDemo) {

                mensajeError.textContent =
                    "Ya existe un usuario con este documento.";

                mensajeError.classList.remove("d-none");

                return;

            }

            // Generar hash de contraseña

            const passwordHash =
                await generarHashPassword(password);

            // Crear nuevo usuario

            const nuevoUsuario = {

                id: "USR-" + crypto.randomUUID(),
                nombre: nombre,
                tipoDocumento: tipoDocumento,
                documento: documento,
                direccion: direccion,
                ciudad: ciudad,
                celular: celular,
                passwordHash: passwordHash,
                estado: "ACTIVO",
                fechaRegistro: new Date().toISOString()

            };

            // Agregar usuario al arreglo

            usuarios.push(nuevoUsuario);

            // Guardar usuarios en LocalStorage

            guardarDatos(
                STORAGE_KEYS.USUARIOS,
                usuarios
            );

            // Identificar el usuario recién registrado

            sessionStorage.setItem(
                "automedic_registro_reciente",
                nuevoUsuario.id
            );

            console.log("Usuario registrado correctamente");

            // Mostrar confirmación de registro

            window.location.href = "perfil.html";

        } catch (error) {

            console.error(
                "Error durante el registro:",
                error
            );

            mensajeError.textContent =
                "No fue posible completar el registro.";

            mensajeError.classList.remove("d-none");

        }

    });

}

// =====================================
// PERFIL Y CONFIRMACIÓN DE REGISTRO
// =====================================

function configurarPerfil() {

    const nombrePerfil =
        document.getElementById("nombrePerfil");

    if (!nombrePerfil) {
        return;
    }

    // Consultar usuario recién registrado

    const usuarioId = sessionStorage.getItem(
        "automedic_registro_reciente"
    );

    const usuarios = obtenerDatos(
        STORAGE_KEYS.USUARIOS,
        []
    );

    const usuario = usuarios.find(
        item => item.id === usuarioId
    );

    // Validar que exista el usuario

    if (!usuario) {

        window.location.replace("registro.html");

        return;

    }

    // Mostrar nombre

    nombrePerfil.textContent = usuario.nombre;

    // Mostrar estado

    const estadoPerfil =
        document.getElementById("estadoPerfil");

    if (estadoPerfil) {

        estadoPerfil.textContent =
            usuario.estado === "ACTIVO"
                ? "Activo"
                : "Inactivo";

    }

    // Configurar botón para regresar al login

    const botonIniciarSesion =
        document.getElementById("irLogin");

    if (botonIniciarSesion) {

        botonIniciarSesion.addEventListener(
            "click",
            function () {

                sessionStorage.removeItem(
                    "automedic_registro_reciente"
                );

                window.location.href = "../index.html";

            }
        );

    }

}
