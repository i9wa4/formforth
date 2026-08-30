import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

const root = resolve('dist');
const port = Number(process.env.PORT ?? 4321);
const contentTypes = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };
createServer(async (request, response) => {
	const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
	let file = resolve(root, `.${normalize(pathname)}`);
	if (!file.startsWith(`${root}${sep}`)) return response.writeHead(404).end();
	try {
		if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
		response.writeHead(200, { 'content-type': contentTypes[extname(file)] ?? 'application/octet-stream' });
		createReadStream(file).pipe(response);
	} catch { response.writeHead(404).end(); }
}).listen(port, '127.0.0.1', () => console.log(`Serving production build at http://127.0.0.1:${port}`));
