import express from "express";
import {registerUser, loginUser, verifyUser, obtenerDashboardPersonal, registrarIngreso, registrarGasto, obtenerCategorias, actualizarPerfil, forgotPassword, resetPassword} from "../controller/user.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

import { uploadAvatar } from '../middleware/upload.middleware.js';

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

router.get("/verify", verifyUser);

router.post("/ingresos", authMiddleware, registrarIngreso);

router.post("/gastos", authMiddleware, registrarGasto);

router.get('/categorias', authMiddleware, obtenerCategorias);

router.get("/resumen", authMiddleware, obtenerDashboardPersonal);
//cambio foto de perfil
router.put('/perfil', authMiddleware, uploadAvatar.single('avatar'), actualizarPerfil);
//ruta para recuperar contraseña
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);


router.get("/protected", authMiddleware, (req, res) => {
  res.status(200).json({ message: "Acceso concedido a la ruta protegida", user: req.user });
});

export default router;