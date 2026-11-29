// =====================================
// AUTOMEDIC - ÓRDENES PARA MEDICAMENTOS
// Figura 7: selección de especialidad y medicamento
// Figura 8: cargue de la orden médica y vista previa del archivo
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

    // Íconos de las especialidades (figuras del prototipo), dibujados con trazos.
    // Son textos fijos del código, no datos del usuario.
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

    const EPS = {
        nombre: "Salud Total EPS",
        nit: "NIT - 900291018-3"
    };

    // Medicamentos que se pueden registrar por especialidad. Cada uno trae los datos de su
    // fórmula de ejemplo (archivo ficticio). Son datos de prueba: se pueden cambiar o ampliar
    // sin tocar el resto del código.
    const FORMULAS = {
        "Medicina general": [
            { nombre: "Omeprazol", descripcion: "OMEPRAZOL 20 MG CAPSULA", cantidad: 30, observaciones: "Tomar 1 Cap Vo cada 24 horas por 30 días" },
            { nombre: "Acetaminofén", descripcion: "ACETAMINOFEN 500 MG TABLETA", cantidad: 20, observaciones: "Tomar 1 Tab Vo cada 8 horas por 7 días" },
            { nombre: "Loratadina", descripcion: "LORATADINA 10 MG TABLETA", cantidad: 10, observaciones: "Tomar 1 Tab Vo cada 24 horas por 10 días" }
        ],
        "Cardiología": [
            { nombre: "Atorvastatina", descripcion: "ATORVASTATINA 20 MG TABLETA", cantidad: 30, observaciones: "Tomar 1 Tab Vo cada noche por 30 días" },
            { nombre: "Losartán", descripcion: "LOSARTAN POTASICO 50 MG TABLETA", cantidad: 60, observaciones: "Tomar 1 Tab Vo cada 12 horas por 30 días" },
            { nombre: "Enalapril", descripcion: "ENALAPRIL 10 MG TABLETA", cantidad: 30, observaciones: "Tomar 1 Tab Vo cada 24 horas por 30 días" }
        ],
        "Oftalmología": [
            { nombre: "Dorzolamida", descripcion: "DORZOLAMIDA 2% SLN OFT 5ML LIBRE DE PRESERVANTE", cantidad: 14, observaciones: "Tomar 1 Tab Vo cada 12 por 7 días y suspender" },
            { nombre: "Timolol", descripcion: "TIMOLOL 0,5% SLN OFT 5ML", cantidad: 1, observaciones: "Aplicar 1 gota en cada ojo cada 12 horas" },
            { nombre: "Lágrimas artificiales", descripcion: "LAGRIMAS ARTIFICIALES 0,5% SLN OFT 10ML", cantidad: 1, observaciones: "Aplicar 1 gota en cada ojo cada 6 horas" }
        ],
        "Planificación": [
            { nombre: "Medroxiprogesterona", descripcion: "MEDROXIPROGESTERONA 150 MG/ML SUSPENSION INYECTABLE", cantidad: 1, observaciones: "Aplicar 1 dosis intramuscular cada 3 meses" },
            { nombre: "Levonorgestrel", descripcion: "LEVONORGESTREL 1,5 MG TABLETA", cantidad: 1, observaciones: "Tomar 1 Tab Vo en dosis única" },
            { nombre: "Anticonceptivo oral", descripcion: "ANTICONCEPTIVO ORAL COMBINADO TABLETA", cantidad: 21, observaciones: "Tomar 1 Tab Vo cada 24 horas por 21 días" }
        ],
        "Oncología": [
            { nombre: "Tamoxifeno", descripcion: "TAMOXIFENO 20 MG TABLETA", cantidad: 30, observaciones: "Tomar 1 Tab Vo cada 24 horas por 30 días" },
            { nombre: "Ondansetrón", descripcion: "ONDANSETRON 8 MG TABLETA", cantidad: 20, observaciones: "Tomar 1 Tab Vo cada 12 horas si hay náuseas" },
            { nombre: "Letrozol", descripcion: "LETROZOL 2,5 MG TABLETA", cantidad: 30, observaciones: "Tomar 1 Tab Vo cada 24 horas por 30 días" }
        ],
        "Optometría": [
            { nombre: "Solución salina ocular", descripcion: "SOLUCION SALINA OCULAR 0,9% 15ML", cantidad: 1, observaciones: "Aplicar 2 gotas en cada ojo cada 8 horas" },
            { nombre: "Carboximetilcelulosa", descripcion: "CARBOXIMETILCELULOSA 1% SLN OFT 10ML", cantidad: 1, observaciones: "Aplicar 1 gota en cada ojo cada 6 horas" },
            { nombre: "Hialuronato de sodio", descripcion: "HIALURONATO DE SODIO 0,4% SLN OFT 10ML", cantidad: 1, observaciones: "Aplicar 1 gota en cada ojo cada 8 horas" }
        ]
    };

    const VISTAS = {
        especialidades: "ordVistaEspecialidades",
        medicamentos: "ordVistaMedicamentos",
        cargue: "ordVistaCargue"
    };

    const TIPOS_PERMITIDOS = ["application/pdf", "image/jpeg", "image/png"];
    const TAMANO_MAXIMO = 5 * 1024 * 1024; // 5 MB

    let sesion = null;
    let especialidadActual = "";
    let formulaActual = null;
    let archivoActual = null;   // { origen, nombre, tipo, tamano }
    let urlVistaPrevia = null;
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

    function formatearTamano(bytes) {
        if (bytes < 1024 * 1024) {
            return Math.max(1, Math.round(bytes / 1024)) + " KB";
        }
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    }

    // Convierte "Atorvastatina" en "atorvastatina" para el nombre del archivo de ejemplo
    function aNombreArchivo(texto) {
        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[̀-ͯ]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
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

    // Medicamentos que se pueden registrar en una especialidad
    function medicamentosDe(especialidad) {
        return FORMULAS[especialidad] || [];
    }

    // ¿El usuario activo ya tiene una solicitud PENDIENTE de este medicamento?
    // Una orden ya aprobada o rechazada no bloquea una solicitud nueva.
    function tienePendiente(especialidad, medicamento) {
        return leerOrdenes().some(function (orden) {
            return orden.usuarioId === sesion.id &&
                orden.especialidad === especialidad &&
                orden.medicamento === medicamento &&
                orden.estado === "PENDIENTE";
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

        if (vista === "cargue") {
            limpiarCargue();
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
            icono.innerHTML = ICONOS[nombre] || "";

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

        const lista = medicamentosDe(nombre);

        if (lista.length === 0) {
            abrirModal("Por ahora no hay medicamentos disponibles para esta especialidad.\n\nGracias, Feliz día.");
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
        if (tienePendiente(especialidadActual, formula.nombre)) {
            abrirModal(
                "Ya tienes una solicitud pendiente de aprobación para este medicamento.\n\nGracias, Feliz día."
            );
            return;
        }

        formulaActual = formula;
        limpiarCargue();
        porId("ordMedicamentoElegido").textContent = formula.nombre;
        mostrarVista("cargue");
    }

    // ---------- Figura 8: cargue de la orden y vista previa ----------

    function mostrarErrorCargue(texto) {
        const error = porId("ordCargueError");
        error.textContent = texto;
        error.hidden = false;
    }

    function ocultarErrorCargue() {
        const error = porId("ordCargueError");
        error.textContent = "";
        error.hidden = true;
    }

    function liberarVistaPrevia() {
        if (urlVistaPrevia) {
            URL.revokeObjectURL(urlVistaPrevia);
            urlVistaPrevia = null;
        }
    }

    // Deja la vista de cargue sin archivo y con el botón Solicitar bloqueado
    function limpiarCargue() {
        liberarVistaPrevia();
        archivoActual = null;

        porId("ordArchivo").value = "";
        ocultarErrorCargue();

        porId("ordArchivoPrevia").replaceChildren();
        porId("ordArchivoPrevia").hidden = true;
        porId("ordFormula").replaceChildren();
        porId("ordFormula").hidden = true;
        porId("ordEtiquetaEjemplo").hidden = true;

        porId("ordSolicitar").disabled = true;
    }

    // Quita solo la vista previa, sin borrar el campo de archivo
    function reiniciarVistaPrevia() {
        liberarVistaPrevia();
        archivoActual = null;

        porId("ordArchivoPrevia").replaceChildren();
        porId("ordArchivoPrevia").hidden = true;
        porId("ordFormula").replaceChildren();
        porId("ordFormula").hidden = true;
        porId("ordEtiquetaEjemplo").hidden = true;

        porId("ordSolicitar").disabled = true;
    }

    function pintarArchivoCargado(seleccion) {
        const previa = porId("ordArchivoPrevia");
        previa.replaceChildren();

        if (seleccion.type.indexOf("image/") === 0) {
            urlVistaPrevia = URL.createObjectURL(seleccion);

            const imagen = crear("img", "ord-imagen");
            imagen.src = urlVistaPrevia;
            imagen.alt = "Vista previa de " + seleccion.name;
            previa.appendChild(imagen);
        } else {
            previa.appendChild(crear("div", "ord-icono-pdf", "PDF"));
        }

        const datos = crear("div", "ord-archivo-datos");
        datos.appendChild(crear("strong", null, seleccion.name));
        datos.appendChild(crear("p", "ord-archivo-detalle", formatearTamano(seleccion.size)));
        previa.appendChild(datos);

        previa.hidden = false;
    }

    function alElegirArchivo(evento) {
        ocultarErrorCargue();
        reiniciarVistaPrevia();

        const seleccion = evento.target.files && evento.target.files[0];

        if (!seleccion) {
            return;
        }

        if (TIPOS_PERMITIDOS.indexOf(seleccion.type) === -1) {
            mostrarErrorCargue("El archivo debe ser PDF, JPG o PNG.");
            evento.target.value = "";
            return;
        }

        if (seleccion.size > TAMANO_MAXIMO) {
            mostrarErrorCargue("El archivo no puede superar los 5 MB.");
            evento.target.value = "";
            return;
        }

        archivoActual = {
            origen: "CARGADO",
            nombre: seleccion.name,
            tipo: seleccion.type,
            tamano: seleccion.size
        };

        pintarArchivoCargado(seleccion);
        porId("ordSolicitar").disabled = false;
    }

    function usarEjemplo() {
        if (!formulaActual) {
            return;
        }

        ocultarErrorCargue();
        reiniciarVistaPrevia();
        porId("ordArchivo").value = "";

        archivoActual = {
            origen: "EJEMPLO",
            nombre: "formula-" + aNombreArchivo(formulaActual.nombre) + ".pdf",
            tipo: "application/pdf",
            tamano: 0
        };

        pintarFormula(formulaActual);
        porId("ordEtiquetaEjemplo").hidden = false;
        porId("ordFormula").hidden = false;
        porId("ordSolicitar").disabled = false;
    }

    // ---------- Orden de ejemplo: fórmula médica ficticia ----------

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

        if (!archivoActual) {
            mostrarErrorCargue("Carga la orden médica o usa la orden de ejemplo antes de solicitar.");
            return;
        }

        solicitando = true;

        // Evita duplicados mientras haya una solicitud pendiente del mismo medicamento
        if (tienePendiente(especialidadActual, formulaActual.nombre)) {
            abrirModal(
                "Ya tienes una solicitud pendiente de aprobación para este medicamento.",
                terminarSolicitud
            );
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
            observaciones: formulaActual.observaciones,
            archivoNombre: archivoActual.nombre,
            archivoTipo: archivoActual.tipo,
            archivoTamano: archivoActual.tamano,
            archivoOrigen: archivoActual.origen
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
        limpiarCargue();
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

        porId("ordArchivo").addEventListener("change", alElegirArchivo);
        porId("ordEjemplo").addEventListener("click", usarEjemplo);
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
