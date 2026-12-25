export const $ = (id) => document.getElementById(id);

export async function api(path, data) {
  let res;
  try {
    res = await fetch("/api/" + path, {
      signal: AbortSignal.timeout(20000),
      ...(data && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }),
    });
  } catch {
    throw new Error("No reply from the site. Check your internet and try again.");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error || "Something went wrong. Please try again."), { status: res.status });
  return json;
}

export function showError(id, message = "") {
  $(id).textContent = message;
  $(id).hidden = !message;
}
