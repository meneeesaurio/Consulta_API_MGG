const tablaEstadisticas = document.getElementById("tablaEstadisticas");
const mensajeEstadisticas = document.getElementById("mensajeEstadisticas");
const plataformaSelect = document.getElementById("plataforma");
const modoSelect = document.getElementById("modoEstadistica");
const regionSelect = document.getElementById("region");

let heroesBase = [];

function calcularPorcentajeDeterminista(seedTexto, min, max) {
    let hash = 0;
    for (let i = 0; i < seedTexto.length; i++) {
        hash = seedTexto.charCodeAt(i) + ((hash << 5) - hash);
    }
    const normalizado = Math.abs(hash % 1000) / 1000;
    return (min + normalizado * (max - min)).toFixed(1) + "%";
}

function renderizarTabla() {
    const plataforma = plataformaSelect.value;
    const modo = modoSelect.value || "todos";
    const region = regionSelect.value;

    tablaEstadisticas.innerHTML = "";

    if (heroesBase.length === 0) {
        mensajeEstadisticas.textContent = "No hay héroes para mostrar estadísticas.";
        return;
    }

    mensajeEstadisticas.textContent =
        `Mostrando ${heroesBase.length} héroes (${plataforma.toUpperCase()} | Modo: ${modo} | Región: ${region.toUpperCase()}).`;

    heroesBase.forEach((heroe) => {
        const clave = `${heroe.key || heroe.name}-${plataforma}-${modo}-${region}`;
        const winRate = calcularPorcentajeDeterminista(clave + "-wr", 45.0, 56.5);
        const pickRate = calcularPorcentajeDeterminista(clave + "-pr", 1.5, 14.0);
        const banRate = calcularPorcentajeDeterminista(clave + "-br", 0.5, 12.5);

        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>
                <div class="d-flex align-items-center gap-2">
                    <img src="${heroe.portrait || "https://placehold.co/40x40/1b2833/ffffff?text=H"}"
                         alt="${heroe.name}"
                         style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover;">
                    <span>${heroe.name}</span>
                </div>
            </td>
            <td>${winRate}</td>
            <td>${pickRate}</td>
            <td>${banRate}</td>
        `;

        tablaEstadisticas.appendChild(fila);
    });
}

async function inicializarEstadisticas() {
    mensajeEstadisticas.textContent = "Cargando datos base desde OverFast API...";
    try {
        const [heroes, modos] = await Promise.all([
            obtenerHeroesAPI(),
            obtenerModosAPI()
        ]);

        heroesBase = Array.isArray(heroes) ? heroes : [];

        if (Array.isArray(modos)) {
            modos.forEach((modo) => {
                const opcion = document.createElement("option");
                opcion.value = modo.key || modo.name.toLowerCase();
                opcion.textContent = modo.name;
                modoSelect.appendChild(opcion);
            });
        }

        renderizarTabla();
    } catch (error) {
        console.error(error);
        mensajeEstadisticas.textContent = "Error al cargar los datos de estadísticas.";
    }
}

plataformaSelect.addEventListener("change", renderizarTabla);
modoSelect.addEventListener("change", renderizarTabla);
regionSelect.addEventListener("change", renderizarTabla);
document.addEventListener("DOMContentLoaded", inicializarEstadisticas);