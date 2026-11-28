const USUARIOS_HUB = [
    {
        user: "admin",
        pass: "1234",
        rol: "Administrador",
        nombre: "Admin Hub",
        url: "admin.html"
    },
    {
        user: "usuario",
        pass: "1234",
        rol: "Usuario",
        nombre: "Jugador",
        url: "index.html"
    }
];

function obtenerSesionHub() {
    try {
        return JSON.parse(sessionStorage.getItem("sesionOverwatchHub")) || null;
    } catch (error) {
        return null;
    }
}

function iniciarSesionHub(event) {
    event.preventDefault();
    const inputUser = document.getElementById("inputUser")?.value.trim() || "";
    const inputPass = document.getElementById("inputPass")?.value.trim() || "";
    const errorMsg = document.getElementById("errorMsg");

    const encontrado = USUARIOS_HUB.find(
        (u) => u.user === inputUser && u.pass === inputPass
    );

    if (encontrado) {
        sessionStorage.setItem("sesionOverwatchHub", JSON.stringify(encontrado));
        if (errorMsg) errorMsg.classList.add("d-none");
        window.location.href = encontrado.url;
    } else if (errorMsg) {
        errorMsg.classList.remove("d-none");
    }
}

function cerrarSesionHub() {
    sessionStorage.removeItem("sesionOverwatchHub");
    window.location.href = "index.html";
}

function protegerRutaAdmin() {
    const sesion = obtenerSesionHub();
    if (!sesion || sesion.rol !== "Administrador") {
        window.location.href = "login.html";
    }
}

function actualizarNavbarSesion() {
    const sesion = obtenerSesionHub();
    const contenedor = document.getElementById("estadoSesionNav");
    if (!contenedor) return;

    if (sesion) {
        const badgeAdmin = sesion.rol === "Administrador"
            ? `<a href="admin.html" class="btn btn-sm btn-orange me-2">Panel Admin</a>`
            : "";
        contenedor.innerHTML = `
            <span class="text-light small me-2">
                <i class="bi bi-person-badge me-1"></i>${sesion.nombre} (${sesion.rol})
            </span>
            ${badgeAdmin}
            <button type="button" class="btn btn-sm btn-orange" onclick="cerrarSesionHub()">
                Salir
            </button>
        `;
    } else {
        contenedor.innerHTML = `
            <a href="login.html" class="btn btn-sm btn-orange">
                <i class="bi bi-box-arrow-in-right me-1"></i>Iniciar sesión
            </a>
        `;
    }
}
function obtenerFavoritosHub() {
    try {
        return JSON.parse(localStorage.getItem("favoritosHeroesHub") || "[]");
    } catch (error) {
        return [];
    }
}

function alternarFavoritoHeroe(nombreHeroe) {
    const sesion = obtenerSesionHub();
    if (!sesion) {
        window.location.href = "login.html";
        return false;
    }

    const favs = obtenerFavoritosHub();
    const index = favs.indexOf(nombreHeroe);

    if (index >= 0) {
        favs.splice(index, 1);
    } else {
        favs.push(nombreHeroe);
    }

    localStorage.setItem("favoritosHeroesHub", JSON.stringify(favs));
    return index === -1;
}

document.addEventListener("DOMContentLoaded", actualizarNavbarSesion);