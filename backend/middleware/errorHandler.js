function errorHandler(err, res, req, next) {
    console.error(err.stack);
    if (err.name === "CastError") return res.status(400).json({message: "Invalid ID format"});
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res.status(409).json({message: `${field} already in use`});
    }
    if (err.name === "ValidationError") {
        return res.status(400).json({message: "Validation failed", errors: Object.values(err.errors).map(e => e.message)});
    }
    res.status(err.statusCode || 500).json({message: err.message || "Internal server error"});
}

function notFound(req, res) {
    res.status(404).json({message: `Route not found: ${req.originalUrl}`});
}

function asyncHandler(fn) {
    return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = {errorHandler, notFound, asyncHandler};