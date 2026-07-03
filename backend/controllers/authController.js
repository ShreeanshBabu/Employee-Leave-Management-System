const Employee = require("../models/Employee");
const generateToken = require("../utils/generateToken");

async function login(req, res) {
    const {email, password} = req.body;
    const employee = await Employee.findOne({email}).select("+password");

    if (!employee || !(await employee.comparePassword(password))) {
        return res.status(401).json({message: "Invalid email or password"});
    }

    generateToken(res, employee._id, employee.role);
    res.status(200).json({
        message: "Logged in successfully",
        employee: {id: employee._id, name: employee.name, email: employee.email, role: employee.role, department: employee.department},
    });
}

function logout(req, res) {
    res.clearCookie("token", {httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict"});
    res.status(200).json({message: "Logged out Successfully"});
}

function getMe(req, res) {
    res.status(200).json({employee: req.employee});
}

module.exports = {login, logout, getMe};