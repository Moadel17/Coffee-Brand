export async function api(path, method = "GET", body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || data === undefined) throw new Error(data?.error || "Cannot reach the server");
  return data;
}

export const money = (value) => `$${Number(value).toFixed(2)}`;
