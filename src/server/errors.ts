/** An error whose message is safe to show to the user. */
export class AppError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}
export const notFoundError = () => new AppError(404, "We could not find that.");
