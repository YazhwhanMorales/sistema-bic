const express = require("express");
const router = express.Router();
const { login, obtenerPerfil } = require("../controllers/authController");
const { protegerRuta } = require("../middleware/authMiddleware");

router.post("/login", login);
router.get("/perfil", protegerRuta, obtenerPerfil);

module.exports = router;
