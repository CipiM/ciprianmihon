@echo off
rem Porneste site-ul pe calculatorul tau: la prima rulare creeaza mediul Python
rem si instaleaza pachetele, apoi deschide http://localhost:8000 in browser.
cd /d "%~dp0"
title Portofoliu - server local

set "PY="
for %%V in (3.13 3.12 3.11) do (
  if not defined PY (
    py -%%V -c "import sys" >nul 2>&1 && set "PY=py -%%V"
  )
)
if not defined PY (
  python -c "import sys; sys.exit(0 if sys.version_info >= (3, 11) else 1)" >nul 2>&1 && set "PY=python"
)
if not defined PY (
  echo.
  echo Nu am gasit Python 3.11 sau mai nou pe acest calculator.
  echo Instaleaza-l de pe https://www.python.org/downloads/
  echo La instalare bifeaza "Add python.exe to PATH", apoi porneste din nou acest fisier.
  echo.
  pause
  exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
  echo Creez mediul Python cu: %PY%
  %PY% -m venv .venv
  if errorlevel 1 goto :eroare
)

if not exist ".venv\instalat.txt" (
  echo Instalez pachetele, doar la prima pornire...
  ".venv\Scripts\python.exe" -m pip install --disable-pip-version-check -r requirements-dev.txt
  if errorlevel 1 goto :eroare
  echo ok> ".venv\instalat.txt"
)

echo.
echo Site-ul porneste la http://localhost:8000
echo Ca sa-l opresti, inchide aceasta fereastra sau apasa Ctrl+C.
echo.
start "" cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:8000"
".venv\Scripts\python.exe" -m uvicorn app.main:app --reload
pause
exit /b 0

:eroare
echo.
echo A aparut o eroare. Copiaza textul de mai sus si trimite-l in chat.
echo.
pause
exit /b 1
