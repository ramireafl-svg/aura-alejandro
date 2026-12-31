exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Content-Type": "application/json"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  const ADMIN_PASSWORD = "aura2026";

  try {
    const { getStore } = await import("@netlify/blobs");
    const store = getStore("series");

    if (event.httpMethod === "GET") {
      const data = await store.get("data", { type: "json" });
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(data || { cover: "", chapters: [] })
      };
    }

    if (event.httpMethod === "POST") {
      const body = JSON.parse(event.body || "{}");
      const { accion, clave, datos } = body;

      if (accion === "login") {
        if (clave === ADMIN_PASSWORD) {
          return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
        }
        return { statusCode: 401, headers, body: JSON.stringify({ error: "Incorrect password" }) };
      }

      if (accion === "guardar") {
        if (clave !== ADMIN_PASSWORD) {
          return { statusCode: 401, headers, body: JSON.stringify({ error: "Unauthorized" }) };
        }
        await store.setJSON("data", datos || { cover: "", chapters: [] });
        return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
      }
    }

    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || "Internal error" })
    };
  }
};
