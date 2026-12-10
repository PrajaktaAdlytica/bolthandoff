import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out/", import.meta.url)).replace(/[/\\]$/, "");
const port = Number(process.env.PORT ?? "4381");
const types = new Map(Object.entries({ ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".txt":"text/plain; charset=utf-8", ".svg":"image/svg+xml", ".ico":"image/x-icon", ".png":"image/png", ".jpg":"image/jpeg", ".webp":"image/webp", ".woff2":"font/woff2", ".mp4":"video/mp4" }));

await stat(resolve(root, "index.html")).catch(() => { throw new Error("Run npm run build before starting the production preview."); });

createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  let path;
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    path = resolve(root, `.${pathname}`);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }
  if (path !== root && !path.startsWith(root + sep)) {
    response.writeHead(404).end("Page unavailable");
    return;
  }

  let status = 200;
  let file;
  try {
    if ((await stat(path)).isDirectory()) path = resolve(path, "index.html");
    file = await stat(path);
    if (!file.isFile()) throw new Error("File unavailable");
  } catch {
    status = 404;
    path = resolve(root, "404.html");
    file = await stat(path);
  }
  const type = types.get(extname(path)) ?? "application/octet-stream";
  const headers = { "Content-Type": type, "Content-Length": file.size };
  let streamOptions;
  if (status === 200 && type === "video/mp4") {
    headers["Accept-Ranges"] = "bytes";
    if (request.headers.range) {
      const requested = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
      const [, first, last] = requested ?? [];
      const start = first ? Number(first) : Math.max(0, file.size - Number(last));
      const end = first && last ? Math.min(Number(last), file.size - 1) : file.size - 1;
      if ((!first && !last) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) {
        response.writeHead(416, { "Content-Range": `bytes */${file.size}` }).end();
        return;
      }
      status = 206;
      headers["Content-Range"] = `bytes ${start}-${end}/${file.size}`;
      headers["Content-Length"] = end - start + 1;
      streamOptions = { start, end };
    }
  }
  response.writeHead(status, headers);
  if (request.method === "HEAD") { response.end(); return; }
  const source = createReadStream(path, streamOptions);
  source.on("error", () => response.destroy());
  source.pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log(`BoltHandoff production preview is running at http://127.0.0.1:${port}/`);
});
