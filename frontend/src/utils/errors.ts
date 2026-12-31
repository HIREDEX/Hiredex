type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  readonly fieldErrors: FieldErrors;

  constructor(
    message: string,
    readonly status: number = 500,
    fieldErrors: FieldErrors = {},
    readonly traceId?: string
  ) {
    super(message);
    this.name = 'ApiError';
    this.fieldErrors = fieldErrors;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static forbidden(message = 'You do not have permission to perform this action.'): ApiError {
    return new ApiError(message, 403);
  }

  static notFound(message: string): ApiError {
    return new ApiError(message, 404);
  }

  static conflict(message: string): ApiError {
    return new ApiError(message, 409);
  }

  static validation(message: string, fieldErrors: FieldErrors = {}): ApiError {
    return new ApiError(message, 422, fieldErrors);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readMessage(value: unknown): string | undefined {
  if (typeof value === 'string') return value.trim() ? value : undefined;
  if (value instanceof Error) return value.message.trim() ? value.message : undefined;
  if (isRecord(value) && typeof value.message === 'string' && value.message.trim()) return value.message;
  return undefined;
}

function readFieldErrors(value: unknown): FieldErrors {
  if (!isRecord(value)) return {};

  const fieldErrors: FieldErrors = {};
  for (const [field, message] of Object.entries(value)) {
    if (field !== '__proto__' && typeof message === 'string') fieldErrors[field] = message;
  }
  return fieldErrors;
}

function readStatus(value: unknown): number | undefined {
  if (!isRecord(value) || typeof value.status !== 'number') return undefined;
  return Number.isInteger(value.status) && value.status >= 100 && value.status <= 599 ? value.status : undefined;
}

export function toApiError(failure: unknown): ApiError {
  if (failure instanceof ApiError) return failure;

  const details = isRecord(failure) ? failure : undefined;
  const traceId = typeof details?.traceId === 'string' ? details.traceId : undefined;

  return new ApiError(
    readMessage(failure) ?? 'An unexpected error occurred.',
    readStatus(failure) ?? 500,
    readFieldErrors(details?.fieldErrors),
    traceId
  );
}

export function getErrorMessage(failure: unknown, fallback = 'Something went wrong.'): string {
  return readMessage(failure) ?? fallback;
}
