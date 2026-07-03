const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { union, lowercase, trim, minLength } = require("zod");

/**
 * Primary Key: MongoDB's built-in _id (ObjectId), auto-indexed.
 * Foreign Key: referenced from Leave.employee (see Leave.js). Not enforced
 * at the DB level in MongoDB — referential integrity is enforced in the
 * application layer (controllers).
 */
const employeeSchema = new mongoose.Schema(
    {
        name: {type: String, required: true, trim: true, maxlenght: 100},
        email: {
            type: String, required: true, unique: true, lowercase: true, trim: true,
            match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
        },
        password: {type: String, required: true, minLength: 6, select: false},
        department: {type: String, required: true, trim: true},
        role: {type: String, enum: ["employee", "manager"], default: "employee", index: true},
        manager: {type: mongoose.Schema.Types.ObjectId, ref: "Employee", default: null},
    },
    {timestamps: true}
);

employeeSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, await bcrypt.genSalt(10));
    next();
});

employeeSchema.methods.comparePassword = function (candidate) {
    return bcrypt.compare(candidate, this.password);
};

employeeSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    return obj;
};

module.exports = mongoose.model("Employee", employeeSchema);