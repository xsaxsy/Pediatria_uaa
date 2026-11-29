import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

export async function buscarUsuarioPorCorreo(correo) {
    const resultado = await sql`
        SELECT
            u.id_usuario,
            u.nombre,
            u.correo,
            u.password_hash,
            u.activo,
            r.nombre AS rol
        FROM usuario u
        INNER JOIN rol r
            ON r.id_rol = u.id_rol
        WHERE LOWER(u.correo) = LOWER(${correo.trim()})
        LIMIT 1
    `;

    return resultado[0] ?? null;
}

//Aqui estamos registrando al alumno nuevo
export async function crearUsuarioAlumno(nombre, correo, passwordHash){
    const resultado = await sql`
        INSERT INTO usuario (
            id_rol,
            id_grupo,
            nombre,
            correo,
            password_hash,
            activo
        )
        VALUES (
            (SELECT id_rol FROM rol WHERE nombre = 'Alumno'),
            NULL,
            ${nombre},
            ${correo.trim().toLowerCase()},
            ${passwordHash},
            TRUE
        )
        RETURNING
            id_usuario,
            id_rol,
            id_grupo,
            nombre,
            correo,
            activo
    `;

    return resultado[0] ?? null;
}