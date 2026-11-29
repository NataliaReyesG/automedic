// =====================================
// AUTOMEDIC - PROGRAMACIÓN DE ENTREGAS
// Figura 10: consulta de medicamentos aprobados
// Figura 11: confirmación de datos (dirección, fecha y destinatario)
// Después continúa en confirmar-entrega.html (figura 12).
// Depende de: js/storage.js
// =====================================

(function () {
    "use strict";

    const ESPECIALIDADES = [
        "Medicina general",
        "Cardiología",
        "Oftalmología",
        "Planificación",
        "Oncología",
        "Optometría"
    ];

    // Clave temporal (solo mientras dura la pestaña) para pasar los datos a la figura 12.
    // No toca js/storage.js ni las claves de STORAGE_KEYS.
    const CLAVE_BORRADOR = "automedic_entrega_borrador";

    const DIAS_MAXIMOS = 30;

    // Íconos de las especialidades (mismos de ordenes.js)
    function dibujo(contenido) {
        return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" ' +
            'stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">' +
            contenido + "</svg>";
    }

    const CORAZON = "M24 40C12 31 6 24 6 17C6 11.5 10.2 8 15 8C19 8 22.3 10.3 24 13.5" +
        "C25.7 10.3 29 8 33 8C37.8 8 42 11.5 42 17C42 24 36 31 24 40Z";

    const ICONOS = {
        "Medicina general": dibujo('<path d="' + CORAZON + '"/><polyline points="12,23 19,23 22,17 26,29 29,23 36,23"/>'),
        "Cardiología": dibujo('<path d="' + CORAZON + '"/>'),
        "Oftalmología": dibujo(
            '<path d="M4 24C10 14 17 10 24 10C31 10 38 14 44 24C38 34 31 38 24 38C17 38 10 34 4 24Z"/>' +
            '<circle cx="24" cy="24" r="7"/>'
        ),
        "Planificación": dibujo(
            '<rect x="7" y="10" width="34" height="31" rx="4"/>' +
            '<line x1="7" y1="18" x2="41" y2="18"/>' +
            '<line x1="16" y1="6" x2="16" y2="13"/><line x1="32" y1="6" x2="32" y2="13"/>' +
            '<path d="M24 36C18 32 16 29 16 26.5C16 24.5 17.5 23.5 19 23.5C21 23.5 23 24.5 24 26.5' +
            'C25 24.5 27 23.5 29 23.5C30.5 23.5 32 24.5 32 26.5C32 29 30 32 24 36Z" fill="currentColor"/>'
        ),
        "Oncología": dibujo(
            '<path d="M24 8C18 8 15 12 16 17C17 23 27 31 31 41"/>' +
            '<path d="M24 8C30 8 33 12 32 17C31 23 21 31 17 41"/>'
        ),
        "Optometría": dibujo(
            '<circle cx="14" cy="27" r="7"/><circle cx="34" cy="27" r="7"/>' +
            '<path d="M21 26C22.5 24 25.5 24 27 26"/>' +
            '<line x1="7" y1="26" x2="4" y2="22"/><line x1="41" y1="26" x2="44" y2="22"/>'
        )
    };

    const VISTAS = {
        especialidades: "entVistaEspecialidades",
        medicamentos: "entVistaMedicamentos",
        datos: "entVistaDatos"
    };

    let sesion = null;
    let usuario = null;
    let especialidadActual = "";
    let seleccionadas = new Set();
    let alAceptarModal = null;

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

    function normalizar(texto) {
        return String(texto ?? "")
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    function leerLista(clave) {
        const datos = obtenerDatos(clave, []);
        return Array.isArray(datos) ? datos : [];
    }

    function aTextoFecha(fecha) {
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const dia = String(fecha.getDate()).padStart(2, "0");
        return fecha.getFullYear() + "-" + mes + "-" + dia;
    }

    function sumarDias(dias) {
        const fecha = new Date();
        fecha.setDate(fecha.getDate() + dias);
        return aTextoFecha(fecha);
    }

    // Órdenes del usuario ya incluidas en una entrega activa
    function ordenesProgramadas() {
        const ids = new Set();

        leerLista(STORAGE_KEYS.ENTREGAS).forEach(function (entrega) {
            if (entrega.usuarioId === sesion.id &&
                normalizar(entrega.estado) !== "cancelada" &&
                Array.isArray(entrega.ordenIds)) {
                entrega.ordenIds.forEach(function (id) {
                    ids.add(id);
                });
            }
        });

        return ids;
    }

    // Medicamentos aprobados, de la especialidad indicada, que aún no tienen entrega
    function aprobadosDe(especialidad) {
        const programadas = ordenesProgramadas();

        return leerLista(STORAGE_KEYS.ORDENES).filter(function (orden) {
            const estado = normalizar(orden.estado);

            return orden.usuarioId === sesion.id &&
                normalizar(orden.especialidad) === normalizar(especialidad) &&
                (estado === "aprobada" || estado === "aprobado") &&
                !programadas.has(orden.id);
        });
    }

    function leerBorrador() {
        try {
            const texto = sessionStorage.getItem(CLAVE_BORRADOR);
            return texto ? JSON.parse(texto) : null;
        } catch (error) {
            return null;
        }
    }

    function guardarBorrador(borrador) {
        try {
            sessionStorage.setItem(CLAVE_BORRADOR, JSON.stringify(borrador));
            return true;
        } catch (error) {
            return false;
        }
    }

    // ---------- Vistas ----------

    function mostrarVista(nombre) {
        Object.keys(VISTAS).forEach(function (clave) {
            porId(VISTAS[clave]).hidden = clave !== nombre;
        });

        porId("ordApp").dataset.vista = nombre;

        const banda = porId("ordBanda");

        if (nombre === "especialidades") {
            banda.textContent = "";
            banda.hidden = true;
        } else {
            banda.textContent = especialidadActual;
            banda.hidden = false;
        }

        window.scrollTo(0, 0);
    }

    function volver() {
        const vista = porId("ordApp").dataset.vista;

        if (vista === "datos") {
            mostrarVista("medicamentos");
        } else if (vista === "medicamentos") {
            mostrarVista("especialidades");
        } else {
            window.location.href = "dashboard.html";
        }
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

    // ---------- Figura 10: especialidades y medicamentos aprobados ----------

    function pintarEspecialidades() {
        const rejilla = porId("entEspecialidades");
        rejilla.replaceChildren();

        ESPECIALIDADES.forEach(function (nombre) {
            const cantidad = aprobadosDe(nombre).length;

            const tarjeta = crear("button", "ord-tarjeta");
            tarjeta.type = "button";

            const icono = crear("span", "ord-icono");
            icono.setAttribute("aria-hidden", "true");
            icono.innerHTML = ICONOS[nombre] || "";

            tarjeta.appendChild(icono);
            tarjeta.appendChild(crear("span", "ord-tarjeta-texto", nombre));
            tarjeta.appendChild(crear(
                "span",
                "ord-tarjeta-nota",
                cantidad === 1 ? "1 aprobado" : cantidad + " aprobados"
            ));

            tarjeta.addEventListener("click", function () {
                elegirEspecialidad(nombre);
            });

            rejilla.appendChild(tarjeta);
        });
    }

    function elegirEspecialidad(nombre) {
        const lista = aprobadosDe(nombre);

        if (lista.length === 0) {
            abrirModal(
                "No tienes medicamentos aprobados pendientes de entrega para la especialidad de " +
                nombre + ".\n\nGracias, Feliz día."
            );
            return;
        }

        especialidadActual = nombre;
        seleccionadas = new Set();
        pintarMedicamentos(lista);
        mostrarVista("medicamentos");
    }

    function pintarMedicamentos(lista) {
        const contenedor = porId("entMedicamentos");
        contenedor.replaceChildren();
        ocultarError("entMedicamentosError");

        lista.forEach(function (orden) {
            const etiqueta = crear("label", "ord-opcion");

            const casilla = document.createElement("input");
            casilla.type = "checkbox";
            casilla.value = orden.id;
            casilla.checked = seleccionadas.has(orden.id);
            casilla.addEventListener("change", function () {
                if (casilla.checked) {
                    seleccionadas.add(orden.id);
                } else {
                    seleccionadas.delete(orden.id);
                }
                actualizarContinuar();
            });

            const texto = crear("span");
            texto.appendChild(crear("span", "ord-opcion-nombre", orden.medicamento || "Medicamento"));

            const detalle = [];
            if (orden.cantidad) {
                detalle.push("Cantidad: " + orden.cantidad);
            }
            if (orden.observaciones) {
                detalle.push(orden.observaciones);
            }
            if (detalle.length > 0) {
                texto.appendChild(crear("span", "ord-opcion-detalle", detalle.join(" · ")));
            }

            etiqueta.appendChild(casilla);
            etiqueta.appendChild(texto);
            contenedor.appendChild(etiqueta);
        });

        actualizarContinuar();
    }

    function actualizarContinuar() {
        porId("entContinuar").disabled = seleccionadas.size === 0;
    }

    function irADatos() {
        if (seleccionadas.size === 0) {
            mostrarError("entMedicamentosError", "Selecciona al menos un medicamento.");
            return;
        }

        prellenarDatos(leerBorrador());
        mostrarVista("datos");
        porId("entDestinatario").focus();
    }

    // ---------- Figura 11: confirmación de datos ----------

    function prellenarDatos(borrador) {
        const datos = borrador || {};
        const fecha = porId("entFecha");

        porId("entDestinatario").value = datos.destinatario || (usuario && usuario.nombre) || "";
        porId("entDireccion").value = datos.direccion || (usuario && usuario.direccion) || "";
        porId("entCiudad").value = datos.ciudad || (usuario && usuario.ciudad) || "";
        porId("entCelular").value = datos.celular || (usuario && usuario.celular) || "";

        fecha.min = sumarDias(1);
        fecha.max = sumarDias(DIAS_MAXIMOS);
        fecha.value = datos.fechaEntrega || "";

        limpiarErroresDatos();
    }

    function mostrarError(id, mensaje) {
        const elemento = porId(id);
        elemento.textContent = mensaje;
        elemento.hidden = false;
    }

    function ocultarError(id) {
        const elemento = porId(id);
        elemento.textContent = "";
        elemento.hidden = true;
    }

    function marcarCampo(idCampo, idError, mensaje) {
        const campo = porId(idCampo);

        if (mensaje) {
            campo.setAttribute("aria-invalid", "true");
            campo.setAttribute("aria-describedby", idError);
            mostrarError(idError, mensaje);
        } else {
            campo.removeAttribute("aria-invalid");
            campo.removeAttribute("aria-describedby");
            ocultarError(idError);
        }
    }

    function limpiarErroresDatos() {
        [
            ["entDestinatario", "entDestinatarioError"],
            ["entDireccion", "entDireccionError"],
            ["entCiudad", "entCiudadError"],
            ["entCelular", "entCelularError"],
            ["entFecha", "entFechaError"]
        ].forEach(function (par) {
            marcarCampo(par[0], par[1], "");
        });
    }

    function validarDatos() {
        const destinatario = porId("entDestinatario").value.trim();
        const direccion = porId("entDireccion").value.trim();
        const ciudad = porId("entCiudad").value.trim();
        const celular = porId("entCelular").value.trim();
        const fecha = porId("entFecha").value;

        const errores = {
            destinatario: destinatario.length < 3 ? "Escribe el nombre de quien recibirá los medicamentos." : "",
            direccion: direccion.length < 5 ? "Escribe una dirección de entrega válida." : "",
            ciudad: ciudad.length < 3 ? "Escribe la ciudad de entrega." : "",
            celular: /^\d{10}$/.test(celular) ? "" : "El celular debe tener 10 dígitos.",
            fecha: ""
        };

        if (!fecha) {
            errores.fecha = "Selecciona la fecha de entrega.";
        } else if (fecha < porId("entFecha").min || fecha > porId("entFecha").max) {
            errores.fecha = "La fecha debe estar entre mañana y los próximos " + DIAS_MAXIMOS + " días.";
        }

        marcarCampo("entDestinatario", "entDestinatarioError", errores.destinatario);
        marcarCampo("entDireccion", "entDireccionError", errores.direccion);
        marcarCampo("entCiudad", "entCiudadError", errores.ciudad);
        marcarCampo("entCelular", "entCelularError", errores.celular);
        marcarCampo("entFecha", "entFechaError", errores.fecha);

        const hayErrores = Object.keys(errores).some(function (clave) {
            return errores[clave] !== "";
        });

        if (hayErrores) {
            const primero = document.querySelector("#entFormulario [aria-invalid='true']");
            if (primero) {
                primero.focus();
            }
            return null;
        }

        return {
            destinatario: destinatario,
            direccion: direccion,
            ciudad: ciudad,
            celular: celular,
            fechaEntrega: fecha
        };
    }

    function enviarDatos(evento) {
        evento.preventDefault();

        const datos = validarDatos();

        if (!datos) {
            return;
        }

        const ordenes = aprobadosDe(especialidadActual).filter(function (orden) {
            return seleccionadas.has(orden.id);
        });

        if (ordenes.length === 0) {
            abrirModal("Los medicamentos seleccionados ya no están disponibles para entrega.\n\nGracias, Feliz día.", function () {
                pintarEspecialidades();
                mostrarVista("especialidades");
            });
            return;
        }

        const borrador = {
            usuarioId: sesion.id,
            especialidad: especialidadActual,
            ordenIds: ordenes.map(function (orden) {
                return orden.id;
            }),
            medicamentos: ordenes.map(function (orden) {
                return {
                    id: orden.id,
                    nombre: orden.medicamento,
                    cantidad: orden.cantidad
                };
            }),
            destinatario: datos.destinatario,
            direccion: datos.direccion,
            ciudad: datos.ciudad,
            celular: datos.celular,
            fechaEntrega: datos.fechaEntrega
        };

        if (!guardarBorrador(borrador)) {
            abrirModal("No fue posible continuar. Revisa que tu navegador permita guardar datos de la sesión.");
            return;
        }

        window.location.href = "confirmar-entrega.html";
    }

    // Regresa desde la figura 12 con "Modificar datos"
    function restaurarBorrador() {
        const borrador = leerBorrador();

        if (!borrador || borrador.usuarioId !== sesion.id) {
            return false;
        }

        const lista = aprobadosDe(borrador.especialidad);
        const disponibles = new Set(lista.map(function (orden) {
            return orden.id;
        }));
        const ids = (borrador.ordenIds || []).filter(function (id) {
            return disponibles.has(id);
        });

        if (ids.length === 0) {
            return false;
        }

        especialidadActual = borrador.especialidad;
        seleccionadas = new Set(ids);
        pintarMedicamentos(lista);
        prellenarDatos(borrador);
        mostrarVista("datos");
        return true;
    }

    // ---------- Inicio ----------

    function iniciar() {
        sesion = obtenerDatos(STORAGE_KEYS.SESION, null);

        porId("ordVolver").addEventListener("click", volver);

        if (!sesionValida(sesion)) {
            Object.keys(VISTAS).forEach(function (clave) {
                porId(VISTAS[clave]).hidden = true;
            });
            porId("ordSinSesion").hidden = false;
            return;
        }

        // Los datos completos del usuario (dirección, ciudad, celular) están en la lista de usuarios
        usuario = leerLista(STORAGE_KEYS.USUARIOS).find(function (dato) {
            return dato.id === sesion.id;
        }) || sesion;

        porId("entContinuar").addEventListener("click", irADatos);
        porId("entFormulario").addEventListener("submit", enviarDatos);

        [
            ["entDestinatario", "entDestinatarioError"],
            ["entDireccion", "entDireccionError"],
            ["entCiudad", "entCiudadError"],
            ["entCelular", "entCelularError"],
            ["entFecha", "entFechaError"]
        ].forEach(function (par) {
            const limpiar = function () {
                marcarCampo(par[0], par[1], "");
            };
            porId(par[0]).addEventListener("input", limpiar);
            porId(par[0]).addEventListener("change", limpiar);
        });
        porId("ordModalAceptar").addEventListener("click", cerrarModal);

        document.addEventListener("keydown", function (evento) {
            if (evento.key === "Escape" && !porId("ordModal").hidden) {
                cerrarModal();
            }
        });

        pintarEspecialidades();

        const editando = window.location.search.indexOf("editar") !== -1;

        if (!(editando && restaurarBorrador())) {
            mostrarVista("especialidades");
        }
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();
