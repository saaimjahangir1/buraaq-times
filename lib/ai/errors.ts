/** An AI failure: `message` is logged, `publicMessage` is shown to the user. */
export class AiError extends Error {
  constructor(message: string, public publicMessage: string, public retryable = false) {
    super(message);
    this.name = "AiError";
  }
}
