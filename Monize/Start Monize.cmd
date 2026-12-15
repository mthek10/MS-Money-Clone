@echo off
setlocal
cd /d "%~dp0"
docker info >nul 2>&1
if errorlevel 1 (
 echo Open Docker Desktop and wait for the engine to start, then try again.
 pause
 exit /b 1
)
if not exist .env (
 powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $rng=[Security.Cryptography.RandomNumberGenerator]::Create(); $lines=foreach($k in 'JWT_SECRET','ENCRYPTION_KEY','POSTGRES_PASSWORD'){ $b=New-Object byte[] 32; $rng.GetBytes($b); $k+'='+[BitConverter]::ToString($b).Replace('-','') }; [IO.File]::WriteAllLines((Join-Path $PWD '.env'),[string[]]$lines,[Text.Encoding]::ASCII)"
 if errorlevel 1 goto fail
)
echo Starting Monize. First setup requires internet and can take several minutes.
docker compose up -d
if errorlevel 1 goto fail
echo Waiting for Monize at http://localhost:3001
powershell.exe -NoProfile -Command "for($i=0;$i -lt 100;$i++){if ((Test-NetConnection localhost -Port 3000 -InformationLevel Quiet -WarningAction SilentlyContinue) -and (Test-NetConnection localhost -Port 3001 -InformationLevel Quiet -WarningAction SilentlyContinue)){exit 0}; Start-Sleep 2}; exit 1"
if errorlevel 1 goto fail
start "" "http://localhost:3001"
exit /b 0
:fail
echo Startup failed or timed out. Check the messages below.
docker compose logs --tail 25
pause
exit /b 1
