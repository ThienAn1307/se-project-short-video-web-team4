const AuthService = require("../services/auth.service");

const AuthController = {
  async register(req, res) {
    console.log("req.body =", req.body);
    try {
      const result = await AuthService.register(req.body);
      return res.status(201).json(result);
    } catch (err) {
      console.error("REGISTER ERROR:", err);
      return res.status(err.status || 500).json({ 
        message: err.message || "Internal Server Error"
      });
    }
  },

  async login(req, res) {
    try {
      const result = await AuthService.login(req.body);
      return res.status(200).json(result);
    } catch (err) {
      return res.status(err.statusCode || 401).json({
        message: err.message || "Login failed",
      });
    }
  },

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      const result = await AuthService.refresh(refreshToken);
      res.json(result);
    } catch (err) {
      res.status(403).json({ message: err.message });
    }
  },

  async logout(req, res) {
    try {
      const { refreshToken } = req.body;
      await AuthService.logout(refreshToken);
      res.json({ message: "Logged out" });
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },
};

module.exports = AuthController;
