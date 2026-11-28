const API_BASE_URL = "https://overfast-api.tekrop.fr";

async function obtenerDatosAPI(endpoint) {
    const respuesta = await fetch(`${API_BASE_URL}${endpoint}`);
    if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status} al consultar ${endpoint}`);
    }
    return await respuesta.json();
}

function obtenerHeroesAPI() {
    return obtenerDatosAPI("/heroes");
}

function obtenerMapasAPI() {
    return obtenerDatosAPI("/maps");
}

function obtenerModosAPI() {
    return obtenerDatosAPI("/gamemodes");
}

function obtenerDetalleHeroeAPI(heroKey) {
    return obtenerDatosAPI(`/heroes/${heroKey}`);
}
