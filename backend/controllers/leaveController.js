const Leave = require("../models/Leave");
const Employee = require("../models/Employee");

async function createLeave(req, res) {
  const { leaveType, startDate, endDate, reason } = req.body;
  const leave = await Leave.create({ employee: req.employee._id, leaveType, startDate, endDate, reason });
  res.status(201).json({ message: "Leave request submitted", leave });
}

async function getMyLeaves(req, res) {
  const { status, leaveType, search = "", page = 1, limit = 10 } = req.query;
  const filter = { employee: req.employee._id };
  if (status) filter.status = status;
  if (leaveType) filter.leaveType = leaveType;
  if (search) filter.reason = { $regex: search, $options: "i" };

  const pageNum = Math.max(parseInt(page) || 1, 1);
  const limitNum = Math.min(parseInt(limit) || 10, 50);

  const [leaves, total] = await Promise.all([
    Leave.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Leave.countDocuments(filter),
  ]);
  res.status(200).json({ leaves, pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) } });
}

async function getLeaveById(req, res) {
  const leave = await Leave.findById(req.params.id).populate("employee", "name email department");
  if (!leave) return res.status(404).json({ message: "Leave request not found" });
  const isOwner = String(leave.employee._id) === String(req.employee._id);
  if (!isOwner && req.employee.role !== "manager") return res.status(403).json({ message: "You do not have permission to view this request." });
  res.status(200).json({ leave });
}

async function updateLeave(req, res) {
  const leave = await Leave.findById(req.params.id);
  if (!leave) return res.status(404).json({ message: "Leave request not found" });
  if (String(leave.employee) !== String(req.employee._id)) return res.status(403).json({ message: "You can only edit your own leave requests." });
  if (leave.status !== "Pending") return res.status(400).json({ message: "Only pending requests can be edited." });
  Object.assign(leave, req.body);
  await leave.save();
  res.status(200).json({ message: "Leave request updated", leave });
}

async function cancelLeave(req, res) {
  const leave = await Leave.findById(req.params.id);
  if (!leave) return res.status(404).json({ message: "Leave request not found" });
  if (String(leave.employee) !== String(req.employee._id)) return res.status(403).json({ message: "You can only cancel your own leave requests." });
  if (leave.status !== "Pending") return res.status(400).json({ message: "Only pending requests can be cancelled." });
  leave.status = "Cancelled";
  await leave.save();
  res.status(200).json({ message: "Leave request cancelled", leave });
}

async function getPendingLeaves(req, res) {
  const { search = "", page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(parseInt(page) || 1, 1);
  const limitNum = Math.min(parseInt(limit) || 10, 50);
  const matchStage = { status: "Pending" };

  if (search) {
    const matched = await Employee.find({ name: { $regex: search, $options: "i" } }).select("_id");
    matchStage.employee = { $in: matched.map((e) => e._id) };
  }

  const [leaves, total] = await Promise.all([
    Leave.find(matchStage).populate("employee", "name email department").sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Leave.countDocuments(matchStage),
  ]);
  res.status(200).json({ leaves, pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) } });
}

async function approveLeave(req, res) {
  const leave = await Leave.findById(req.params.id);
  if (!leave) return res.status(404).json({ message: "Leave request not found" });
  if (leave.status !== "Pending") return res.status(400).json({ message: "Only pending requests can be approved." });
  leave.status = "Approved";
  leave.managerComments = req.body.managerComments || "";
  leave.reviewedBy = req.employee._id;
  leave.reviewedAt = new Date();
  leave.ledger.reviewedAt = new Date();
  leave.ledger.decidedAt = new Date();
  await leave.save();
  res.status(200).json({ message: "Leave request approved", leave });
}

async function rejectLeave(req, res) {
  const leave = await Leave.findById(req.params.id);
  if (!leave) return res.status(404).json({ message: "Leave request not found" });
  if (leave.status !== "Pending") return res.status(400).json({ message: "Only pending requests can be rejected." });
  if (!req.body.managerComments?.trim()) return res.status(400).json({ message: "A comment is required when rejecting a request." });
  leave.status = "Rejected";
  leave.managerComments = req.body.managerComments;
  leave.reviewedBy = req.employee._id;
  leave.reviewedAt = new Date();
  leave.ledger.reviewedAt = new Date();
  leave.ledger.decidedAt = new Date();
  await leave.save();
  res.status(200).json({ message: "Leave request rejected", leave });
}

async function getEmployeeDashboard(req, res) {
  const employeeId = req.employee._id;
  const [total, approved, pending, rejected, recent] = await Promise.all([
    Leave.countDocuments({ employee: employeeId }),
    Leave.countDocuments({ employee: employeeId, status: "Approved" }),
    Leave.countDocuments({ employee: employeeId, status: "Pending" }),
    Leave.countDocuments({ employee: employeeId, status: "Rejected" }),
    Leave.find({ employee: employeeId }).sort({ updatedAt: -1 }).limit(5),
  ]);
  res.status(200).json({ stats: { total, approved, pending, rejected }, recentActivity: recent });
}

async function getManagerDashboard(req, res) {
  const [totalEmployees, pending, approved, rejected, recent] = await Promise.all([
    Employee.countDocuments({ role: "employee" }),
    Leave.countDocuments({ status: "Pending" }),
    Leave.countDocuments({ status: "Approved" }),
    Leave.countDocuments({ status: "Rejected" }),
    Leave.find().populate("employee", "name").sort({ updatedAt: -1 }).limit(5),
  ]);
  res.status(200).json({ stats: { totalEmployees, pending, approved, rejected }, recentActivity: recent });
}

module.exports = { createLeave, getMyLeaves, getLeaveById, updateLeave, cancelLeave, getPendingLeaves, approveLeave, rejectLeave, getEmployeeDashboard, getManagerDashboard };