import app from "../server/src/app.js";

export default function handler(req, res) {
  const params = new URL(req.url, "http://localhost");
  const route = Array.isArray(req.query?.path)
    ? req.query.path.join("/")
    : String(req.query?.path || "");
  params.searchParams.delete("path");
  const query = params.searchParams.toString();
  req.url = `/api/v1/${route}${query ? `?${query}` : ""}`;
  return app(req, res);
}
