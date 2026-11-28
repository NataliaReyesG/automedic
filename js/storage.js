
// =====================================
// AUTOMEDIC - ALMACENAMIENTO LOCAL
// =====================================

const STORAGE_KEYS = {
    USUARIOS: "automedic_usuarios",
    SESION: "automedic_sesion",
    ORDENES: "automedic_ordenes",
    ENTREGAS: "automedic_entregas",
    PQR: "automedic_pqr"
};

// Guardar información
function guardarDatos(clave, datos) {
    localStorage.setItem(clave, JSON.stringify(datos));
}

// Consultar información
function obtenerDatos(clave, valorPredeterminado = []) {
    try {
        const datos = localStorage.getItem(clave);

        return datos
            ? JSON.parse(datos)
            : valorPredeterminado;

    } catch (error) {
        console.error("Error consultando los datos:", error);
        return valorPredeterminado;
    }
}

// Eliminar información
function eliminarDatos(clave) {
    localStorage.removeItem(clave);
}
