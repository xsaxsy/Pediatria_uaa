import { registrar } from "../../src/backend/controllers/authController.js";

export default async function handler(req, res) {
    return registrar(req, res);
}