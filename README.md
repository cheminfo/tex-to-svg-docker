# tex-to-svg-docker

HTTP service that converts a TeX string (passed as the `tex` query parameter) to an SVG (default) or PNG image. Used by the cheminfo tooling to embed math in GitHub READMEs and other markdown contexts.

## Quick test

```text
http://localhost:3043/?tex=\frac{n!}{k!(n-k)!}
```

To render a PNG instead of an SVG, add `&format=png` (optionally with `&resolution=600` for higher DPI). A custom background color can be set with `&backgroundColor=transparent`.

## Deployment

The service is shipped as a Docker image published to GitHub Container Registry at `ghcr.io/cheminfo/tex-to-svg-docker`. Three example compose files are provided — pick the one that matches your environment, copy it to `compose.yaml`, then start the stack.

In every case, copy the environment template first:

```sh
cp .env.example .env
```

### 1. Standard (publish port on host)

```sh
cp compose.example.yaml compose.yaml
docker compose pull && docker compose up -d
```

The service is then reachable at `http://127.0.0.1:3043`. To build from the current checkout instead of pulling the released image, run `docker compose up -d --build`.

### 2. Cloudflare Tunnel

```sh
cp compose.example.cloudflared.yaml compose.yaml
docker compose up -d
```

In the Cloudflare dashboard: **Networking → Tunnels → Create a tunnel → Cloudflared connector**. Copy the connector token into `.env` as `TUNNEL_TOKEN=...`, open the tunnel, go to the **Published applications** tab, and add an application with:

- Service: `HTTP`
- URL: `tex-to-svg:3043` (use the same `PORT` as in `.env`)
- Public hostname: `tex-to-svg.lactame.com` (or your chosen hostname)

### 3. Traefik reverse proxy

```sh
cp compose.example.traefik.yaml compose.yaml
docker compose up -d
```

This assumes the host already runs a Traefik instance on an external Docker network named `traefik`, with a `websecure` entrypoint and a `letsencrypt` cert resolver. The default hostname is `tex-to-svg.cheminfo.org` — adjust the `Host(...)` label in `compose.yaml` to your own.

## Use the hosted webservice

The cheminfo instance of this service is available at `https://tex.cheminfo.org`. Embed a formula in a markdown file with:

```html
<img src="https://tex.cheminfo.org/?tex=\frac{n!}{k!(n-k)!}" />
```

<img src="https://tex.cheminfo.org/?tex=\frac{n!}{k!(n-k)!}">

## Local development

```sh
npm install
npm run dev
```

The port is read from the `PORT` environment variable (default `3043`). The redirect target used when no `?tex=` is given is read from `REDIRECT_URL`.

## License

[MIT](./LICENSE)
