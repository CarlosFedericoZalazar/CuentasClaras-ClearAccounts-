import express from "express";
import {registerUser, loginUser, verifyUser, obtenerDashboardPersonal, registrarIngreso, registrarGasto, obtenerCategorias} from "../controller/user.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

router.get("/verify", verifyUser);

router.post("/ingresos", authMiddleware, registrarIngreso);

router.post("/gastos", authMiddleware, registrarGasto);

router.get('/categorias', authMiddleware, obtenerCategorias);

router.get("/resumen", authMiddleware, obtenerDashboardPersonal);

router.get("/protected", authMiddleware, (req, res) => {
  res.status(200).json({ message: "Acceso concedido a la ruta protegida", user: req.user });
});

export default router;