const contenedorModos = document.getElementById("contenedorModos");
const mensajeModos = document.getElementById("mensajeModos");

async function cargarModos() {
    mensajeModos.textContent = "Cargando modos de juego...";

    try {
        const modos = await obtenerModosAPI();
        contenedorModos.innerHTML = "";

        if (!Array.isArray(modos) || modos.length === 0) {
            mensajeModos.textContent = "No hay modos disponibles.";
            return;
        }

        mensajeModos.textContent = `Modos disponibles: ${modos.length}`;

        modos.forEach((modo) => {
            const col = document.createElement("div");
            col.className = "col-md-6 col-lg-4";

            const imagen = modo.screenshot || "https://placehold.co/600x350/1b2833/ffffff?text=Modo+de+Juego";
            const descripcion = modo.description || "Modalidad de juego en Overwatch 2.";

            col.innerHTML = `
                <div class="game-card">
                    <img src="${imagen}" alt="${modo.name}">
                    <div class="card-body">
                        <span class="badge badge-orange">MODO</span>
                        <h4 class="mt-3">${modo.name}</h4>
                        <p class="mb-0">${descripcion}</p>
                    </div>
                </div>
            `;

            contenedorModos.appendChild(col);
        });
    } catch (error) {
        console.error(error);
        mensajeModos.textContent = "Error al cargar los modos de juego.";
    }
}

document.addEventListener("DOMContentLoaded", cargarModos);