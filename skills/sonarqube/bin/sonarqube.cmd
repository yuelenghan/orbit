@echo off
setlocal EnableDelayedExpansion

set "SCRIPT_DIR=%~dp0"
for %%I in ("%SCRIPT_DIR%..") do set "ROOT_DIR=%%~fI"

set "ARCH=%PROCESSOR_ARCHITECTURE%"
if /I "%ARCH%"=="AMD64" set "ARCH=x64"
if /I "%ARCH%"=="ARM64" set "ARCH=arm64"

if /I not "%ARCH%"=="x64" goto unsupported

set "ENTRY=%ROOT_DIR%\app\dist\src\cli.js"
if not exist "%ENTRY%" (
  echo missing app payload: "%ENTRY%" 1>&2
  exit /b 1
)

set "TARGET=win32-x64"
set "CONFIG=%ROOT_DIR%\assets\runtime-bootstrap.env"
set "RUNTIME=%ROOT_DIR%\runtimes\win32-x64\node.exe"
set "RUNTIME_MODE=bundled"

if exist "%CONFIG%" (
  for /f "usebackq tokens=1,* delims==" %%A in ("%CONFIG%") do (
    if not "%%~A"=="" set "%%~A=%%~B"
  )
)

if not defined SONARQUBE_RUNTIME_MIN_MAJOR set "SONARQUBE_RUNTIME_MIN_MAJOR=18"

set "RUNTIME="
set "RUNTIME_MODE="
set "SYSTEM_RUNTIME="
for /f "delims=" %%I in ('where node 2^>nul') do (
  if not defined SYSTEM_RUNTIME set "SYSTEM_RUNTIME=%%~fI"
)

if defined SYSTEM_RUNTIME (
  set "SYSTEM_NODE_VERSION="
  for /f "usebackq delims=" %%V in (`"!SYSTEM_RUNTIME!" --version 2^>nul`) do (
    if not defined SYSTEM_NODE_VERSION set "SYSTEM_NODE_VERSION=%%~V"
  )

  if defined SYSTEM_NODE_VERSION (
    set "SYSTEM_NODE_MAJOR=!SYSTEM_NODE_VERSION:v=!"
    for /f "tokens=1 delims=." %%M in ("!SYSTEM_NODE_MAJOR!") do set "SYSTEM_NODE_MAJOR=%%~M"
    set "SYSTEM_NODE_MAJOR_NUM="
    2>nul set /a SYSTEM_NODE_MAJOR_NUM=!SYSTEM_NODE_MAJOR!+0
    if defined SYSTEM_NODE_MAJOR_NUM if !SYSTEM_NODE_MAJOR_NUM! GEQ !SONARQUBE_RUNTIME_MIN_MAJOR! (
      set "RUNTIME=!SYSTEM_RUNTIME!"
      set "RUNTIME_MODE=system"
    )
  )
)

if not defined RUNTIME if exist "%ROOT_DIR%\runtimes\win32-x64\node.exe" (
  set "RUNTIME=%ROOT_DIR%\runtimes\win32-x64\node.exe"
  set "RUNTIME_MODE=bundled"
)

if not defined RUNTIME (
  if not exist "%CONFIG%" (
    echo missing runtime executable: "%ROOT_DIR%\runtimes\win32-x64\node.exe" 1>&2
    exit /b 1
  )

  if defined SONARQUBE_RUNTIME_CACHE_DIR (
    set "CACHE_ROOT=!SONARQUBE_RUNTIME_CACHE_DIR!"
  ) else if defined LOCALAPPDATA (
    set "CACHE_ROOT=!LOCALAPPDATA!\sonarqube-cli"
  ) else (
    set "CACHE_ROOT=!TEMP!\sonarqube-cli"
  )

  set "TARGET_CACHE_DIR=!CACHE_ROOT!\!TARGET!"
  set "ARCHIVE_BASENAME=node-!SONARQUBE_RUNTIME_VERSION!-win-x64"
  set "ARCHIVE_NAME=!ARCHIVE_BASENAME!.zip"
  set "ARCHIVE_PATH=!TARGET_CACHE_DIR!\!ARCHIVE_NAME!"
  set "TEMP_ARCHIVE=!ARCHIVE_PATH!.download"
  set "RUNTIME=!TARGET_CACHE_DIR!\!ARCHIVE_BASENAME!\node.exe"
  set "RUNTIME_MODE=bootstrap"

  if defined SONARQUBE_RUNTIME_BASE_URL (
    set "MIRROR_URL=!SONARQUBE_RUNTIME_BASE_URL!"
  ) else (
    set "MIRROR_URL=!SONARQUBE_RUNTIME_DEFAULT_BASE_URL!"
  )

  if not exist "!RUNTIME!" (
    mkdir "!TARGET_CACHE_DIR!" >nul 2>&1
    set "DOWNLOAD_URL=!MIRROR_URL!/!SONARQUBE_RUNTIME_VERSION!/!ARCHIVE_NAME!"

    powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest -Uri '!DOWNLOAD_URL!' -OutFile '!TEMP_ARCHIVE!'" >nul

    for /f "usebackq delims=" %%H in (`powershell -NoProfile -ExecutionPolicy Bypass -Command "(Get-FileHash -Algorithm SHA256 '!TEMP_ARCHIVE!').Hash.ToLower()"`) do set "ACTUAL_SHA=%%H"
    if /I not "!ACTUAL_SHA!"=="!SONARQUBE_RUNTIME_SHA256_WIN32_X64!" (
      echo runtime checksum mismatch for !TARGET!: expected !SONARQUBE_RUNTIME_SHA256_WIN32_X64! got !ACTUAL_SHA! 1>&2
      exit /b 1
    )

    move /Y "!TEMP_ARCHIVE!" "!ARCHIVE_PATH!" >nul
    if exist "!TARGET_CACHE_DIR!\!ARCHIVE_BASENAME!" rmdir /s /q "!TARGET_CACHE_DIR!\!ARCHIVE_BASENAME!"
    powershell -NoProfile -ExecutionPolicy Bypass -Command "Expand-Archive -LiteralPath '!ARCHIVE_PATH!' -DestinationPath '!TARGET_CACHE_DIR!' -Force" >nul

    if not exist "!RUNTIME!" (
      echo missing extracted runtime executable: "!RUNTIME!" 1>&2
      exit /b 1
    )
  )
)

if not defined CACHE_ROOT (
  if defined SONARQUBE_RUNTIME_CACHE_DIR (
    set "CACHE_ROOT=!SONARQUBE_RUNTIME_CACHE_DIR!"
  ) else if defined LOCALAPPDATA (
    set "CACHE_ROOT=!LOCALAPPDATA!\sonarqube-cli"
  ) else (
    set "CACHE_ROOT=!TEMP!\sonarqube-cli"
  )
)

set "SONARQUBE_SKILL_RUNTIME=!RUNTIME!"
set "SONARQUBE_SKILL_ENTRYPOINT=%ENTRY%"
set "SONARQUBE_RUNTIME_MODE=!RUNTIME_MODE!"
set "SONARQUBE_RUNTIME_CACHE_DIR=!CACHE_ROOT!"
if defined MIRROR_URL set "SONARQUBE_RUNTIME_MIRROR_URL=!MIRROR_URL!"

"!RUNTIME!" "%ENTRY%" %*
exit /b %ERRORLEVEL%

:unsupported
echo unsupported platform: win32-%ARCH% 1>&2
exit /b 1
