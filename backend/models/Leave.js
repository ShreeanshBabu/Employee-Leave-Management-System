const mongoose = require("mongoose");

/**
 * Foreign Keys: employee -> Employee._id, reviewedBy -> Employee._id (manager).
 * `ledger` gives a lightweight audit trail of state transitions, on top of
 * the mutable `status` field.
 */
const leaveSchema = new mongoose.Schema(
    {
        employee: {type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true, index: true},
        leaveType: {type: String, enum: ["Sick", "Casual", "Earned", "Unpaid", "Maternity", "Paternity"], required: true},
        startDate: {type: Date, required: true},
        endDate: {type: Date, required: true},
        reason: {type: String, required: true, maxlength: 500},
        status: {type: String, enum: ["Pending", "Approved", "Rejected", "Cancelled"], default: "Pending", index: true},
        managerComments: {type: String, maxlength: 500, default: ""},
        reviewedBy: {type: mongoose.Schema.Types.ObjectId, ref: "Employee", default: null},
        reviewedAt: {type: Date, default: null},
        ledger: {
            requestedAt: {type: Date, default: Date.now},
            reviewedAt: {type: Date, default: null},
            decidedAt: {type: Date, default: null},
        },
    },
    {timestamps: true}
);

leaveSchema.index({employee: 1, status: 1, createdAt: -1});

leaveSchema.pre("validate", function (next) {
    if (this.startDate && this.endDate && this.endDate < this.startDate) {
        return next(new Error("End date cannot be before start date"));
    }
    next();
});

module.exports = mongoose.model("Leave", leaveSchema);