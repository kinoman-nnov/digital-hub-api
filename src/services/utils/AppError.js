export class AppError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
    this.isOperational = true; // Ошибка в бизнес-логике
    // Исключаем вызов конструктора AppError из стектрейса, чтобы лог указывал сразу на место выброса ошибки
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'Некорректный запрос') {
    return new AppError(400, message, 'BAD_REQUEST');
  }

  static unauthorized(message = 'Ошибка авторизации') {
    return new AppError(401, message, 'UNAUTHORIZED');
  }

  static forbidden(message = 'Доступ запрещен') {
    return new AppError(403, message, 'FORBIDDEN');
  }

  static notFound(message = 'Ресурс не найден') {
    return new AppError(404, message, 'NOT_FOUND');
  }

  static conflict(message = 'Конфликт данных') {
    return new AppError(409, message, 'CONFLICT');
  }
}