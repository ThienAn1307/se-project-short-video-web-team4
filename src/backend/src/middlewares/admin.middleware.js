const Admin = require("../models/Admin_mysql");

/**
 * Admin Middleware
 * Kiểm tra xem user hiện tại có phải là admin không
 */
const adminMiddleware = async (req, res, next) => {
  try {
    // req.user đã được set bởi authMiddleware
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - User not authenticated",
      });
    }

    // Kiểm tra xem user có phải admin không
    const admin = await Admin.findOne({
      where: { user_id: req.user.id },
    });

    if (!admin) {
      return res.status(403).json({
        success: false,
        message: "Forbidden - Admin access required",
      });
    }

    // Thêm thông tin admin vào request
    req.admin = {
      id: admin.admin_id,
      userId: admin.user_id,
      role: admin.role,
      permissions: admin.permissions,
    };

    next();
  } catch (error) {
    console.error("Admin middleware error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = adminMiddleware;
