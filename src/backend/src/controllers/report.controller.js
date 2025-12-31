const ReportService = require("../services/report.service");

class ReportController {
    // POST /api/reports
    async createReport(req, res) {
        try {
            const reporterId = req.user.id;
            const { reported_type, reported_id, reason, description } = req.body;

            const report = await ReportService.createReport({
                reporterId,
                reportedType: reported_type,
                reportedId: reported_id,
                reason,
                description
            });

            res.status(201).json({
                success: true,
                data: report
            });
        } catch (err) {
            res.status(400).json({
                success: false,
                message: err.message
            });
        }
    }

    // GET /api/reports (admin)
    async getReports(req, res) {
        try {
            const { page, limit, status, reported_type } = req.query;

            const result = await ReportService.getReports({
                page,
                limit,
                status,
                reportedType: reported_type
            });

            res.json({
                success: true,
                data: result
            });
        } catch (err) {
            res.status(500).json({
                success: false,
                message: err.message
            });
        }
    }
}

module.exports = new ReportController();
