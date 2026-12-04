
// A custom Error subclass that carries an HTTP status code.
// Instead of manually writing res.status(400).json(...) inside every controller, by just writing `throw new AppError('message', 400)` and letting the central error handler in server.js turn it into the right response.

export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}