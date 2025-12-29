const express = require("express");
const router = express.Router();

const AuthController = require("../controllers/auth.controller");

router.post("/auth/register", AuthController.register);
router.post("/auth/login", AuthController.login);
router.post("/auth/token", AuthController.refreshToken);
router.post("/auth/logout", AuthController.logout);

module.exports = router;
