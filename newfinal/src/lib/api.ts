const API_BASE = "http://127.0.0.1:5000";

// ✅ COMMON FETCH HANDLER
async function handleResponse(res: Response) {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "API Error");
  }

  const contentType = res.headers.get("content-type");

  if (contentType && contentType.includes("application/json")) {
    return res.json();
  }

  return res.text();
}

// ✅ LOGIN
export async function login(email: string, password: string) {
  const res = await fetch(`${API_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res);
}

// ✅ SIGNUP — fixed to use API_BASE and handleResponse
export async function signup(name: string, email: string, password: string) {
  const res = await fetch(`${API_BASE}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  return handleResponse(res);
}

// ✅ GET DOCUMENTS
export async function getDocuments() {
  const res = await fetch(`${API_BASE}/documents`);
  return handleResponse(res);
}

// ✅ UPLOAD DOCUMENT
export async function uploadDocument(data: {
  title: string;
  description: string;
  filename: string;
  author: string;
}) {
  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

// ✅ CHANGE STATUS — fixed to use API_BASE
export async function changeStatus(data: { id: number; status: string }) {
  const fixedData = {
    id: data.id,
    status: data.status.toLowerCase(),
  };

  console.log("SENDING:", fixedData);

  const res = await fetch(`${API_BASE}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fixedData),
  });

  return handleResponse(res);
}