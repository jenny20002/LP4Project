import express from "express";
import {
  createUser,
  getUsers,
  updateUser,
  deleteUser,
  updateUserPreferences,
   getCurrentUser // nuevo controlador
} from "../controllers/userController.js";
import {authMiddleware} from "../middlewares/authMiddleware.js"; 

const router = express.Router();

// Ruta para obtener usuario autenticado
router.get("/me", authMiddleware, getCurrentUser);

// RUTA para actualizar preferencia de tema 
router.put("/preferences", authMiddleware, updateUserPreferences);

//GET y POST
router.route("/")
  .get(getUsers)
  .post(createUser);

// Ruta con :id para PUT y DELETE
router.route("/:id")
  .put(updateUser)
  .delete(deleteUser);


export default router;
