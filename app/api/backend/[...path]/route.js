export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BACKEND_URL = (process.env.BACKEND_URL || "http://fr.glitchnode.cloud:25574").replace(/\/$/, "");

function buildTargetUrl(req, pathParts) {
  const path = Array.isArray(pathParts) ? pathParts.join("/") : "";
  const incomingUrl = new URL(req.url);
  const targetUrl = new URL(`${BACKEND_URL}/${path}`);
  targetUrl.search = incomingUrl.search;
  return targetUrl;
}

function cleanRequestHeaders(req) {
  const headers = new Headers(req.headers);
  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");
  headers.delete("accept-encoding");
  return headers;
}

function cleanResponseHeaders(headers) {
  const responseHeaders = new Headers(headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");
  responseHeaders.set("access-control-allow-origin", "*");
  responseHeaders.set("access-control-allow-methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  responseHeaders.set("access-control-allow-headers", "*");
  return responseHeaders;
}

async function proxyRequest(req, context) {
  try {
    const targetUrl = buildTargetUrl(req, context.params?.path || []);
    const headers = cleanRequestHeaders(req);

    let body;
    if (req.method !== "GET" && req.method !== "HEAD") {
      const arrayBuffer = await req.arrayBuffer();
      body = Buffer.from(arrayBuffer);
    }

    const backendResponse = await fetch(targetUrl.toString(), {
      method: req.method,
      headers,
      body,
      redirect: "manual",
      cache: "no-store",
    });

    return new Response(backendResponse.body, {
      status: backendResponse.status,
      statusText: backendResponse.statusText,
      headers: cleanResponseHeaders(backendResponse.headers),
    });
  } catch (error) {
    return Response.json(
      {
        error: "Vercel backend proxy failed",
        message: error?.message || "Unknown proxy error",
        backendUrl: BACKEND_URL,
      },
      { status: 502 }
    );
  }
}

export async function GET(req, context) {
  return proxyRequest(req, context);
}

export async function POST(req, context) {
  return proxyRequest(req, context);
}

export async function PUT(req, context) {
  return proxyRequest(req, context);
}

export async function PATCH(req, context) {
  return proxyRequest(req, context);
}

export async function DELETE(req, context) {
  return proxyRequest(req, context);
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      "access-control-allow-headers": "*",
    },
  });
}
