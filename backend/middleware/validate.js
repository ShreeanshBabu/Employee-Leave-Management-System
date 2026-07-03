const {z} = require("zod");

function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const errors = result.error.issues.map((i) => ({field: i.path.join("."), message: i.message}));
            return res.status(400).json({message: "Validation failed", errors});
        }
        req.body = result.data;
        next();
    };
}

const schemas = {
    login : z.object({
        email: z.string().email("A valid email is required"),
        password: z.string().min(1, "Password is required"),
    }),
    applyLeave: z.object({
        leaveType: z.enum(["Sick", "Casual", "Earned", "Unpaid", "Maternity", "Paternity"]),
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
        reason: z.string().min(5).max(500),
    }),
    updateLeave: z.object({
        leaveType: z.enum(["Sick", "Casual", "Earned", "Unpaid", "Maternity", "Paternity"]).optional(),
        startDate: z.coerce.date().optional(),
        endDate: z.coerce.date().optional(),
        reason: z.string().min(5).max(500).optional(),
    }),
    reviewLeave: z.object({
        managerComments: z.string().max(500).optional().default(""),
    }),
};

module.exports = {validate, schemas};