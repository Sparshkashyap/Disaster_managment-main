export class AppError extends Error {
    statusCode;
    code;
    fieldErrors;
    constructor(statusCode, message, code, fieldErrors) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.fieldErrors = fieldErrors;
    }
}
