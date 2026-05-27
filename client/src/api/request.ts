import type { Locale } from "../i18n"

type ApiResponse<T> = {
  success: boolean
  data: T
  message?: string
}

type JsonRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  locale?: Locale
  body?: unknown
  signal?: AbortSignal
  timeoutMs?: number
}

function buildPath(path: string, locale?: Locale) {
  if (!locale) {
    return path
  }

  const separator = path.includes("?") ? "&" : "?"
  return `${path}${separator}locale=${locale}`
}

async function readPayload<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as ApiResponse<T>

  if (!response.ok || !payload.success) {
    throw new Error(payload.message || "Request failed")
  }

  return payload.data
}

export async function request<T>(
  path: string,
  locale: Locale,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(buildPath(path, locale), {
    signal,
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  })

  return readPayload<T>(response)
}

export async function requestJson<T>(
  path: string,
  options: JsonRequestOptions = {},
): Promise<T> {
  const timeoutController = !options.signal && options.timeoutMs ? new AbortController() : null
  const signal = options.signal || timeoutController?.signal
  const timeoutId =
    timeoutController && options.timeoutMs
      ? window.setTimeout(() => {
          timeoutController.abort(new Error("Request timeout"))
        }, options.timeoutMs)
      : null

  try {
    const response = await fetch(buildPath(path, options.locale), {
      method: options.method || "POST",
      signal,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    })

    return readPayload<T>(response)
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError" && timeoutId !== null) {
      throw new Error("Request timeout")
    }

    throw error
  } finally {
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId)
    }
  }
}
