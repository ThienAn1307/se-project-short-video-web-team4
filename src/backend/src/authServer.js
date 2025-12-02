require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.route");

const app = express();

app.use(cors());
app.use(express.json());

// mount route
app.use("/auth", authRoutes);

const PORT = process.env.AUTH_PORT || 5001;

const startServer = async () => {
  // connect mongodb
  require("./config/auth.js");

  // start app
  app.listen(PORT, () => {
    console.log(`🚀 Auth server running on http://localhost:${PORT}`);
  });
};

startServer();


