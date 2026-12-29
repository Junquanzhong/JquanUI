@echo off
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"

rem ---------------------------------------------------------------
rem  Pitch Deck Studio - local preview launcher
rem  usage:  preview.cmd [port]        (default port 5180)
rem  serving root is always this script's own folder
rem
rem  note: this file must NOT be called live-server.cmd, otherwise
rem  npx resolves the name back to this script and recurses.
rem ---------------------------------------------------------------

set "PORT=5180"
if not "%~1"=="" set "PORT=%~1"
set "SITE=%~dp0"
if "%SITE:~-1%"=="\" set "SITE=%SITE:~0,-1%"

echo.
echo   Pitch Deck Studio  -  local preview
echo   root : %SITE%
echo   port : %PORT%
echo.

rem --- 1. is the port taken? -------------------------------------
set "BUSY="
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /c:":%PORT%" ^| findstr /c:"LISTENING"') do set "BUSY=%%P"

if defined BUSY (
  echo   Port %PORT% is already in use by PID %BUSY%.
  echo.
  choice /c KOC /n /m "   [K]ill it and start fresh  /  [O]pen browser only  /  [C]ancel : "
  if errorlevel 3 goto :end
  if errorlevel 2 goto :open
  echo   stopping PID %BUSY% ...
  taskkill /f /pid %BUSY% >nul 2>&1
  timeout /t 1 >nul
  echo.
)

rem --- 2. preferred: live-server through npx ----------------------
where npx >nul 2>&1
if errorlevel 1 goto :python

echo   starting live-server ^(auto reload on change^) ...
echo   ctrl+c stops it.
echo.
npx --yes --package live-server live-server "%SITE%" --port=%PORT% --host=127.0.0.1 --open --ignore=_partials,print-samples,.git --entry-file=index.html
goto :end

rem --- 3. fallback: python static server -------------------------
:python
where python >nul 2>&1
if errorlevel 1 goto :nothing

echo   npx not found - falling back to python http.server ^(no auto reload^)
echo.
start "" "http://127.0.0.1:%PORT%/"
python -m http.server %PORT% --directory "%SITE%"
goto :end

:nothing
echo   Neither npx nor python is on PATH.
echo   Install Node.js 18+ ^(preferred^) or Python 3.7+, then run this file again.
goto :end

:open
start "" "http://127.0.0.1:%PORT%/"
goto :end

:end
echo.
echo   server stopped.
pause
