export NSISDIR="$PWD/makensis/3.13/share/nsis"
makensis/3.13/bin/makensis -V3 setup.nsi > nsis.log 2>&1
tail -20 nsis.log
