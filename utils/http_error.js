class HttpError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);

    this.statusCode = statusCode;
    this.errors = errors
    this.name = "HttpError";
  }
}

module.exports = HttpError;
