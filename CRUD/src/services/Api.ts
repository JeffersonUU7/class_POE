export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    credentials: 'same-origin',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    let message = `La solicitud falló (${response.status}).`;
    try {
      const body: unknown = await response.json();
      if (typeof body === 'object' && body !== null && 'error' in body &&
          typeof body.error === 'string') {
        message = body.error;
      }
    } catch {
      // Si el servidor no envía JSON, se conserva el mensaje con el estado HTTP.
    }
    throw new ApiError(message, response.status);
  }

  return response.json() as Promise<T>;
}

export async function apiDownload(url: string): Promise<Blob> {
  const response = await fetch(url, { credentials: 'same-origin' });
  if (!response.ok) {
    let message = `No se pudo descargar el archivo (${response.status}).`;
    try {
      const body: unknown = await response.json();
      if (typeof body === 'object' && body !== null && 'error' in body &&
          typeof body.error === 'string') {
        message = body.error;
      }
    } catch {
      // La descarga también puede devolver texto si ocurre un error del servidor.
    }
    throw new ApiError(message, response.status);
  }
  return response.blob();
}
