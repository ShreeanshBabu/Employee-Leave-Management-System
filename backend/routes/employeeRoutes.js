const express = require("express");
const router = express.Router();
const {getEmployees, getEmployeeById} = require("../controllers/employeeController");
const {protect, authorize} = require("../middleware/auth");
const {asyncHandler} = require("../middleware/errorHandler")

router.get("/", protect, authorize("manager"), asyncHandler(getEmployees));
router.get("/:id", protect, asyncHandler(getEmployeeById));

module.exports = router;