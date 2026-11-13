// Errors the app knows how to explain. Each carries a stable code (for the client) and an HTTP status.
// Services and providers throw these; only the error handler turns them into HTTP responses.

export class AppError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, status: number, message: string) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.status = status;
  }
}

export class ValidationError extends AppError {
  constructor(message = 'The request is not valid.') {
    super('invalid_request', 400, message);
  }
}

export class PayloadTooLargeError extends AppError {
  constructor() {
    super('payload_too_large', 413, 'The request body is too large.');
  }
}

export class RateLimitedError extends AppError {
  constructor() {
    super('rate_limited', 429, 'Too many requests. Try again in a few minutes.');
  }
}

export class AiUnavailableError extends AppError {
  constructor(message = 'The AI service is not available right now.') {
    super('ai_unavailable', 502, message);
  }
}

export class AiRefusedError extends AppError {
  constructor() {
    super('ai_refused', 502, 'The AI service declined to answer this request.');
  }
}

export class ConfigError extends AppError {
  constructor(message: string) {
    super('server_misconfigured', 500, message);
  }
}
