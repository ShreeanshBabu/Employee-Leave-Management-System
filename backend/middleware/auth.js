const jwt = require("jsonwebtoken");
const Employee = require("../models/Employee");

async function protect(req, res, next) {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({message: "Not authenticated. Please log in."});

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const employee = await Employee.findById(decoded.id);
        if (!employee) return res.status(401).json({message: "Account no longer exists."});
        req.employee = employee;
        next();
    } catch {
        return res.status(401).json({message: "Invalid or expired session. Please log in again."});
    }
}

function authorize(...roles) {
    return (req, res, next) => {
        if (!req.employee || !roles.includes(req.employee.role)) {
            return res.status(403).json({message: "You do not have permission to perform this action."});
        }
        next();
    };
}

module.exports = {protect, authorize};