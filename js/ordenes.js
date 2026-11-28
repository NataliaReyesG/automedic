// =====================================
// AUTOMEDIC - ÓRDENES PARA MEDICAMENTOS
// Figura 7: selección de especialidad y medicamento
// Figura 8: vista previa de la fórmula médica (archivo ficticio)
// Figura 9: confirmación de la solicitud de autorización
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

    const EPS = {
        nombre: "Salud Total EPS",
        nit: "NIT - 900291018-3"
    };

    // Fórmulas médicas de ejemplo (archivos ficticios) por especialidad.
    // Son datos de prueba: se pueden cambiar o ampliar sin tocar el resto del código.
    const FORMULAS = {
        "Medicina general": [
            {
                nombre: "Omeprazol",
                descripcion: "OMEPRAZOL 20 MG CAPSULA",
                cantidad: 30,
                observaciones: "Tomar 1 Cap Vo cada 24 horas por 30 días"
            }
        ],
        "Cardiología": [
            {
                nombre: "Atorvastatina",
                descripcion: "ATORVASTATINA 20 MG TABLETA",
                cantidad: 30,
                observaciones: "Tomar 1 Tab Vo cada noche por 30 días"
            }
        ],
        "Oftalmología": [
            {
                nombre: "Dorzolamida",
                descripcion: "DORZOLAMIDA 2% SLN OFT 5ML LIBRE DE PRESERVANTE",
                cantidad: 14,
                observaciones: "Tomar 1 Tab Vo cada 12 por 7 días y suspender"
            }
        ],
        "Planificación": [
            {
                nombre: "Medroxiprogesterona",
                descripcion: "MEDROXIPROGESTERONA 150 MG/ML SUSPENSION INYECTABLE",
                cantidad: 1,
                observaciones: "Aplicar 1 dosis intramuscular cada 3 meses"
            }
        ],
        "Oncología": [
            {
                nombre: "Tamoxifeno",
                descripcion: "TAMOXIFENO 20 MG TABLETA",
                cantidad: 30,
                observaciones: "Tomar 1 Tab Vo cada 24 horas por 30 días"
            }
        ],
        "Optometría": []
    };

    const VISTAS = {
        especialidades: "ordVistaEspecialidades",
        medicamentos: "ordVistaMedicamentos",
        formula: "ordVistaFormula"
    };

    let sesion = null;
    let especialidadActual = "";
    let formulaActual = null;
    let alAceptarModal = null;
    let solicitando = false;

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

    // Formato guardado en la orden: AAAA-MM-DD
    function fechaActual() {
        const hoy = new Date();
        const mes = String(hoy.getMonth() + 1).padStart(2, "0");
        const dia = String(hoy.getDate()).padStart(2, "0");
        return hoy.getFullYear() + "-" + mes + "-" + dia;
    }

    // Formato mostrado en la fórmula: DD/MM/AA
    function fechaFormula() {
        const hoy = new Date();
        const mes = String(hoy.getMonth() + 1).padStart(2, "0");
        const dia = String(hoy.getDate()).padStart(2, "0");
        return dia + "/" + mes + "/" + String(hoy.getFullYear()).slice(-2);
    }

    function generarId(lista) {
        let mayor = 0;

        lista.forEach(function (orden) {
            const coincidencia = /^ORD-(\d+)$/.exec(orden.id);
            if (coincidencia) {
                mayor = Math.max(mayor, Number(coincidencia[1]));
            }
        });

        return "ORD-" + String(mayor + 1).padStart(3, "0");
    }

    function sesionValida(datos) {
        return Boolean(
            datos &&
            typeof datos === "object" &&
            datos.id &&
            (!datos.estado || datos.estado === "ACTIVO")
        );
    }

    function leerOrdenes() {
        const datos = obtenerDatos(STORAGE_KEYS.ORDENES, []);
        return Array.isArray(datos) ? datos : [];
    }

    // Fórmulas de la especialidad que el usuario activo aún no ha solicitado
    function pendientes(especialidad) {
        const catalogo = FORMULAS[especialidad] || [];

        const solicitados = leerOrdenes()
            .filter(function (orden) {
                return orden.usuarioId === sesion.id && orden.especialidad === especialidad;
            })
            .map(function (orden) {
                return orden.medicamento;
            });

        return catalogo.filter(function (formula) {
            return solicitados.indexOf(formula.nombre) === -1;
        });
    }

    // ---------- Navegación entre vistas ----------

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

        if (vista === "formula") {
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

    // ---------- Figura 7: especialidades y medicamentos ----------

    function pintarEspecialidades() {
        const rejilla = porId("ordEspecialidades");
        rejilla.replaceChildren();

        ESPECIALIDADES.forEach(function (nombre) {
            const tarjeta = crear("button", "ord-tarjeta");
            tarjeta.type = "button";

            const icono = crear("span", "ord-icono");
            icono.setAttribute("aria-hidden", "true");

            tarjeta.appendChild(icono);
            tarjeta.appendChild(crear("span", "ord-tarjeta-texto", nombre));
            tarjeta.addEventListener("click", function () {
                elegirEspecialidad(nombre);
            });

            rejilla.appendChild(tarjeta);
        });
    }

    function elegirEspecialidad(nombre) {
        especialidadActual = nombre;

        const lista = pendientes(nombre);

        if (lista.length === 0) {
            abrirModal(
                "No existen órdenes pendientes de autorización para esta especialidad.\n\nGracias, Feliz día."
            );
            return;
        }

        pintarMedicamentos(lista);
        mostrarVista("medicamentos");
    }

    function pintarMedicamentos(lista) {
        const contenedor = porId("ordMedicamentos");
        contenedor.replaceChildren();

        lista.forEach(function (formula) {
            const boton = crear("button", "ord-medicamento", formula.nombre);
            boton.type = "button";
            boton.addEventListener("click", function () {
                elegirMedicamento(formula);
            });

            contenedor.appendChild(boton);
        });
    }

    function elegirMedicamento(formula) {
        formulaActual = formula;
        pintarFormula(formula);
        mostrarVista("formula");
    }

    // ---------- Figura 8: fórmula médica ficticia ----------

    function pintarFormula(formula) {
        const documento = porId("ordFormula");
        documento.replaceChildren();

        const paciente = (sesion.nombre || "Paciente").toUpperCase();
        const identificacion = (sesion.tipoDocumento || "CC") + " " + (sesion.documento || "");

        documento.appendChild(
            crear("p", "ord-formula-corto", (sesion.tipoDocumento || "CC") + " - " + (sesion.documento || "") + " " + paciente)
        );

        const centro = crear("div", "ord-formula-centro");
        centro.appendChild(crear("p", null, EPS.nombre));
        centro.appendChild(crear("p", null, EPS.nit));
        documento.appendChild(centro);

        documento.appendChild(crear("h2", "ord-formula-titulo", "FORMULACIÓN MÉDICA"));

        const fila = crear("div", "ord-formula-fila");
        const registro = crear("span", null, "N de registro: ");
        registro.appendChild(crear("span", "ord-codigo"));
        fila.appendChild(registro);
        fila.appendChild(crear("span", null, "Fecha registro: " + fechaFormula()));
        documento.appendChild(fila);

        const datosPaciente = crear("p");
        datosPaciente.appendChild(crear("strong", null, "Paciente: "));
        datosPaciente.appendChild(crear("span", null, identificacion + " " + paciente));
        documento.appendChild(datosPaciente);

        const tabla = crear("table", "ord-formula-tabla");

        const encabezado = crear("thead");
        const filaEncabezado = crear("tr");
        ["Item", "Cantidad", "Observaciones"].forEach(function (titulo) {
            filaEncabezado.appendChild(crear("th", null, titulo));
        });
        encabezado.appendChild(filaEncabezado);
        tabla.appendChild(encabezado);

        const cuerpo = crear("tbody");
        const filaDatos = crear("tr");
        filaDatos.appendChild(crear("td", null, formula.descripcion));
        filaDatos.appendChild(crear("td", null, String(formula.cantidad)));
        filaDatos.appendChild(crear("td", null, formula.observaciones));
        cuerpo.appendChild(filaDatos);
        tabla.appendChild(cuerpo);

        documento.appendChild(tabla);
        documento.appendChild(crear("div", "ord-firma", "Firma del médico tratante"));
    }

    // ---------- Figura 9: solicitud de autorización ----------

    function solicitarAutorizacion() {
        if (solicitando || !formulaActual) {
            return;
        }

        solicitando = true;

        // Evita duplicados si la fórmula ya fue solicitada
        const sigueDisponible = pendientes(especialidadActual).some(function (formula) {
            return formula.nombre === formulaActual.nombre;
        });

        if (!sigueDisponible) {
            abrirModal("Esta orden ya fue solicitada anteriormente.", terminarSolicitud);
            return;
        }

        const lista = leerOrdenes();

        lista.push({
            id: generarId(lista),
            usuarioId: sesion.id,
            medicamento: formulaActual.nombre,
            especialidad: especialidadActual,
            fechaSolicitud: fechaActual(),
            estado: "PENDIENTE",
            motivoRechazo: "",
            cantidad: formulaActual.cantidad,
            observaciones: formulaActual.observaciones
        });

        guardarDatos(STORAGE_KEYS.ORDENES, lista);

        abrirModal(
            "Se ha solicitado la autorización del medicamento " +
            formulaActual.nombre.toLowerCase() +
            ", la cual está pendiente de aprobación por parte del POS de Salud Total. " +
            "En cuanto se reciba la aprobación, se notificará a través del correo electrónico " +
            "o al número de celular proporcionado.\n\nGracias, Feliz día.",
            terminarSolicitud
        );
    }

    function terminarSolicitud() {
        solicitando = false;
        formulaActual = null;
        mostrarVista("especialidades");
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

        pintarEspecialidades();
        mostrarVista("especialidades");

        porId("ordSolicitar").addEventListener("click", solicitarAutorizacion);
        porId("ordModalAceptar").addEventListener("click", cerrarModal);

        document.addEventListener("keydown", function (evento) {
            if (evento.key === "Escape" && !porId("ordModal").hidden) {
                cerrarModal();
            }
        });
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();
