
// =====================================
// AUTOMEDIC - MÓDULO DE AUTORIZACIONES
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    configurarAutorizaciones();

});

// =====================================
// CONFIGURACIÓN INICIAL
// =====================================

function configurarAutorizaciones() {

    // Consultar usuario activo

    const sesion = obtenerDatos(
        STORAGE_KEYS.SESION,
        null
    );

    // Validar sesión

    if (!sesion || !sesion.id) {

        window.location.replace("../index.html");

        return;

    }

    const tarjetas = document.querySelectorAll(
        ".especialidad-card"
    );

    // Configurar selección de especialidades

    tarjetas.forEach(tarjeta => {

        tarjeta.addEventListener("click", function () {

            tarjetas.forEach(elemento => {

                elemento.classList.remove("seleccionada");

            });

            tarjeta.classList.add("seleccionada");

            const especialidad =
                tarjeta.dataset.especialidad;

            consultarAutorizaciones(
                especialidad,
                sesion.id
            );

        });

    });

}

// =====================================
// NORMALIZAR TEXTOS
// =====================================

function normalizarTexto(texto) {

    return String(texto ?? "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

}

// =====================================
// CONSULTAR AUTORIZACIONES
// =====================================

function consultarAutorizaciones(especialidad, usuarioId) {

    // Obtener las órdenes almacenadas

    const datos = obtenerDatos(
        STORAGE_KEYS.ORDENES,
        []
    );

    const ordenes = Array.isArray(datos)
        ? datos
        : [];

    // Filtrar por usuario y especialidad

    const autorizaciones = ordenes.filter(orden =>

        orden.usuarioId === usuarioId &&

        normalizarTexto(orden.especialidad) ===
        normalizarTexto(especialidad)

    );

    const seccionResultados =
        document.getElementById("seccionResultados");

    const tabla =
        document.getElementById("tablaAutorizaciones");

    // Limpiar resultados anteriores

    tabla.replaceChildren();

    // Validar si existen autorizaciones

    if (autorizaciones.length === 0) {

        seccionResultados.classList.add("d-none");

        mostrarMensajeInformativo(
            "No tienes autorizaciones registradas " +
            "para la especialidad de " +
            especialidad + "."
        );

        return;

    }

    // Mostrar resultados

    document.getElementById("tituloResultados").textContent =
        "Autorizaciones - " + especialidad;

    autorizaciones.forEach(orden => {

        const fila = document.createElement("tr");

        const medicamento = document.createElement("td");

        medicamento.textContent =
            orden.medicamento || "Sin información";

        const categoria = document.createElement("td");

        categoria.textContent =
            orden.especialidad || "Sin información";

        const fecha = document.createElement("td");

        fecha.textContent =
            orden.fechaSolicitud || "Sin información";

        const estado = document.createElement("td");

        estado.appendChild(
            crearEstadoAutorizacion(orden.estado)
        );

        fila.append(
            medicamento,
            categoria,
            fecha,
            estado
        );

        tabla.appendChild(fila);

    });

    // Habilitar sección de resultados

    seccionResultados.classList.remove("d-none");

    seccionResultados.scrollIntoView({

        behavior: "smooth",
        block: "start"

    });

}

// =====================================
// ESTADOS DE AUTORIZACIÓN
// =====================================

function crearEstadoAutorizacion(estado) {

    const etiqueta = document.createElement("span");

    const estadoNormalizado =
        normalizarTexto(estado);

    etiqueta.className = "badge";

    switch (estadoNormalizado) {

        case "aprobada":
        case "aprobado":

            etiqueta.classList.add("text-bg-success");
            etiqueta.textContent = "Aprobada";

            break;

        case "pendiente":

            etiqueta.classList.add("text-bg-warning");
            etiqueta.textContent = "Pendiente";

            break;

        case "rechazada":
        case "rechazado":

            etiqueta.classList.add("text-bg-danger");
            etiqueta.textContent = "Rechazada";

            break;

        default:

            etiqueta.classList.add("text-bg-secondary");

            etiqueta.textContent =
                estado || "Sin estado";

    }

    return etiqueta;

}

// =====================================
// MENSAJES INFORMATIVOS
// =====================================

function mostrarMensajeInformativo(mensaje) {

    document.getElementById(
        "mensajeInformacion"
    ).textContent = mensaje;

    const modal = bootstrap.Modal.getOrCreateInstance(

        document.getElementById("modalInformacion")

    );

    modal.show();

}
