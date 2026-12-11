@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo   BriefReady - Starting Local App
echo ==========================================

set "FNM_EXE=fnm"
where node >nul 2>nul
if errorlevel 1 (
  where fnm >nul 2>nul
  if errorlevel 1 (
    if exist "%LOCALAPPDATA%\Microsoft\WinGet\Packages\Schniz.fnm_Microsoft.Winget.Source_8wekyb3d8bbwe\fnm.exe" (
      set "FNM_EXE=%LOCALAPPDATA%\Microsoft\WinGet\Packages\Schniz.fnm_Microsoft.Winget.Source_8wekyb3d8bbwe\fnm.exe"
    ) else (
      echo [ERROR] Node.js was not found on this PC.
      echo Please install Node.js LTS from https://nodejs.org and run this again.
      pause
      exit /b 1
    )
  )
  for /f "tokens=*" %%i in ('"%FNM_EXE%" env --shell cmd') do (
    echo %%i | findstr /b /i "SET " >nul && call %%i
  )
)

if not exist "node_modules\" (
  echo Installing dependencies for the first time...
  call npm.cmd install
  if errorlevel 1 (
    echo [ERROR] Failed to install dependencies.
    pause
    exit /b 1
  )
)

echo Launching BriefReady in your browser...
call npm.cmd run dev -- --open
pause
