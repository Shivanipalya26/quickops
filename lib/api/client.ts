interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[] | undefined>;
}

export async function apiRequest<T>(
  url: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(url, init);

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new Error(`Request failed (${response.status} ${response.statusText})`);
  }

  if (!response.ok || !payload.success || payload.data === undefined) {
    const fieldErrors = payload.errors
      ? Object.values(payload.errors).flat().filter(Boolean).join(" ")
      : "";

    throw new Error(
      fieldErrors || payload.message || `Request failed (${response.status})`
    );
  }

  return payload.data;
}
