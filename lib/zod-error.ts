import { ZodError } from 'zod'

export function formatZodError(error: ZodError): string {
  return error.errors
    .map((err) => `${err.path.join('.')}: ${err.message}`)
    .join(', ')
}

export function createValidationError(message: string, field?: string) {
  return {
    error: 'VALIDATION_ERROR',
    message,
    field,
    timestamp: new Date().toISOString(),
  }
}

export function createApiError(
  message: string,
  statusCode: number = 400,
  details?: any
) {
  return {
    error: 'API_ERROR',
    message,
    statusCode,
    details,
    timestamp: new Date().toISOString(),
  }
}
