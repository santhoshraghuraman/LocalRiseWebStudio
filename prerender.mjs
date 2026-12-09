import { readFile, writeFile } from 'node:fs/promises';
import { render } from './.prerender/entry-server.js';
const url = new URL('./dist/index.html', import.meta.url);
const template = await readFile(url, 'utf8');
await writeFile(url, template.replace('<div id="root"></div>', () => '<div id="root">'+render()+'</div>'));
