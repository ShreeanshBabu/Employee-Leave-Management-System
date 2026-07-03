const Employee = require("../models/Employee");

async function getEmployees(req, res) {
    const {search = "", department, page = 1, limit = 10} = req.query;
    const filter = {};
    if (search) filter.$or = [{name: {$regex: search, $options: "i"}}, {email: {$regex: search, $options: "i"}}];
    if (department) filter.department = department;

    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(parseInt(limit) || 10, 50);

    const [employees, total] = await Promise.all([
        Employee.find(filter).skip((pageNum - 1)*limitNum).limit(limitNum).toSorted({name: 1}),
        Employee.countDocuments(filter),
    ]);

    res.status(200).json({employees, pagination: {total, page: pageNum, limit: limitNum, pages: Math.ceil(total/limitNum)}});
}

async function getEmployeeById(req, res) {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({message: "Employee not found"});
    if (req.employee.role !== "manager" && String(req.employee._id) !== req.params.id) {
        return res.status(403).json({message: "You do not have permission to view this profile."});
    }
    res.status(200).json({employee});
}

module.exports = {getEmployees, getEmployeeById};