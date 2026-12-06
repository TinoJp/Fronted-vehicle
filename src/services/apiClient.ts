const TOKEN_KEY = 'vc_jwt';

function baseUrl(): string {
  const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8080';
  return configuredUrl.replace(/\/+$/, '').replace(/\/api$/i, '');
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const isFormData = options.body instanceof FormData;

  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = localStorage.getItem(TOKEN_KEY);
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${baseUrl()}/api${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error((body as { message?: string } | null)?.message ?? `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await request<unknown>('/upload', {
    method: 'POST',
    body: formData,
  });
  const uploadResponse =
    typeof response === 'object' && response !== null
      ? (response as { url?: unknown; imageUrl?: unknown })
      : null;
  const imageUrl = uploadResponse?.url ?? uploadResponse?.imageUrl;

  if (typeof imageUrl !== 'string' || !imageUrl.trim()) {
    throw new Error('The image upload response did not include a public URL.');
  }
  return imageUrl.trim();
}
