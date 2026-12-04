
const AuditLog = require("../models/AuditLog");

const getAuditLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      action,
      entityType,
    } = req.query;

    const filter = {};

    if (action) {
      filter.action = { $regex: action, $options: "i" };
    }

    if (entityType) {
      filter.entityType = entityType;
    }

    const currentPage = Math.max(1, Number(page));
    const perPage = Math.min(100, Math.max(1, Number(limit)));

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .populate("actorId", "name email role")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * perPage)
        .limit(perPage)
        .lean(),

      AuditLog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Audit logs fetched successfully",
      logs,
      pagination: {
        total,
        page: currentPage,
        limit: perPage,
        totalPages: Math.ceil(total / perPage),
      },
    });
  } catch (error) {
    console.error("Get Audit Logs Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch audit logs",
    });
  }
};

module.exports = {
  getAuditLogs,
};
