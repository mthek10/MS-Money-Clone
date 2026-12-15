import * as R from "resedit";
import * as PE from "pe-library";
import fs from 'node:fs';
const exe=PE.NtExecutable.from(fs.readFileSync('app/electron.exe'),{ignoreCert:true}),res=PE.NtExecutableResource.from(exe);
let ico=R.Data.IconFile.from(fs.readFileSync('Monize/desktop/build/icon.ico'))
for(const item of R.Resource.IconGroupEntry.fromEntries(res.entries))R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,item.id,item.lang,ico.icons.map(i=>i.data))
const v=R.Resource.VersionInfo.fromEntries(res.entries)[0],name="MS-Money-Clone";
for (const lang of v.getAllLanguagesForStringValues())v.setStringValues(lang,{FileDescription:name,ProductName:name,InternalName:name,OriginalFilename:name+'.exe',CompanyName:'',LegalCopyright:'Based on Monize, AGPL-3.0-only'});
v.setFileVersion(1,22,0,0,1033);v.setProductVersion(1,22,0,0,1033);v.outputToResourceEntries(res.entries); res.outputResource(exe);
fs.writeFileSync('app/'+name+'.exe',Buffer.from(exe.generate()))
