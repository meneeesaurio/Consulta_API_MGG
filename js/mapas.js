const contenedorMapas = document.getElementById("contenedorMapas");
const buscarMapa = document.getElementById("buscarMapa");
const mensajeMapas = document.getElementById("mensajeMapas");

let listaMapas = [];

function renderizarMapas(mapas) {
    contenedorMapas.innerHTML = "";

    if (mapas.length === 0) {
        mensajeMapas.textContent = "No se encontraron mapas con ese nombre.";
        return;
    }

    mensajeMapas.textContent = `Mostrando ${mapas.length} mapa(s).`;

    mapas.forEach((mapa) => {
        const col = document.createElement("div");
        col.className = "col-md-6 col-lg-4";

        const imagen = mapa.screenshot || "https://placehold.co/600x350/1b2833/ffffff?text=Mapa";
        const ubicacion = mapa.location || "Ubicación no especificada";
        const modos = Array.isArray(mapa.gamemodes) && mapa.gamemodes.length > 0
            ? mapa.gamemodes.join(", ")
            : "Varios modos";

        col.innerHTML = `
            <div class="game-card">
                <img src="${imagen}" alt="${mapa.name}">
                <div class="card-body">
                    <span class="badge badge-orange">${modos.toUpperCase()}</span>
                    <h4 class="mt-3">${mapa.name}</h4>
                    <p class="mb-0">${ubicacion}</p>
                </div>
            </div>
        `;

        contenedorMapas.appendChild(col);
    });
}

function filtrarMapas() {
    const texto = buscarMapa.value.trim().toLowerCase();
    const filtrados = listaMapas.filter((mapa) =>
        mapa.name.toLowerCase().includes(texto) ||
        (mapa.location && mapa.location.toLowerCase().includes(texto))
    );
    renderizarMapas(filtrados);
}

async function cargarMapas() {
    mensajeMapas.textContent = "Cargando mapas desde OverFast API...";
    try {
        const datos = await obtenerMapasAPI();
        listaMapas = Array.isArray(datos) ? datos : [];
        filtrarMapas();
    } catch (error) {
        console.error(error);
        mensajeMapas.textContent = "No se pudieron cargar los mapas.";
    }
}

buscarMapa.addEventListener("input", filtrarMapas);
document.addEventListener("DOMContentLoaded", cargarMapas);