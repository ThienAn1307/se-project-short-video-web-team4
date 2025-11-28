const AuthService = require("../services/auth.service");

const AuthController = {
  async register(req, res) {
    try {
      const result = await AuthService.register(req.body);
      res.json(result);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  async login(req, res) {
    try {
      const result = await AuthService.login(req.body);
      res.json(result);
    } catch (err) {
      res.status(401).json({ message: err.message });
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
