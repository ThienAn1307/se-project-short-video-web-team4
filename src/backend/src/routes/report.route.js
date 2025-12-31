const express = require("express");
const router = express.Router();

const reportController = require("../controllers/report.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const adminMiddleware = require("../middlewares/admin.middleware");

// user create report
router.post("/", authMiddleware, reportController.createReport);

// admin view reports
router.get("/", authMiddleware, adminMiddleware, reportController.getReports);

module.exports = router;
