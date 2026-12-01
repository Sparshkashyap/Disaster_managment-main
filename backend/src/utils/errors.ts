export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
    public fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
  }
}
