// The static build has no network, npm, or browser dependency.
// PDFs are generated explicitly with --pdf (see README for the print environment).
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const python = process.platform === 'win32' ? 'python' : 'python3';
const run = script => execFileSync(python,['-B','scripts/'+script+'.py'],{stdio:'inherit'});
import './card-art.mjs';
run('generate');
if (process.argv.includes('--pdf')) run('print');
