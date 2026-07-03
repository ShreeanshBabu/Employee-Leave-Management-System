const express = require("express");
const router = express.Router();
const {
    createLeave, getMyLeaves, getLeaveById, updateLeave, cancelLeave, getPendingLeaves,
    approveLeave, rejectLeave, getEmployeeDashboard, getManagerDashboard,
} = require("../controllers/leaveController");
const {protect, authorize} = require("../middleware/auth");
const {validate, schemas} = require("../middleware/validate");
const {asyncHandler} = require("../middleware/errorHandler");

router.post("/leaves", protect, validate(schemas.applyLeave), asyncHandler(createLeave));
router.get("/leaves", protect, asyncHandler(getMyLeaves));
router.get("/leaves/:id", protect, asyncHandler(getLeaveById));
router.put("/leaves/:id", protect, validate(schemas.updateLeave), asyncHandler(updateLeave));
router.delete("/leaves/:id", protect, asyncHandler(cancelLeave));

router.get("/pending-leaves", protect, authorize("manager"), asyncHandler(getPendingLeaves));
router.put("/leaves/:id/approve", protect, authorize("manager"), validate(schemas.reviewLeave), asyncHandler(approveLeave));
router.put("/leaves/:id/reject", protect, authorize("manager"), validate(schemas.reviewLeave), asyncHandler(rejectLeave));

router.get("/dashboard/employee", protect, asyncHandler(getEmployeeDashboard));
router.get("/dashboard/manager", protect, authorize("manager"), asyncHandler(getManagerDashboard));

module.exports = router;