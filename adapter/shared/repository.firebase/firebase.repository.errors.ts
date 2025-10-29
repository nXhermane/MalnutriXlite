export class FirebaseRepositoryException extends Error {
  public readonly name = 'FirebaseRepositoryException';
  public readonly originalError: Error;
  public readonly context?: Record<string, any>;

  constructor(
    message: string,
    originalError: Error,
    context?: Record<string, any>
  ) {
    super(message);
    this.originalError = originalError;
    this.context = context;
  }
}

export class FirebaseNotFoundError extends Error {
  public readonly name = 'FirebaseNotFoundError';

  constructor(message: string) {
    super(message);
  }
}
