import axiosClient from "../utils/axiosClient";

/**
 * Report Service - Xử lý các nghiệp vụ liên quan đến báo cáo vi phạm
 */
export const reportService = {
    /**
     * Tạo báo cáo mới
     * @param {Object} reportData - {
     *   reported_type: "video" | "comment" | "user",
     *   reported_id: string,
     *   reason: "spam" | "harassment" | "hate_speech" | "violence" | "nudity" | "copyright" | "other",
     *   description: string (optional)
     * }
     * @returns {Promise} - { success: true, data: report }
     */
    createReport: async (reportData) => {
        try {
            const response = await axiosClient.post("/reports", reportData);
            return response;
        } catch (error) {
            if (error.response) {
                throw new Error(error.response.data.message || "Lỗi khi tạo báo cáo");
            }
            throw new Error("Lỗi kết nối đến server");
        }
    },

    /**
     * Lấy danh sách báo cáo (Admin only)
     * @param {Object} params - {
     *   page: number,
     *   limit: number,
     *   status: "pending" | "reviewing" | "resolved" | "rejected",
     *   reported_type: "video" | "comment" | "user"
     * }
     * @returns {Promise} - { success: true, data: { reports, page, limit, total, pages } }
     */
    getReports: async (params = {}) => {
        try {
            const { page = 1, limit = 20, status, reported_type } = params;
            const queryParams = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString(),
            });

            if (status) {
                queryParams.append("status", status);
            }
            if (reported_type) {
                queryParams.append("reported_type", reported_type);
            }

            const response = await axiosClient.get(
                `/reports?${queryParams.toString()}`
            );
            return response;
        } catch (error) {
            if (error.response) {
                throw new Error(
                    error.response.data.message || "Lỗi khi lấy danh sách báo cáo"
                );
            }
            throw new Error("Lỗi kết nối đến server");
        }
    },

    /**
     * Lấy chi tiết một báo cáo (Admin only)
     * @param {number} reportId - ID của báo cáo
     * @returns {Promise} - { success: true, data: report }
     */
    getReportById: async (reportId) => {
        try {
            const response = await axiosClient.get(`/reports/${reportId}`);
            return response;
        } catch (error) {
            if (error.response) {
                throw new Error(
                    error.response.data.message || "Lỗi khi lấy chi tiết báo cáo"
                );
            }
            throw new Error("Lỗi kết nối đến server");
        }
    },

    /**
     * Cập nhật trạng thái báo cáo (Admin only)
     * @param {number} reportId - ID của báo cáo
     * @param {Object} updateData - {
     *   status: "pending" | "reviewing" | "resolved" | "rejected"
     * }
     * @returns {Promise} - { success: true, data: report }
     */
    updateReportStatus: async (reportId, updateData) => {
        try {
            const response = await axiosClient.put(`/reports/${reportId}`, updateData);
            return response;
        } catch (error) {
            if (error.response) {
                throw new Error(
                    error.response.data.message || "Lỗi khi cập nhật báo cáo"
                );
            }
            throw new Error("Lỗi kết nối đến server");
        }
    },

    /**
     * Các constants cho dropdown và validation
     */
    REPORTED_TYPES: ["video", "comment", "user"],

    REPORT_REASONS: [
        { value: "spam", label: "Spam" },
        { value: "harassment", label: "Quấy rối" },
        { value: "hate_speech", label: "Phát ngôn thù địch" },
        { value: "violence", label: "Bạo lực" },
        { value: "nudity", label: "Nội dung khỏa thân" },
        { value: "copyright", label: "Vi phạm bản quyền" },
        { value: "other", label: "Lý do khác" },
    ],

    REPORT_STATUSES: [
        { value: "pending", label: "Chờ xử lý", color: "yellow" },
        { value: "reviewing", label: "Đang xem xét", color: "blue" },
        { value: "resolved", label: "Đã giải quyết", color: "green" },
        { value: "rejected", label: "Từ chối", color: "red" },
    ],

    /**
     * Lấy label của reason
     */
    getReasonLabel: (reason) => {
        const found = reportService.REPORT_REASONS.find((r) => r.value === reason);
        return found ? found.label : reason;
    },

    /**
     * Lấy thông tin status
     */
    getStatusInfo: (status) => {
        return (
            reportService.REPORT_STATUSES.find((s) => s.value === status) || {
                value: status,
                label: status,
                color: "gray",
            }
        );
    },
};
