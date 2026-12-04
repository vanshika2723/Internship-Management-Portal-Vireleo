
const AuditLog = require("../models/AuditLog");

const logAudit = async ({
  actorId,
  action,
  entityType,
  entityId,
  before = null,
  after = null,
  reason = "",
}) => {
  try {
    if (!actorId || !action || !entityType || !entityId) {
      console.error("Audit log skipped: Required fields missing");
      return;
    }

    await AuditLog.create({
      actorId,
      action,
      entityType,
      entityId,
      before,
      after,
      reason,
    });
  } catch (error) {
    // Audit failure should not interrupt the main operation.
    console.error("Audit Log Error:", error.message);
  }
};

module.exports = logAudit;
