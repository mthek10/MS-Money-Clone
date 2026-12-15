import {stage} from './Monize/desktop/scripts/lib/stage.mjs';
import path from 'node:path';
import fs from 'node:fs';
stage({repoRoot:path.resolve('Monize'),desktopRoot:path.resolve('Monize/desktop'),outDir:path.resolve('staging'),platform:'win32',vcRedistDir:path.resolve('vc'),log:console.log,warn:console.warn,hooks:{installBackendDeps:({dest})=>fs.cpSync('prod/node_modules',dest,{recursive:true,dereference:true,filter:p=>path.basename(p)!==".bin"})}})
