export class AppError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
    this.isOperational = true; // Ошибка в бизнес-логике
    // Исключаем вызов конструктора AppError из стектрейса, чтобы лог указывал сразу на место выброса ошибки
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'Некорректный запрос', code = 'BAD_REQUEST') {
    return new AppError(400, message, code);
  }

  static unauthorized(message = 'Ошибка авторизации', code = 'UNAUTHORIZED') {
    return new AppError(401, message, code);
  }

  static forbidden(message = 'Доступ запрещен', code = 'FORBIDDEN') {
    return new AppError(403, message, code);
  }

  static notFound(message = 'Ресурс не найден', code = 'NOT_FOUND') {
    return new AppError(404, message, code);
  }

  static conflict(message = 'Конфликт данных', code = 'CONFLICT') {
    return new AppError(409, message, code);
  }

  static payloadTooLarge(message = 'Превышен размер запроса', code = 'PAYLOAD_TOO_LARGE') {
    return new AppError(413, message, code);
  }

  static unprocessable(message = 'Необрабатываемый запрос', code = 'UNPROCESSABLE_ENTITY') {
    return new AppError(422, message, code);
  }
}