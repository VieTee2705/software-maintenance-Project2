class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    if (typeof statusCode === "string" && typeof message === "number") {
      super(statusCode);
      this.statusCode = message;
    } else {
      super(message || "Lỗi hệ thống");
      this.statusCode = typeof statusCode === "number" ? statusCode : 500;
    }
    this.details = details;
  }
}

export default ApiError;
