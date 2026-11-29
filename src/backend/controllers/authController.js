import {
    autenticarUsuario,
    registrarUsuario
} from "../services/authService.js";
import { crearSesion } from "../services/sessionService.js";

export async function login(req, res) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");

        return res.status(405).json({
            success: false,
            message: "Método no permitido"
        });
    }

    try {
        const { correo, password } = req.body ?? {};

        if (
            typeof correo !== "string" ||
            typeof password !== "string" ||
            !correo.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Debes proporcionar correo y contraseña"
            });
        }

        const usuario = await autenticarUsuario(correo, password);

        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: "Correo o contraseña incorrectos"
            });
        }

        const token = await crearSesion(usuario);

        res.setHeader(
            "Set-Cookie",
            `session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=7200`
        );

        return res.status(200).json({
            success: true,
            message: "Inicio de sesión correcto",
            usuario
        });
    } catch (error) {
        console.error("Error durante el inicio de sesión:", error);

        return res.status(500).json({
            success: false,
            message: "Ocurrió un error al iniciar sesión"
        });
    }
}

export async function registrar(req, res) {

    // Permitir únicamente solicitudes POST
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");

        return res.status(405).json({
            success: false,
            message: "Método no permitido"
        });
    }

    try {
        const { nombre, correo, password } = req.body ?? {};

        // Registrar al alumno mediante el servicio
        const usuario = await registrarUsuario(
            nombre,
            correo,
            password
        );

        return res.status(201).json({
            success: true,
            message: "Cuenta creada. Ya puedes iniciar sesión.",
            usuario
        });

    } catch (error) {

        switch (error.message) {

            case "DATOS_INVALIDOS":
                return res.status(400).json({
                    success: false,
                    message: "Debes completar todos los campos"
                });

            case "NOMBRE_INVALIDO":
                return res.status(400).json({
                    success: false,
                    message: "Ingresa un nombre completo válido"
                });

            case "CORREO_INVALIDO":
                return res.status(400).json({
                    success: false,
                    message: "Ingresa un correo institucional válido"
                });

            case "PASSWORD_INVALIDA":
                return res.status(400).json({
                    success: false,
                    message: "La contraseña debe tener al menos 8 caracteres y no superar 72 bytes"
                });

            case "CORREO_DUPLICADO":
                return res.status(409).json({
                    success: false,
                    message: "El correo ya se encuentra registrado"
                });
        }

        // Manejar posibles registros simultáneos
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "Ya existe un registro con esos datos"
            });
        }

        console.error("Error durante el registro:", error);

        return res.status(500).json({
            success: false,
            message: "Ocurrió un error al registrar la cuenta"
        });
    }
}