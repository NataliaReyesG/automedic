// =====================================
// AUTOMEDIC - AUTORIZACIONES RECHAZADAS
// Figura 13: consulta de los motivos de rechazo
// Depende de: js/storage.js
// =====================================

(function () {
    "use strict";

    let sesion = null;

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

    function leerOrdenes() {
        const datos = obtenerDatos(STORAGE_KEYS.ORDENES, []);
        return Array.isArray(datos) ? datos : [];
    }

    // ---------- Figura 13 ----------

    function rechazadasDelUsuario() {
        return leerOrdenes()
            .filter(function (orden) {
                const estado = normalizar(orden.estado);

                return orden.usuarioId === sesion.id &&
                    (estado === "rechazada" || estado === "rechazado");
            })
            .sort(function (a, b) {
                return String(b.fechaSolicitud || "").localeCompare(String(a.fechaSolicitud || ""));
            });
    }

    function crearTarjeta(orden) {
        const item = crear("li", "ord-rechazo");

        const cabecera = crear("div", "ord-rechazo-cabecera");
        const titulo = crear("div");
        titulo.appendChild(crear("h2", "ord-rechazo-nombre", orden.medicamento || "Medicamento"));
        titulo.appendChild(crear(
            "p",
            "ord-rechazo-meta",
            (orden.especialidad || "Sin especialidad") +
            " · Solicitada el " + (orden.fechaSolicitud || "fecha sin registrar")
        ));

        cabecera.appendChild(titulo);
        cabecera.appendChild(crear("span", "ord-etiqueta-estado", "Rechazada"));

        const motivo = crear("p", "ord-rechazo-motivo");
        motivo.appendChild(crear("strong", "", "Motivo del rechazo"));
        motivo.appendChild(document.createTextNode(
            orden.motivoRechazo && String(orden.motivoRechazo).trim()
                ? orden.motivoRechazo
                : "El motivo no fue especificado por la EPS."
        ));

        item.appendChild(cabecera);
        item.appendChild(motivo);

        return item;
    }

    function pintarRechazadas() {
        const lista = porId("rechLista");
        const vacio = porId("rechVacio");
        const rechazadas = rechazadasDelUsuario();

        const cuerpo = porId("rechTablaCuerpo");

        lista.replaceChildren();
        cuerpo.replaceChildren();

        rechazadas.forEach(function (orden) {
            lista.appendChild(crearTarjeta(orden));

            const fila = crear("tr");
            fila.appendChild(crear("td", "", orden.medicamento || "Medicamento"));
            fila.appendChild(crear("td", "", orden.especialidad || "Sin especialidad"));
            fila.appendChild(crear("td", "", orden.fechaSolicitud || "Sin registrar"));
            cuerpo.appendChild(fila);
        });

        porId("rechTabla").hidden = rechazadas.length === 0;

        lista.hidden = rechazadas.length === 0;
        vacio.hidden = rechazadas.length !== 0;
    }

    // ---------- Inicio ----------

    function iniciar() {
        sesion = obtenerDatos(STORAGE_KEYS.SESION, null);

        porId("ordVolver").addEventListener("click", function () {
            window.location.href = "dashboard.html";
        });

        if (!sesionValida(sesion)) {
            porId("rechVista").hidden = true;
            porId("ordSinSesion").hidden = false;
            return;
        }

        pintarRechazadas();
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();
