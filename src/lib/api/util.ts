/** Artificial network latency for the mock API layer (200–600ms). */
export function delay(): Promise<void> {
  return new Promise((resolve) =>
    setTimeout(resolve, 200 + Math.random() * 400),
  );
}

export class ApiError extends Error {
  constructor(
    message: string,
    public code:
      | "not_found"
      | "unauthorized"
      | "payment_failed"
      | "invalid" = "invalid",
  ) {
    super(message);
    this.name = "ApiError";
  }
}
