import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
const prod=process.argv.includes('--production');
if(!existsSync('.env')){console.error('Copy .env.example to .env before starting.');process.exit(1)}
const children=[spawn(process.execPath,['--env-file-if-exists=.env','api/main.mjs'],{stdio:'inherit'}),spawn(process.execPath,[join('node_modules','next','dist','bin','next'),prod?'start':'dev','web','--port','3000','--hostname','127.0.0.1'],{stdio:'inherit'})];
let stopping=false;function stop(code=0){if(stopping)return;stopping=true;for(const p of children)p.kill();process.exitCode=code;}
children.forEach(p=>p.on('exit',code=>stop(code||0)));process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop());
