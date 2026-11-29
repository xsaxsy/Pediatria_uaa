const formulario = document.querySelector("#form-register");
const nombre = document.querySelector("#nombre");
const matricula = document.querySelector("#matricula");
const password = document.querySelector("#password");
const confirmarPassword = document.querySelector("#confirmar-password");
const mensaje = document.querySelector("#mensaje-error");
const botonRegistro = document.querySelector("#btn-register");

// Permitir únicamente números en la matrícula
matricula.addEventListener("input", () => {
    matricula.value = matricula.value
        .replace(/[^0-9]/g, "")
        .slice(0, 6);
});

// Validar el formulario

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    mensaje.textContent = "";
    mensaje.style.color = "#b42318";

    const nombreCompleto = nombre.value.trim();
    const numeroMatricula = matricula.value;
    const contrasena = password.value;
    const confirmacion = confirmarPassword.value;

    //validacion de nombre completo
    if(!nombreCompleto || nombreCompleto.length > 150){
        mensaje.textContent="Ingresa un nombre completo válido";
        return;
    }

    // Validar matrícula

    if (!/^[0-9]{6}$/.test(numeroMatricula)) {
        mensaje.textContent =
            "La matrícula debe contener 6 dígitos.";
        return;
    }

    // Validar longitud de contraseña

    if (contrasena.length < 8) {
        mensaje.textContent =
            "La contraseña debe tener al menos 8 caracteres.";
        return;
    }

    // Validar coincidencia de contraseñas

    if (contrasena !== confirmacion) {
        mensaje.textContent =
            "Las contraseñas no coinciden.";
        return;
    }

    // Construir correo institucional

    const correo = `al${numeroMatricula}@edu.uaa.mx`;

try {
    botonRegistro.disabled = true;
    botonRegistro.textContent = "Registrando...";

    const respuesta = await fetch("/api/auth/register", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            nombre: nombreCompleto,
            correo: correo,
            password: contrasena
        })
    });

    const datos = await respuesta.json();

    if (!respuesta.ok || !datos.success) {
        mensaje.style.color = "#b42318";
        mensaje.textContent =
            datos.message || "No se pudo crear la cuenta";

        return;
    }

    mensaje.style.color = "#15803d";
    mensaje.textContent = datos.message;

    formulario.reset();

    setTimeout(() => { window.location.href = "/"; }, 2500);

} catch (error) {
    console.error("Error durante el registro:", error);

    mensaje.style.color = "#b42318";
    mensaje.textContent =
        "No se pudo establecer comunicación con el servidor.";

} finally {
    botonRegistro.disabled = false;
    botonRegistro.textContent = "Crear cuenta";
}
});

//Mostrar u ocultar la contraseña
const botonesPassword = document.querySelectorAll(
    ".toggle-password"
);

botonesPassword.forEach((boton) => {
    boton.addEventListener("click", () => {

        const campo = document.getElementById(
            boton.dataset.target
        );

        const mostrar = campo.type === "password";

        campo.type = mostrar ? "text" : "password";

        boton.textContent = mostrar ? "🙈" : "👁";

        boton.setAttribute(
            "aria-label",
            mostrar
                ? "Ocultar contraseña"
                : "Mostrar contraseña"
        );

        boton.setAttribute("aria-pressed", String(mostrar));
    });
});