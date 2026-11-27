const TOKEN_KEY = 'bionova_auth_token_v1'
export async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const url = new URL(input instanceof Request ? input.url : String(input), window.location.origin)
  if (url.origin !== window.location.origin || !url.pathname.startsWith('/api/')) return fetch(input, init)
  const headers = new Headers(input instanceof Request ? input.headers : undefined)
  new Headers(init.headers).forEach((v, k) => headers.set(k, v))
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  return fetch(input, { ...init, headers, credentials: 'same-origin' })
}
export async function apiJson<T = any>(url: string, init?: RequestInit): Promise<T> {
  const response = await apiFetch(url, init)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'ارتباط با سرور ناموفق بود؛ تغییرات ذخیره نشد.')
  return data as T
}
