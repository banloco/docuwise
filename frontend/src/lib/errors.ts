/** Parse FastAPI error responses (detail can be string OR array of Pydantic errors) */
export function parseApiError(err: unknown, fallback = "Une erreur est survenue"): string {
  const detail = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: string; message?: string };
    return first?.msg ?? first?.message ?? fallback;
  }
  return fallback;
}
