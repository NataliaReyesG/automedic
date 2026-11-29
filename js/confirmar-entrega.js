// =====================================
// AUTOMEDIC - CONFIRMACIÓN DE ENTREGA
// Figura 12: resumen de la entrega y cálculo simulado del envío
// Los datos llegan desde entregas.html (figuras 10 y 11).
// Depende de: js/storage.js
// =====================================

(function () {
    "use strict";

    const CLAVE_BORRADOR = "automedic_entrega_borrador";

    // Tarifas simuladas (pesos colombianos)
    const TARIFA = {
        envioBogota: 6000,
        envioOtraCiudad: 12000,
        porMedicamento: 1500
    };

    const MESES = [
        "enero", "febrero", "marzo", "abril", "mayo", "junio",
        "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
    ];

    let sesion = null;
    let borrador = null;
    let costo = null;
    let alAceptarModal = null;
    let confirmando = false;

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

    function leerBorrador() {
        try {
            const texto = sessionStorage.getItem(CLAVE_BORRADOR);
            return texto ? JSON.parse(texto) : null;
        } catch (error) {
            return null;
        }
    }

    function borrarBorrador() {
        try {
            sessionStorage.removeItem(CLAVE_BORRADOR);
        } catch (error) {
            // Sin acción: el borrador es temporal
        }
    }

    function formatearPesos(valor) {
        return "$" + valor.toLocaleString("es-CO") + " COP";
    }

    // "2026-12-05" -> "5 de diciembre de 2026"
    function formatearFecha(texto) {
        const partes = String(texto).split("-");

        if (partes.length !== 3) {
            return texto;
        }

        return Number(partes[2]) + " de " + MESES[Number(partes[1]) - 1] + " de " + partes[0];
    }

    function hoy() {
        const fecha = new Date();
        const mes = String(fecha.getMonth() + 1).padStart(2, "0");
        const dia = String(fecha.getDate()).padStart(2, "0");
        return fecha.getFullYear() + "-" + mes + "-" + dia;
    }

    function generarId(lista) {
        let mayor = 0;

        lista.forEach(function (entrega) {
            const coincidencia = /^ENT-(\d+)$/.exec(entrega.id);
            if (coincidencia) {
                mayor = Math.max(mayor, Number(coincidencia[1]));
            }
        });

        return "ENT-" + String(mayor + 1).padStart(3, "0");
    }

    function calcularCosto(datos) {
        const envio = normalizar(datos.ciudad) === "bogota"
            ? TARIFA.envioBogota
            : TARIFA.envioOtraCiudad;

        const adicional = datos.medicamentos.length * TARIFA.porMedicamento;

        return {
            envio: envio,
            adicional: adicional,
            total: envio + adicional
        };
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

    // ---------- Resumen ----------

    function agregarFila(lista, titulo, valor, clase) {
        const fila = crear("div", "ord-resumen-fila" + (clase ? " " + clase : ""));
        fila.appendChild(crear("dt", "", titulo));
        fila.appendChild(crear("dd", "", valor));
        lista.appendChild(fila);
    }

    function pintarResumen() {
        const medicamentos = porId("cenMedicamentos");
        const datos = porId("cenDatos");
        const costos = porId("cenCostos");

        medicamentos.replaceChildren();
        datos.replaceChildren();
        costos.replaceChildren();

        borrador.medicamentos.forEach(function (medicamento) {
            agregarFila(
                medicamentos,
                medicamento.nombre || "Medicamento",
                medicamento.cantidad ? "Cantidad: " + medicamento.cantidad : ""
            );
        });

        agregarFila(datos, "Destinatario", borrador.destinatario);
        agregarFila(datos, "Dirección", borrador.direccion);
        agregarFila(datos, "Ciudad", borrador.ciudad);
        agregarFila(datos, "Celular", borrador.celular);
        agregarFila(datos, "Fecha de entrega", formatearFecha(borrador.fechaEntrega));

        costo = calcularCosto(borrador);

        agregarFila(costos, "Envío a " + borrador.ciudad, formatearPesos(costo.envio));
        agregarFila(
            costos,
            "Manejo de medicamentos (" + borrador.medicamentos.length + ")",
            formatearPesos(costo.adicional)
        );
        agregarFila(costos, "Total a pagar", formatearPesos(costo.total), "ord-resumen-total");
    }

    function mostrarError(mensaje) {
        const elemento = porId("cenError");
        elemento.textContent = mensaje;
        elemento.hidden = false;
    }

    // ---------- Acciones ----------

    function modificar() {
        window.location.href = "entregas.html?editar=1";
    }

    function volver() {
        modificar();
    }

    function confirmarEntrega() {
        if (confirmando) {
            return;
        }

        confirmando = true;

        const entregas = leerLista(STORAGE_KEYS.ENTREGAS);

        // Evita programar dos veces la misma orden
        const yaProgramada = entregas.some(function (entrega) {
            return entrega.usuarioId === sesion.id &&
                normalizar(entrega.estado) !== "cancelada" &&
                Array.isArray(entrega.ordenIds) &&
                entrega.ordenIds.some(function (id) {
                    return borrador.ordenIds.indexOf(id) !== -1;
                });
        });

        if (yaProgramada) {
            confirmando = false;
            borrarBorrador();
            abrirModal(
                "Alguno de los medicamentos ya tiene una entrega programada.\n\nGracias, Feliz día.",
                function () {
                    window.location.href = "entregas.html";
                }
            );
            return;
        }

        entregas.push({
            id: generarId(entregas),
            usuarioId: sesion.id,
            ordenIds: borrador.ordenIds,
            especialidad: borrador.especialidad,
            medicamentos: borrador.medicamentos,
            destinatario: borrador.destinatario,
            direccion: borrador.direccion,
            ciudad: borrador.ciudad,
            celular: borrador.celular,
            fechaEntrega: borrador.fechaEntrega,
            costoEnvio: costo.total,
            fechaRegistro: hoy(),
            estado: "PROGRAMADA"
        });

        guardarDatos(STORAGE_KEYS.ENTREGAS, entregas);
        borrarBorrador();

        abrirModal(
            "Tu entrega ha sido programada para el " + formatearFecha(borrador.fechaEntrega) +
            " en la dirección " + borrador.direccion + ", " + borrador.ciudad + ".\n\n" +
            "Costo de envío (simulado): " + formatearPesos(costo.total) + ".\n\n" +
            "Gracias, Feliz día.",
            function () {
                window.location.href = "dashboard.html";
            }
        );
    }

    // ---------- Inicio ----------

    function iniciar() {
        sesion = obtenerDatos(STORAGE_KEYS.SESION, null);

        porId("ordVolver").addEventListener("click", volver);

        if (!sesionValida(sesion)) {
            porId("cenVista").hidden = true;
            porId("ordSinSesion").hidden = false;
            return;
        }

        borrador = leerBorrador();

        const completo = borrador &&
            borrador.usuarioId === sesion.id &&
            Array.isArray(borrador.ordenIds) &&
            borrador.ordenIds.length > 0 &&
            Array.isArray(borrador.medicamentos) &&
            borrador.fechaEntrega;

        if (!completo) {
            window.location.replace("entregas.html");
            return;
        }

        pintarResumen();

        porId("cenConfirmar").addEventListener("click", confirmarEntrega);
        porId("cenModificar").addEventListener("click", modificar);
        porId("ordModalAceptar").addEventListener("click", cerrarModal);

        document.addEventListener("keydown", function (evento) {
            if (evento.key === "Escape" && !porId("ordModal").hidden) {
                cerrarModal();
            }
        });
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();
