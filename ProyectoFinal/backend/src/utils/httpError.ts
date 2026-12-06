// Error con código HTTP. Su mensaje es seguro de mostrar al cliente.
export class HttpError extends Error {
  readonly status: number;
  readonly details: Record<string, string[]> | undefined;

  constructor(status: number, message: string, details?: Record<string, string[]>) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}
