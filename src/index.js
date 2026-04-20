import { createServer } from 'node:http';

import { start, typeset } from 'mathjax-node';
import sharp from 'sharp';

const PORT = Number(process.env.PORT ?? 3043);
const REDIRECT_URL =
  process.env.REDIRECT_URL ??
  'https://www.cheminfo.org/flavor/tools/TexToImg/index.html';

start();

const server = createServer(async (request, response) => {
  const url = new URL(
    request.url,
    `http://${request.headers.host ?? 'localhost'}`,
  );
  const query = Object.fromEntries(url.searchParams);

  if (!query.tex) {
    response.writeHead(302, { Location: REDIRECT_URL });
    response.end();
    return;
  }

  const backgroundColor = query.backgroundColor ?? 'white';

  try {
    let { svg } = await typeset({
      math: query.tex,
      format: 'TeX',
      svg: true,
    });

    svg = svg.replace(
      'style="',
      `style="stroke-width: 0px; background-color: ${backgroundColor}; `,
    );

    if (query.format !== 'png') {
      response.setHeader('content-type', 'image/svg+xml');
      response.end(svg);
      return;
    }

    const density = query.resolution ? Number(query.resolution) : 300;
    const png = await sharp(new TextEncoder().encode(svg), { density })
      .png()
      .toBuffer();
    response.setHeader('content-type', 'image/png');
    response.end(png);
  } catch (error) {
    response.writeHead(500, { 'content-type': 'text/plain' });
    response.end(`Failed to render TeX: ${error.message}`);
  }
});

server.timeout = 10_000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`tex-to-svg listening on port ${PORT}`);
});
