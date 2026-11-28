const contenedorHeroes = document.getElementById("contenedorHeroes");
const buscarHeroe = document.getElementById("buscarHeroe");
const filtrarRol = document.getElementById("filtrarRol");
const mensajeHeroes = document.getElementById("mensajeHeroes");
const btnSoloFavoritos = document.getElementById("btnSoloFavoritos");

let listaHeroes = [];
let soloFavoritosActivo = false;
const cacheDetallesHeroes = new Map();
const colaDetalles = [];
let peticionesActivas = 0;
const MAX_PETICIONES_SIMULTANEAS = 4;

function traducirRol(rol) {
    const roles = {
        tank: "Tanque",
        damage: "Daño",
        support: "Apoyo"
    };
    return roles[rol] || rol || "Desconocido";
}

function iconoRol(rol) {
    const iconos = {
        tank: "bi-shield-fill",
        damage: "bi-crosshair",
        support: "bi-heart-pulse-fill"
    };
    return iconos[rol] || "bi-person-fill";
}

function esperar(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function obtenerDetalleConReintento(heroKey) {
    for (let intento = 1; intento <= 2; intento++) {
        try {
            return await obtenerDetalleHeroeAPI(heroKey);
        } catch (error) {
            if (intento === 2) throw error;
            await esperar(450);
        }
    }
}

function pintarDetalleEnElemento(detalle, elementoDetalle) {
    const ubicacion = detalle.location || "Ubicación no disponible";
    const numHabilidades = Array.isArray(detalle.abilities) ? detalle.abilities.length : 0;
    const resumen = detalle.description || "Sin descripción disponible.";
    const resumenCorto = resumen.length > 105 ? `${resumen.slice(0, 105).trim()}...` : resumen;

    elementoDetalle.innerHTML = `
        <p class="small text-secondary mb-2">${resumenCorto}</p>
        <div class="small text-light">
            <div><i class="bi bi-geo-alt-fill me-1 text-warning"></i>${ubicacion}</div>
            <div class="mt-1"><i class="bi bi-lightning-charge-fill me-1 text-warning"></i>${numHabilidades} habilidad(es)</div>
        </div>
    `;
}

async function procesarColaDetalles() {
    while (peticionesActivas < MAX_PETICIONES_SIMULTANEAS && colaDetalles.length > 0) {
        const tarea = colaDetalles.shift();
        if (!tarea || !document.body.contains(tarea.elementoDetalle)) {
            continue;
        }

        peticionesActivas++;
        try {
            let detalle = cacheDetallesHeroes.get(tarea.heroe.key);
            if (!detalle) {
                detalle = await obtenerDetalleConReintento(tarea.heroe.key);
                cacheDetallesHeroes.set(tarea.heroe.key, detalle);
            }
            if (document.body.contains(tarea.elementoDetalle)) {
                pintarDetalleEnElemento(detalle, tarea.elementoDetalle);
            }
        } catch (error) {
            if (document.body.contains(tarea.elementoDetalle)) {
                tarea.elementoDetalle.innerHTML = `<p class="small text-secondary mb-0">Sin detalles extra.</p>`;
            }
        } finally {
            peticionesActivas--;
            await esperar(120);
        }
    }
}

function encolarDetalleHeroe(heroe, elementoDetalle) {
    if (!heroe.key || !elementoDetalle) return;

    if (cacheDetallesHeroes.has(heroe.key)) {
        pintarDetalleEnElemento(cacheDetallesHeroes.get(heroe.key), elementoDetalle);
        return;
    }

    colaDetalles.push({ heroe, elementoDetalle });
    for (let i = 0; i < MAX_PETICIONES_SIMULTANEAS; i++) {
        procesarColaDetalles();
    }
}

function obtenerFavoritosActuales() {
    return typeof obtenerFavoritosHub === "function" ? obtenerFavoritosHub() : [];
}

function manejarClickFavorito(nombreHeroe, botonEl) {
    if (typeof alternarFavoritoHeroe !== "function") return;

    const agregado = alternarFavoritoHeroe(nombreHeroe);
    if (botonEl) {
        botonEl.innerHTML = `
            <i class="bi ${agregado ? "bi-star-fill" : "bi-star"} me-1"></i>
            ${agregado ? "En favoritos" : "Favorito"}
        `;
    }

    if (soloFavoritosActivo) {
        aplicarFiltrosHeroes();
    }
}

function toggleFiltroFavoritos() {
    soloFavoritosActivo = !soloFavoritosActivo;

    if (btnSoloFavoritos) {
        btnSoloFavoritos.classList.toggle("active", soloFavoritosActivo);
        btnSoloFavoritos.innerHTML = soloFavoritosActivo
            ? `<i class="bi bi-star-fill me-1"></i> Mostrando favoritos`
            : `<i class="bi bi-star me-1"></i> Solo favoritos`;
    }

    aplicarFiltrosHeroes();
}

function renderizarHeroes(heroes) {
    colaDetalles.length = 0;
    contenedorHeroes.innerHTML = "";

    if (heroes.length === 0) {
        mensajeHeroes.textContent = soloFavoritosActivo
            ? "No tienes héroes favoritos que coincidan con este filtro."
            : "No se encontraron héroes con ese criterio.";
        return;
    }

    mensajeHeroes.textContent = `Mostrando ${heroes.length} héroe(s).`;

    const favoritos = obtenerFavoritosActuales();

    heroes.forEach((heroe) => {
        const col = document.createElement("div");
        col.className = "col-sm-6 col-md-4 col-lg-3";

        const imagen = heroe.portrait || "https://placehold.co/400x300/1b2833/ffffff?text=Heroe";
        const rolTexto = traducirRol(heroe.role);
        const esFavorito = favoritos.includes(heroe.name);
        const nombreEscapado = heroe.name.replace(/'/g, "\\'");

        col.innerHTML = `
            <div class="game-card">
                <img src="${imagen}" alt="${heroe.name}" class="heroe-img">
                <div class="card-body">
                    <span class="badge badge-orange">
                        <i class="bi ${iconoRol(heroe.role)} me-1"></i>${rolTexto.toUpperCase()}
                    </span>
                    <h5 class="mt-3 mb-2">${heroe.name}</h5>
                    <div class="detalle-heroe">
                        <p class="small text-secondary mb-0">Cargando detalles...</p>
                    </div>
                    <button type="button"
                            class="btn btn-orange btn-sm mt-3"
                            onclick="manejarClickFavorito('${nombreEscapado}', this)">
                        <i class="bi ${esFavorito ? "bi-star-fill" : "bi-star"} me-1"></i>
                        ${esFavorito ? "En favoritos" : "Favorito"}
                    </button>
                </div>
            </div>
        `;

        contenedorHeroes.appendChild(col);

        const contenedorDetalle = col.querySelector(".detalle-heroe");
        encolarDetalleHeroe(heroe, contenedorDetalle);
    });
}

function aplicarFiltrosHeroes() {
    const texto = buscarHeroe.value.trim().toLowerCase();
    const rolSeleccionado = filtrarRol.value.trim().toLowerCase();
    const favoritos = obtenerFavoritosActuales();

    const filtrados = listaHeroes.filter((heroe) => {
        const coincideNombre = heroe.name.toLowerCase().includes(texto);
        const coincideRol = !rolSeleccionado || (heroe.role && heroe.role.toLowerCase() === rolSeleccionado);
        const coincideFavorito = !soloFavoritosActivo || favoritos.includes(heroe.name);
        return coincideNombre && coincideRol && coincideFavorito;
    });

    renderizarHeroes(filtrados);
}

async function cargarHeroes() {
    mensajeHeroes.textContent = "Cargando héroes desde OverFast API...";
    try {
        const parametrosURL = new URLSearchParams(window.location.search);
        const rolInicial = parametrosURL.get("rol");
        if (rolInicial && filtrarRol) {
            filtrarRol.value = rolInicial;
        }

        const datos = await obtenerHeroesAPI();
        listaHeroes = Array.isArray(datos) ? datos : [];
        aplicarFiltrosHeroes();
    } catch (error) {
        console.error(error);
        mensajeHeroes.textContent = "No se pudieron cargar los héroes en este momento.";
    }
}

buscarHeroe.addEventListener("input", aplicarFiltrosHeroes);
filtrarRol.addEventListener("change", aplicarFiltrosHeroes);
document.addEventListener("DOMContentLoaded", cargarHeroes);