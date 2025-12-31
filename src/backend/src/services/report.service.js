const Report = require("../models/Report_mysql");

const VALID_REPORTED_TYPES = ["video", "comment", "user"];
const VALID_REASONS = [
    "spam",
    "harassment",
    "hate_speech",
    "violence",
    "nudity",
    "copyright",
    "other"
];

class ReportService {
    // create report
    static async createReport({
        reporterId,
        reportedType,
        reportedId,
        reason,
        description
    }) {
        if (!VALID_REPORTED_TYPES.includes(reportedType)) {
            throw new Error("Invalid reported type");
        }

        if (!VALID_REASONS.includes(reason)) {
            throw new Error("Invalid report reason");
        }

        if (!reportedId) {
            throw new Error("Reported id is required");
        }

        return Report.create({
            reporter_id: reporterId,
            reported_type: reportedType,
            reported_id: reportedId,
            reason,
            description: description || null
        });
    }

    // admin get reports
    static async getReports({
        page = 1,
        limit = 20,
        status,
        reportedType
    }) {
        const offset = (page - 1) * limit;

        const where = {};
        if (status) where.status = status;
        if (reportedType) where.reported_type = reportedType;

        const { count, rows } = await Report.findAndCountAll({
            where,
            limit,
            offset,
            order: [["created_at", "DESC"]]
        });

        return {
            reports: rows,
            page,
            limit,
            total: count,
            pages: Math.ceil(count / limit)
        };
    }
}

module.exports = ReportService;
