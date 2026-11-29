// =====================================
// AUTOMEDIC - RADICACIÓN DE PQR
// Figura 14: formulario de PQR con anexos
// Figura 15: confirmación de radicación exitosa
// Depende de: js/storage.js
// =====================================

(function () {
    "use strict";

    const TIPOS_PERMITIDOS = ["application/pdf", "image/jpeg", "image/png"];
    const EXTENSIONES = /\.(pdf|jpe?g|png)$/i;
    const TAMANO_MAXIMO = 5 * 1024 * 1024; // 5 MB por archivo
    const MAXIMO_ANEXOS = 3;
    const MAXIMO_DESCRIPCION = 500;

    let sesion = null;
    let anexos = [];          // archivos elegidos (File)
    let alAceptarModal = null;
    let enviando = false;

    // ---------- Utilidades ----------

    function porId(id) {
        return document.getElementById(id);
    }

    function crear(etiqueta, clase, texto) {
        const elemento = document.createElement(etiqueta);
        if (clase) {
            elemento.className = clase;
        }
        if (texto !== undefined) {
            elemento.textContent = texto;
        }
        return elemento;
    }

    function sesionValida(datos) {
        return Boolean(
            datos &&
            typeof datos === "object" &&
            datos.id &&
            (!datos.estado || datos.estado === "ACTIVO")
        );
    }

    function leerPqr() {
        const datos = obtenerDatos(STORAGE_KEYS.PQR, []);
        return Array.isArray(datos) ? datos : [];
    }

    function fechaActual() {
        const hoy = new Date();
        const mes = String(hoy.getMonth() + 1).padStart(2, "0");
        const dia = String(hoy.getDate()).padStart(2, "0");
        return hoy.getFullYear() + "-" + mes + "-" + dia;
    }

    function generarId(lista) {
        let mayor = 0;

        lista.forEach(function (pqr) {
            const coincidencia = /^PQR-(\d+)$/.exec(pqr.id);
            if (coincidencia) {
                mayor = Math.max(mayor, Number(coincidencia[1]));
            }
        });

        return "PQR-" + String(mayor + 1).padStart(3, "0");
    }

    function formatearTamano(bytes) {
        if (bytes < 1024 * 1024) {
            return Math.max(1, Math.round(bytes / 1024)) + " KB";
        }
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    }

    function archivoPermitido(archivo) {
        return TIPOS_PERMITIDOS.indexOf(archivo.type) !== -1 || EXTENSIONES.test(archivo.name);
    }

    // ---------- Ventana de información ----------

    function abrirModal(texto, alAceptar) {
        alAceptarModal = alAceptar || null;
        porId("ordModalTexto").textContent = texto;
        porId("ordModal").hidden = false;
        porId("ordModalAceptar").focus();
    }

    function cerrarModal() {
        porId("ordModal").hidden = true;

        const accion = alAceptarModal;
        alAceptarModal = null;

        if (accion) {
            accion();
        }
    }

    // ---------- Errores de campo ----------

    function marcarCampo(idCampo, idError, mensaje) {
        const campo = porId(idCampo);
        const error = porId(idError);

        if (mensaje) {
            campo.setAttribute("aria-invalid", "true");
            campo.setAttribute("aria-describedby", idError);
            error.textContent = mensaje;
            error.hidden = false;
        } else {
            campo.removeAttribute("aria-invalid");
            campo.removeAttribute("aria-describedby");
            error.textContent = "";
            error.hidden = true;
        }
    }

    // ---------- Anexos (figura 14) ----------

    function alElegirAnexos(evento) {
        const elegidos = Array.from(evento.target.files || []);
        const mensajes = [];

        elegidos.forEach(function (archivo) {
            if (!archivoPermitido(archivo)) {
                mensajes.push(archivo.name + ": solo se permiten PDF, JPG o PNG.");
                return;
            }

            if (archivo.size > TAMANO_MAXIMO) {
                mensajes.push(archivo.name + ": supera el máximo de 5 MB.");
                return;
            }

            const repetido = anexos.some(function (existente) {
                return existente.name === archivo.name && existente.size === archivo.size;
            });

            if (repetido) {
                return;
            }

            if (anexos.length >= MAXIMO_ANEXOS) {
                mensajes.push("Solo puedes adjuntar hasta " + MAXIMO_ANEXOS + " anexos.");
                return;
            }

            anexos.push(archivo);
        });

        // Permite volver a elegir el mismo archivo después de quitarlo
        evento.target.value = "";

        const error = porId("pqrAnexoError");
        error.textContent = mensajes.join(" ");
        error.hidden = mensajes.length === 0;

        pintarAnexos();
    }

    function pintarAnexos() {
        const lista = porId("pqrAnexos");
        lista.replaceChildren();

        anexos.forEach(function (archivo, indice) {
            const item = crear("li", "ord-anexo");
            item.appendChild(crear("span", "", archivo.name + " (" + formatearTamano(archivo.size) + ")"));

            const quitar = crear("button", "ord-anexo-quitar", "Quitar");
            quitar.type = "button";
            quitar.setAttribute("aria-label", "Quitar el anexo " + archivo.name);
            quitar.addEventListener("click", function () {
                anexos.splice(indice, 1);
                pintarAnexos();
                porId("pqrAnexoError").hidden = true;
            });

            item.appendChild(quitar);
            lista.appendChild(item);
        });
    }

    function actualizarContador() {
        const largo = porId("pqrDescripcion").value.length;
        porId("pqrContador").textContent = largo + " / " + MAXIMO_DESCRIPCION;
    }

    // ---------- Radicación ----------

    function validar() {
        const tipo = porId("pqrTipo").value;
        const asunto = porId("pqrAsunto").value.trim();
        const descripcion = porId("pqrDescripcion").value.trim();

        const errores = {
            tipo: tipo ? "" : "Selecciona el tipo de solicitud.",
            asunto: asunto.length < 5 ? "Escribe un asunto de al menos 5 caracteres." : "",
            descripcion: descripcion.length < 20 ? "Describe tu solicitud con al menos 20 caracteres." : ""
        };

        marcarCampo("pqrTipo", "pqrTipoError", errores.tipo);
        marcarCampo("pqrAsunto", "pqrAsuntoError", errores.asunto);
        marcarCampo("pqrDescripcion", "pqrDescripcionError", errores.descripcion);

        const hayErrores = Object.keys(errores).some(function (clave) {
            return errores[clave] !== "";
        });

        if (hayErrores) {
            const primero = document.querySelector("#pqrFormulario [aria-invalid='true']");
            if (primero) {
                primero.focus();
            }
            return null;
        }

        return { tipo: tipo, asunto: asunto, descripcion: descripcion };
    }

    function radicar(evento) {
        evento.preventDefault();

        if (enviando) {
            return;
        }

        const datos = validar();

        if (!datos) {
            return;
        }

        enviando = true;

        const lista = leerPqr();
        const id = generarId(lista);

        // Solo se guardan los datos del anexo (nombre, tipo y tamaño), no el archivo
        lista.push({
            id: id,
            usuarioId: sesion.id,
            tipo: datos.tipo,
            asunto: datos.asunto,
            descripcion: datos.descripcion,
            anexos: anexos.map(function (archivo) {
                return {
                    nombre: archivo.name,
                    tipo: archivo.type,
                    tamano: archivo.size
                };
            }),
            fechaRadicacion: fechaActual(),
            estado: "RADICADA"
        });

        guardarDatos(STORAGE_KEYS.PQR, lista);

        // Figura 15: mensaje de radicación exitosa
        abrirModal(
            "Tu " + datos.tipo.toLowerCase() + " fue radicada exitosamente con el número " + id + ".\n\n" +
            "Recibirás la respuesta a través del correo electrónico o del número de celular proporcionado.\n\n" +
            "Gracias, Feliz día.",
            function () {
                window.location.href = "dashboard.html";
            }
        );
    }

    // ---------- Inicio ----------

    function iniciar() {
        sesion = obtenerDatos(STORAGE_KEYS.SESION, null);

        porId("ordVolver").addEventListener("click", function () {
            window.location.href = "dashboard.html";
        });

        if (!sesionValida(sesion)) {
            porId("pqrVista").hidden = true;
            porId("ordSinSesion").hidden = false;
            return;
        }

        porId("pqrFormulario").addEventListener("submit", radicar);
        porId("pqrAnexo").addEventListener("change", alElegirAnexos);
        porId("pqrDescripcion").addEventListener("input", actualizarContador);
        porId("ordModalAceptar").addEventListener("click", cerrarModal);

        document.addEventListener("keydown", function (evento) {
            if (evento.key === "Escape" && !porId("ordModal").hidden) {
                cerrarModal();
            }
        });

        [
            ["pqrTipo", "pqrTipoError"],
            ["pqrAsunto", "pqrAsuntoError"],
            ["pqrDescripcion", "pqrDescripcionError"]
        ].forEach(function (par) {
            const campo = porId(par[0]);
            const limpiar = function () {
                marcarCampo(par[0], par[1], "");
            };
            campo.addEventListener("input", limpiar);
            campo.addEventListener("change", limpiar);
        });

        actualizarContador();
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();
