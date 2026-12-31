/** Calls our own API. Throws an Error with a message that can be shown. */
export async function callApi<T = { ok: true }>(path: string, method: "POST" | "PUT" | "DELETE", body?: unknown, options: RequestInit = {}): Promise<T> {
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
      ...options,
    });
  } catch {
    throw new Error("No connection. Check your internet and try again.");
  }
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error ?? "Something went wrong. Please try again.");
  return result as T;
}
