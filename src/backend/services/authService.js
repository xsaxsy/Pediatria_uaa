import bcrypt from "bcryptjs";
import {
    buscarUsuarioPorCorreo,
    crearUsuarioAlumno
} from "../repositories/usuarioRepository.js";

export async function autenticarUsuario(correo, password) {
    const usuario = await buscarUsuarioPorCorreo(
        correo.trim().toLowerCase()
    );

    if (!usuario || !usuario.activo) {
        return null;
    }

    const passwordValida = await bcrypt.compare(
        password,
        usuario.password_hash
    );

    if (!passwordValida) {
        return null;
    }

    // No exponer el hash de la contraseña.
    const { password_hash, ...usuarioSeguro } = usuario;

    return usuarioSeguro;
}

export async function registrarUsuario(nombre, correo, password) {

    // Validar los tipos de datos
    if (
        typeof nombre !== "string" ||
        typeof correo !== "string" ||
        typeof password !== "string"
    ) {
        throw new Error("DATOS_INVALIDOS");
    }

    // Normalizar los datos
    const nombreCompleto = nombre.trim();
    const correoNormalizado = correo.trim().toLowerCase();

    // Validar nombre
    if (!nombreCompleto || nombreCompleto.length > 150) {
        throw new Error("NOMBRE_INVALIDO");
    }

    // Validar correo institucional
    const formatoCorreo = /^al[0-9]{6}@edu\.uaa\.mx$/;

    if (!formatoCorreo.test(correoNormalizado)) {
        throw new Error("CORREO_INVALIDO");
    }

    // Validar contraseña
    if (
        password.length < 8 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        throw new Error("PASSWORD_INVALIDA");
    }

    // Comprobar si el correo ya está registrado
    const usuarioExistente = await buscarUsuarioPorCorreo(
        correoNormalizado
    );

    if (usuarioExistente) {
        throw new Error("CORREO_DUPLICADO");
    }

    // Generar hash de la contraseña
    const passwordHash = await bcrypt.hash(password, 12);

    // Registrar al alumno
    const nuevoUsuario = await crearUsuarioAlumno(
        nombreCompleto,
        correoNormalizado,
        passwordHash
    );

    return nuevoUsuario;
}