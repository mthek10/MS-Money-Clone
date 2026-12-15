from pathlib import Path
import shutil,re
root=Path('app')
res=root/'resources'
for p in Path('staging').iterdir(): shutil.move(p,res/p.name)
img=res/'frontend/node_modules/@img'
if img.exists():
 for p in img.glob('*darwin*'):shutil.move(p,Path(p.name))
 shutil.copytree('money2001/frontend/node_modules/@img/sharp-win32-x64',img/'sharp-win32-x64')
files=sorted(root.rglob('*'),key=lambda p:-len(p.parts))
with open('remove.nsh','w') as out:
 for p in files:
  n=str(p.relative_to(root))
  assert not re.search(r'[?*:<>|"]',n),n
  assert not p.is_symlink(),p
  if p.suffix in ('.node','.dll','.exe'):
   with p.open('rb') as f:assert f.read(2)==b'MZ',n
  print(('RMDir' if p.is_dir() else 'Delete')+' "$INSTDIR\\'+n.replace('/','\\').replace('$','$$')+'"',file=out)
print(len(files),max(map(lambda p:len(str(p)),files)))
