import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../dist/server/wrangler.json', import.meta.url);
const config = JSON.parse(readFileSync(file, 'utf8'));

const kv = (config.kv_namespaces ?? []).filter((namespace) => namespace.binding !== 'SESSION' || namespace.id);
if (kv.length > 0) {
  config.kv_namespaces = kv;
} else {
  delete config.kv_namespaces;
}

if (config.images === null) {
  delete config.images;
}

writeFileSync(file, `${JSON.stringify(config)}\n`);
console.log('trim_wrangler: dropped the session and image bindings the site never asks for');
