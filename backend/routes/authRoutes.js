const express = require("express");
const router = express.Router();
const {login, logout, getMe} = require("../controllers/authController");
const {protect} = require("../middleware/auth");
const {validate, schemas} = require("../middleware/validate");
const {asyncHandler} = require("../middleware/errorHandler");

router.post("/login", validate(schemas.login), asyncHandler(login));
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);

module.exports = router;