
// =====================================
// AUTOMEDIC - RECUPERACIÓN DE CONTRASEÑA
// =====================================

// Clave temporal de recuperación

const RECUPERACION_KEY = "automedic_recuperacion";

// =====================================
// INICIALIZACIÓN
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    configurarRecuperacion();
    configurarNuevaPassword();

});

// =====================================
// SOLICITAR CÓDIGO DE RECUPERACIÓN
// =====================================

function configurarRecuperacion() {

    const formulario =
        document.getElementById("solicitarCodigoForm");

    if (!formulario) {
        return;
    }

    // Limpiar recuperaciones anteriores

    sessionStorage.removeItem(RECUPERACION_KEY);

    formulario.addEventListener("submit", function (event) {

        event.preventDefault();

        const tipoDocumento =
            document.getElementById("tipoDocumento").value;

        const documento =
            document.getElementById("documento")
                .value.trim().toUpperCase();

        const mensajeError =
            document.getElementById("recuperacionError");

        mensajeError.classList.add("d-none");

        // Consultar usuarios registrados

        const usuarios = obtenerDatos(
            STORAGE_KEYS.USUARIOS,
            []
        );

        const usuario = usuarios.find(item =>

            item.tipoDocumento === tipoDocumento &&
            item.documento === documento &&
            item.estado === "ACTIVO"

        );

        // Validar existencia del usuario

        if (!usuario) {

            mensajeError.textContent =
                "No encontramos una cuenta registrada " +
                "con este documento.";

            mensajeError.classList.remove("d-none");

            return;

        }

        // Generar código de verificación

        generarCodigoRecuperacion(usuario);

        // Mostrar sección de verificación

        formulario.classList.add("d-none");

        document.getElementById("seccionCodigo")
            .classList.remove("d-none");

    });

    // Configurar formulario de verificación

    document.getElementById("verificarCodigoForm")
        .addEventListener("submit", function (event) {

            event.preventDefault();

            verificarCodigoRecuperacion();

        });

    // Reenviar código desde la pantalla

    document.getElementById("reenviarCodigo")
        .addEventListener("click", reenviarCodigoRecuperacion);

    // Reenviar código desde el modal

    document.getElementById("reenviarDesdeModal")
        .addEventListener("click", function () {

            const modal = bootstrap.Modal.getOrCreateInstance(

                document.getElementById("modalCodigoError")

            );

            modal.hide();

            reenviarCodigoRecuperacion();

        });

}

// =====================================
// GENERAR CÓDIGO DE SEIS DÍGITOS
// =====================================

function generarCodigoRecuperacion(usuario) {

    // Generar número aleatorio para demostración

    const valores = new Uint32Array(1);

    crypto.getRandomValues(valores);

    const codigo = String(
        100000 + valores[0] % 900000
    );

    // Datos temporales de recuperación

    const recuperacion = {

        usuarioId: usuario.id,

        codigo: codigo,

        fechaExpiracion: Date.now() + 5 * 60 * 1000,

        verificado: false

    };

    sessionStorage.setItem(

        RECUPERACION_KEY,

        JSON.stringify(recuperacion)

    );

    // Ocultar parte del número de celular

    const ultimosDigitos =
        String(usuario.celular || "").slice(-4);

    document.getElementById("mensajeEnvioCodigo")
        .textContent =

        "Simulamos el envío de un código de verificación " +
        "al número de celular terminado en " +
        ultimosDigitos + ".";

    // Mostrar código para pruebas académicas

    document.getElementById("codigoGenerado")
        .textContent = codigo;

    // Limpiar campo de verificación

    document.getElementById("codigoVerificacion")
        .value = "";

}

// =====================================
// CONSULTAR RECUPERACIÓN TEMPORAL
// =====================================

function obtenerRecuperacion() {

    try {

        const datos = sessionStorage.getItem(
            RECUPERACION_KEY
        );

        return datos ? JSON.parse(datos) : null;

    } catch (error) {

        console.error(
            "Error consultando recuperación:",
            error
        );

        return null;

    }

}

// =====================================
// VALIDAR CÓDIGO
// =====================================

function verificarCodigoRecuperacion() {

    const codigoIngresado =
        document.getElementById("codigoVerificacion")
            .value.trim();

    const recuperacion = obtenerRecuperacion();

    // Validar solicitud de recuperación

    if (!recuperacion || recuperacion.verificado) {

        mostrarErrorCodigo(

            "No existe una solicitud de recuperación válida."

        );

        return;

    }

    // Validar tiempo de expiración

    if (Date.now() >= recuperacion.fechaExpiracion) {

        mostrarErrorCodigo(

            "El código ha expirado. Solicita uno nuevo."

        );

        return;

    }

    // Validar código incorrecto

    if (codigoIngresado !== recuperacion.codigo) {

        mostrarErrorCodigo(

            "El código ingresado no corresponde al generado."

        );

        return;

    }

    // Marcar recuperación como verificada

    recuperacion.verificado = true;

    // El código ya no puede utilizarse nuevamente

    recuperacion.codigo = null;

    // Tiempo para establecer nueva contraseña

    recuperacion.fechaExpiracion =
        Date.now() + 5 * 60 * 1000;

    sessionStorage.setItem(

        RECUPERACION_KEY,

        JSON.stringify(recuperacion)

    );

    // Redireccionar

    window.location.href = "nueva-contrasena.html";

}

// =====================================
// MOSTRAR ERROR DE VERIFICACIÓN
// =====================================

function mostrarErrorCodigo(mensaje) {

    document.getElementById("mensajeCodigoError")
        .textContent = mensaje;

    const modal = bootstrap.Modal.getOrCreateInstance(

        document.getElementById("modalCodigoError")

    );

    modal.show();

}

// =====================================
// REENVIAR CÓDIGO
// =====================================

function reenviarCodigoRecuperacion() {

    const recuperacion = obtenerRecuperacion();

    if (!recuperacion || recuperacion.verificado) {

        window.location.reload();

        return;

    }

    const usuarios = obtenerDatos(

        STORAGE_KEYS.USUARIOS,

        []

    );

    const usuario = usuarios.find(item =>

        item.id === recuperacion.usuarioId &&
        item.estado === "ACTIVO"

    );

    if (!usuario) {

        window.location.reload();

        return;

    }

    // Generar un nuevo código

    generarCodigoRecuperacion(usuario);

}

// =====================================
// CONFIGURAR NUEVA CONTRASEÑA
// =====================================

function configurarNuevaPassword() {

    const formulario =
        document.getElementById("nuevaPasswordForm");

    if (!formulario) {
        return;
    }

    const recuperacion = obtenerRecuperacion();

    // Impedir acceso directo sin verificar código

    if (

        !recuperacion ||

        !recuperacion.verificado ||

        Date.now() >= recuperacion.fechaExpiracion

    ) {

        window.location.replace("recuperacion.html");

        return;

    }

    formulario.addEventListener("submit", async function (event) {

        event.preventDefault();

        const password =
            document.getElementById("password").value;

        const confirmarPassword =
            document.getElementById("confirmarPassword").value;

        const mensajeError =
            document.getElementById("nuevaPasswordError");

        mensajeError.classList.add("d-none");

        // Consultar nuevamente la recuperación

        const recuperacionActual = obtenerRecuperacion();

        if (

            !recuperacionActual ||

            !recuperacionActual.verificado ||

            Date.now() >= recuperacionActual.fechaExpiracion

        ) {

            window.location.replace("recuperacion.html");

            return;

        }

        // Validar longitud

        if (password.length < 8) {

            mensajeError.textContent =
                "La contraseña debe tener mínimo 8 caracteres.";

            mensajeError.classList.remove("d-none");

            return;

        }

        // Validar coincidencia

        if (password !== confirmarPassword) {

            mensajeError.textContent =
                "Las contraseñas no coinciden.";

            mensajeError.classList.remove("d-none");

            return;

        }

        const botonGuardar = formulario.querySelector(
            'button[type="submit"]'
        );

        botonGuardar.disabled = true;

        try {

            // Obtener usuarios registrados

            const usuarios = obtenerDatos(

                STORAGE_KEYS.USUARIOS,

                []

            );

            const indiceUsuario = usuarios.findIndex(item =>

                item.id === recuperacionActual.usuarioId &&
                item.estado === "ACTIVO"

            );

            if (indiceUsuario === -1) {

                throw new Error("Usuario no encontrado.");

            }

            // Generar hash de la nueva contraseña
            // Reutilizar función de usuarios.js

            const nuevoHash =
                await generarHashPassword(password);

            // Actualizar contraseña

            usuarios[indiceUsuario].passwordHash =
                nuevoHash;

            usuarios[indiceUsuario].fechaActualizacion =
                new Date().toISOString();

            guardarDatos(

                STORAGE_KEYS.USUARIOS,

                usuarios

            );

            // Eliminar datos temporales

            sessionStorage.removeItem(RECUPERACION_KEY);

            // Cerrar sesión anterior si existe

            eliminarDatos(STORAGE_KEYS.SESION);

            // Limpiar y ocultar formulario

            formulario.reset();

            formulario.classList.add("d-none");

            // Mostrar confirmación

            document.getElementById("passwordActualizada")
                .classList.remove("d-none");

            console.log(
                "Contraseña actualizada correctamente"
            );

        } catch (error) {

            console.error(
                "Error actualizando contraseña:",
                error
            );

            mensajeError.textContent =
                "No fue posible actualizar la contraseña.";

            mensajeError.classList.remove("d-none");

        } finally {

            botonGuardar.disabled = false;

        }

    });

}
