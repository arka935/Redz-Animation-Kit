# Redz Animation Kit Security Policy

## Access
- Access tier: limited / owner-authorized.
- Public MCP tools: none.
- Every request to /api/mcp requires Authorization: Bearer.
- Missing server key: HTTP 503 (fail closed).
- Missing or invalid client key: HTTP 401.
- Tool discovery and initialization are protected.

## Vercel environment variables
- REDZ_MCP_ACCESS_KEY: random secret, minimum 32 characters.
- GITHUB_TOKEN: fine-grained GitHub token restricted to this repository.
- Keep both values in Vercel Environment Variables only.
- Never commit credentials or paste them into chat.

## Preserved production
- Pollinations image generation remains enabled without a Pollinations API key.
- GitHub asset and character storage remains server-side.
- MP4 rendering remains on GitHub Actions, Playwright and FFmpeg.
- Workflow inputs are restricted to renders/jobs, supported audio formats, 5-180 seconds and 24/25/30/60 FPS.

## Additional safeguards
- No anonymous access fallback.
- Rotate credentials if exposed.
- Use least-privilege GitHub permissions.
- Keep the render runner free of deployment and GitHub PAT secrets.
- HTML static validation is not a complete browser sandbox.
