@echo off
setlocal
set "SCRIPT_DIR=%~dp0"
for %%I in ("%SCRIPT_DIR%..") do set "ROOT_DIR=%%~fI"
set "ENTRY=%ROOT_DIR%\app\dist\cli.js"
if not exist "%ENTRY%" (
  echo missing app payload: %ENTRY% 1>&2
  exit /b 1
)
echo unsupported platform: Published fortify.zip currently supports only the darwin-arm64 runtime target. 1>&2
exit /b 1
