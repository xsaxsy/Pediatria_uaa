import {
    login,
    registrar
} from "../src/backend/controllers/authController.js";

import {
    autorizarRoles,
    verificarAutenticacion
} from "../src/backend/validators/authMiddleware.js";

export default async function handler(req, res) {
    const { action } = req.query;

    res.setHeader("Cache-Control", "private, no-store");

    switch (action) {
        case "login":
            return login(req, res);

        case "register":
            return registrar(req, res);

        case "logout":
            return cerrarSesion(req, res);

        case "me":
            return consultarSesion(req, res);

        case "admin":
            return verificarAdmin(req, res);

        default:
            return res.status(404).json({
                success: false,
                message: "Ruta no encontrada"
            });
    }
}

// Cerrar sesión
async function cerrarSesion(req, res) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");

        return res.status(405).json({
            success: false,
            message: "Método no permitido"
        });
    }

    res.setHeader(
        "Set-Cookie",
        "session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
    );

    return res.status(200).json({
        success: true,
        message: "Sesión cerrada correctamente"
    });
}

// Consultar sesión actual
async function consultarSesion(req, res) {
    res.setHeader("Vary", "Cookie");

    if (req.method !== "GET") {
        res.setHeader("Allow", "GET");

        return res.status(405).json({
            success: false,
            message: "Método no permitido"
        });
    }

    try {
        const sesion = await verificarAutenticacion(req, res);

        if (!sesion) {
            return;
        }

        return res.status(200).json({
            success: true,
            message: "Sesión válida",
            usuario: {
                id_usuario: sesion.id_usuario,
                rol: sesion.rol
            }
        });

    } catch (error) {
        console.error("Error al verificar la sesión:", error);

        return res.status(500).json({
            success: false,
            message: "No se pudo verificar la sesión"
        });
    }
}

// Verificar permisos administrativos
async function verificarAdmin(req, res) {
    if (req.method !== "GET") {
        res.setHeader("Allow", "GET");

        return res.status(405).json({
            success: false,
            message: "Método no permitido"
        });
    }

    try {
        const sesion = await autorizarRoles(
            req,
            res,
            ["Administrativo"]
        );

        if (!sesion) {
            return;
        }

        return res.status(200).json({
            success: true,
            message: "Acceso administrativo autorizado"
        });

    } catch (error) {
        console.error("Error al verificar permisos:", error);

        return res.status(500).json({
            success: false,
            message: "No se pudieron verificar los permisos"
        });
    }
}