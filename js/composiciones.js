const seleccionarMapa = document.getElementById("seleccionarMapa");
const seleccionarEstilo = document.getElementById("seleccionarEstilo");
const mensajeComposiciones = document.getElementById("mensajeComposiciones");
const contenedorComposiciones = document.getElementById("contenedorComposiciones");

const COMPOSICIONES_BASE = [
    {
        titulo: "Dive Rápido",
        estilo: "agresiva",
        roles: "1 Tanque · 2 Daño · 2 Apoyo",
        heroes: "Winston, Tracer, Genji, Kiriko, Lúcio",
        descripcion: "Ideal para presionar líneas traseras, tomar altura rápido y castigar objetivos aislados."
    },
    {
        titulo: "Búnker / Control de Zona",
        estilo: "defensiva",
        roles: "1 Tanque · 2 Daño · 2 Apoyo",
        heroes: "Sigma, Bastion, Mei, Baptiste, Mercy",
        descripcion: "Enfocada en sostener ángulos cerrados, absorber presión y castigar avances frontales."
    },
    {
        titulo: "Poke de Largo Alcance",
        estilo: "equilibrada",
        roles: "1 Tanque · 2 Daño · 2 Apoyo",
        heroes: "Sigma, Ashe, Sojourn, Ana, Brigitte",
        descripcion: "Permite desgastar al rival antes del choque directo manteniendo buena cobertura defensiva."
    },
    {
        titulo: "Rush / Choque Frontal",
        estilo: "agresiva",
        roles: "1 Tanque · 2 Daño · 2 Apoyo",
        heroes: "Reinhardt, Reaper, Mei, Baptiste, Lúcio",
        descripcion: "Busca cerrar distancia en grupo con velocidad y sostén para ganar combates en espacios cerrados."
    }
];

let mapasDisponibles = [];

function renderizarComposiciones() {
    const mapaElegido = seleccionarMapa.value;
    const estiloElegido = seleccionarEstilo.value;

    contenedorComposiciones.innerHTML = "";

    const filtradas = COMPOSICIONES_BASE.filter((comp) =>
        !estiloElegido || comp.estilo === estiloElegido
    );

    if (filtradas.length === 0) {
        mensajeComposiciones.textContent = "No hay composiciones para el estilo seleccionado.";
        return;
    }

    const textoMapa = mapaElegido ? `Mapa: ${mapaElegido}` : "Todos los mapas";
    mensajeComposiciones.textContent = `${textoMapa} · ${filtradas.length} composición(es) encontrada(s).`;

    filtradas.forEach((comp) => {
        const col = document.createElement("div");
        col.className = "col-md-6";

        const etiquetaMapa = mapaElegido
            ? `<p class="small text-secondary mb-2">Recomendada para: <strong>${mapaElegido}</strong></p>`
            : `<p class="small text-secondary mb-2">Apta para múltiples mapas</p>`;

        col.innerHTML = `
            <div class="game-card">
                <div class="card-body">
                    <span class="badge badge-orange">${comp.estilo.toUpperCase()}</span>
                    <h4 class="mt-3">${comp.titulo}</h4>
                    ${etiquetaMapa}
                    <p>${comp.descripcion}</p>
                    <p class="mb-1"><strong>Estructura:</strong> ${comp.roles}</p>
                    <p class="mb-0"><strong>Héroes sugeridos:</strong> ${comp.heroes}</p>
                </div>
            </div>
        `;

        contenedorComposiciones.appendChild(col);
    });
}

async function cargarMapasParaSelect() {
    try {
        const mapas = await obtenerMapasAPI();
        mapasDisponibles = Array.isArray(mapas) ? mapas : [];

        mapasDisponibles.forEach((mapa) => {
            const opcion = document.createElement("option");
            opcion.value = mapa.name;
            opcion.textContent = mapa.name;
            seleccionarMapa.appendChild(opcion);
        });
    } catch (error) {
        console.error(error);
    } finally {
        renderizarComposiciones();
    }
}

seleccionarMapa.addEventListener("change", renderizarComposiciones);
seleccionarEstilo.addEventListener("change", renderizarComposiciones);
document.addEventListener("DOMContentLoaded", cargarMapasParaSelect);