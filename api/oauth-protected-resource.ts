export default function handler(req: any, res: any) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).end();
  }

  const issuer = process.env.AUTH0_ISSUER?.trim();
  const resource = process.env.AUTH0_AUDIENCE?.trim();

  if (!issuer || !resource) {
    return res.status(500).json({ error: "OAuth metadata environment is incomplete." });
  }

  res.setHeader("Cache-Control", "public, max-age=300");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  return res.status(200).json({
    resource,
    authorization_servers: [issuer],
    scopes_supported: ["redz:access"],
    bearer_methods_supported: ["header"]
  });
}
