async function cargarResumenInicio() {
    try {
        const [heroes, mapas] = await Promise.all([
            obtenerHeroesAPI(),
            obtenerMapasAPI()
        ]);
        console.log(`Overwatch Hub listo: ${heroes.length} héroes y ${mapas.length} mapas cargados.`);
    } catch (error) {
        console.warn("No se pudo precargar el resumen inicial:", error);
    }
}

async function cargarImagenesMapasYModos() {
    const imgMapa = document.getElementById("imgMapaInicio");
    const imgModo = document.getElementById("imgModoInicio");

    try {
        if (imgMapa) {
            const mapas = await obtenerMapasAPI();
            if (Array.isArray(mapas) && mapas.length > 0) {
                const conCaptura = mapas.filter((m) => m.screenshot && m.screenshot.startsWith("http"));
                if (conCaptura.length > 0) {
                    const elegidos = [...conCaptura].sort(() => Math.random() - 0.5);
                    let indice = 0;

                    const probarSiguienteMapa = () => {
                        if (indice >= elegidos.length) {
                            imgMapa.onerror = null;
                            imgMapa.src = "img/mapas.jpg";
                            imgMapa.alt = "Mapas";
                            return;
                        }
                        const candidato = elegidos[indice++];
                        imgMapa.alt = candidato.name || "Mapas";
                        imgMapa.src = candidato.screenshot;
                    };

                    imgMapa.onerror = probarSiguienteMapa;
                    probarSiguienteMapa();
                }
            }
        }
    } catch (error) {
        console.error("Error al cargar imagen de mapa:", error);
    }

    try {
        if (imgModo) {
            const modos = await obtenerModosAPI();
            if (Array.isArray(modos) && modos.length > 0) {
                const conIcono = modos.filter((md) => md.icon && md.icon.startsWith("http"));
                if (conIcono.length > 0) {
                    const elegido = conIcono[Math.floor(Math.random() * conIcono.length)];
                    imgModo.onerror = () => {
                        imgModo.onerror = null;
                        imgModo.src = "img/modos.jpg";
                    };
                    imgModo.src = elegido.icon;
                    imgModo.alt = elegido.name || "Modos de juego";
                }
            }
        }
    } catch (error) {
        console.error("Error al cargar imagen de modo:", error);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (typeof cargarResumenInicio === "function") {
        cargarResumenInicio();
    }
    cargarImagenesMapasYModos();
});

document.addEventListener("DOMContentLoaded", cargarResumenInicio);