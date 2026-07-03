require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const leaveRoutes = require("./routes/leaveRoutes");

connectDB();
const app = express();

app.use(cors({origin: process.env.CLIENT_URL, credentials: true}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));

// Basic brute-force protection on auth endpoints
const authLimiter = rateLimit({windowMs: 15*60*1000, max: 20});
app.use("/api/auth", authLimiter, authRoutes);

app.use("/api/employee", employeeRoutes);
app.use("/api", leaveRoutes); // /api/leaves, /api/pending-leaves, /api/dashboard/*

app.get("/api/health", (req,res) => res.json({status: "ok"}));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));