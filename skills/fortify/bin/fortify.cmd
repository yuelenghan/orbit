@echo off
setlocal EnableDelayedExpansion

set "SCRIPT_DIR=%~dp0"
for %%I in ("%SCRIPT_DIR%..") do set "ROOT_DIR=%%~fI"

set "ARCH=%PROCESSOR_ARCHITECTURE%"
if /I "%ARCH%"=="AMD64" set "ARCH=x64"
if /I "%ARCH%"=="ARM64" set "ARCH=arm64"

if /I not "%ARCH%"=="x64" goto unsupported

set "ENTRY=%ROOT_DIR%\app\dist\cli.js"
if not exist "%ENTRY%" (
  echo missing app payload: "%ENTRY%" 1>&2
  exit /b 1
)

set "TARGET=win32-x64"
set "CONFIG=%ROOT_DIR%\assets\runtime-bootstrap.env"
set "LEGACY_FCLI_JAR=%ROOT_DIR%\app\lib\fcli.jar"

if exist "%CONFIG%" (
  for /f "usebackq tokens=1,* delims==" %%A in ("%CONFIG%") do (
    if not "%%~A"=="" set "%%~A=%%~B"
  )
)

if not defined FORTIFY_RUNTIME_MIN_MAJOR set "FORTIFY_RUNTIME_MIN_MAJOR=18"
if not defined FORTIFY_JAVA_MIN_MAJOR set "FORTIFY_JAVA_MIN_MAJOR=21"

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
    if defined SYSTEM_NODE_MAJOR_NUM if !SYSTEM_NODE_MAJOR_NUM! GEQ !FORTIFY_RUNTIME_MIN_MAJOR! (
      set "RUNTIME=!SYSTEM_RUNTIME!"
      set "RUNTIME_MODE=system"
    )
  )
)

if not defined RUNTIME if exist "%ROOT_DIR%\runtimes\win32-x64\node.exe" (
  set "RUNTIME=%ROOT_DIR%\runtimes\win32-x64\node.exe"
  set "RUNTIME_MODE=bundled"
)

if defined FORTIFY_RUNTIME_CACHE_DIR (
  set "CACHE_ROOT=!FORTIFY_RUNTIME_CACHE_DIR!"
) else if defined LOCALAPPDATA (
  set "CACHE_ROOT=!LOCALAPPDATA!\fortify-skill"
) else (
  set "CACHE_ROOT=!TEMP!\fortify-skill"
)

if not defined RUNTIME (
  if not exist "%CONFIG%" (
    echo missing runtime bootstrap config: "%CONFIG%" 1>&2
    exit /b 1
  )

  set "TARGET_CACHE_DIR=!CACHE_ROOT!\!TARGET!"
  set "ARCHIVE_BASENAME=node-!FORTIFY_RUNTIME_VERSION!-win-x64"
  set "ARCHIVE_NAME=!ARCHIVE_BASENAME!.zip"
  set "ARCHIVE_PATH=!TARGET_CACHE_DIR!\!ARCHIVE_NAME!"
  set "TEMP_ARCHIVE=!ARCHIVE_PATH!.download"
  set "RUNTIME=!TARGET_CACHE_DIR!\!ARCHIVE_BASENAME!\node.exe"
  set "RUNTIME_MODE=bootstrap"

  if defined FORTIFY_RUNTIME_BASE_URL (
    set "MIRROR_URL=!FORTIFY_RUNTIME_BASE_URL!"
  ) else (
    set "MIRROR_URL=!FORTIFY_RUNTIME_DEFAULT_BASE_URL!"
  )

  if not exist "!RUNTIME!" (
    mkdir "!TARGET_CACHE_DIR!" >nul 2>&1
    set "DOWNLOAD_URL=!MIRROR_URL!/!FORTIFY_RUNTIME_VERSION!/!ARCHIVE_NAME!"

    powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest -Uri '!DOWNLOAD_URL!' -OutFile '!TEMP_ARCHIVE!'" >nul

    for /f "usebackq delims=" %%H in (`powershell -NoProfile -ExecutionPolicy Bypass -Command "(Get-FileHash -Algorithm SHA256 '!TEMP_ARCHIVE!').Hash.ToLower()"`) do set "ACTUAL_SHA=%%H"
    if /I not "!ACTUAL_SHA!"=="!FORTIFY_RUNTIME_SHA256_WIN32_X64!" (
      echo runtime checksum mismatch for !TARGET!: expected !FORTIFY_RUNTIME_SHA256_WIN32_X64! got !ACTUAL_SHA! 1>&2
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

call :command_requires_fcli %*

set "JAVA_RUNTIME="
set "JAVA_RUNTIME_MODE="
set "FCLI_JAR="
set "FCLI_JAR_MODE="

if "!NEEDS_FCLI_JAR!"=="1" (
  set "SYSTEM_JAVA="
  for /f "delims=" %%I in ('where java 2^>nul') do (
    if not defined SYSTEM_JAVA set "SYSTEM_JAVA=%%~fI"
  )

  if defined SYSTEM_JAVA (
    set "SYSTEM_JAVA_VERSION="
    for /f "tokens=3 delims= " %%V in ('"!SYSTEM_JAVA!" -version 2^>^&1 ^| findstr /i "version"') do (
      if not defined SYSTEM_JAVA_VERSION set "SYSTEM_JAVA_VERSION=%%~V"
    )
    set "SYSTEM_JAVA_VERSION=!SYSTEM_JAVA_VERSION:"=!"

    if defined SYSTEM_JAVA_VERSION (
      for /f "tokens=1,2 delims=." %%A in ("!SYSTEM_JAVA_VERSION!") do (
        if "%%A"=="1" (
          set "SYSTEM_JAVA_MAJOR=%%B"
        ) else (
          set "SYSTEM_JAVA_MAJOR=%%A"
        )
      )
      set "SYSTEM_JAVA_MAJOR_NUM="
      2>nul set /a SYSTEM_JAVA_MAJOR_NUM=!SYSTEM_JAVA_MAJOR!+0
      if defined SYSTEM_JAVA_MAJOR_NUM if !SYSTEM_JAVA_MAJOR_NUM! GEQ !FORTIFY_JAVA_MIN_MAJOR! (
        set "JAVA_RUNTIME=!SYSTEM_JAVA!"
        set "JAVA_RUNTIME_MODE=system"
      )
    )
  )

  if not defined JAVA_RUNTIME if exist "%ROOT_DIR%\runtimes\win32-x64\jre\bin\java.exe" (
    set "JAVA_RUNTIME=%ROOT_DIR%\runtimes\win32-x64\jre\bin\java.exe"
    set "JAVA_RUNTIME_MODE=packaged"
  )

  if not defined JAVA_RUNTIME (
    if not exist "%CONFIG%" (
      echo missing runtime bootstrap config: "%CONFIG%" 1>&2
      exit /b 1
    )
    if not defined FORTIFY_JAVA_RUNTIME_URL_WIN32_X64 (
      echo missing java runtime download url for !TARGET! 1>&2
      exit /b 1
    )
    if not defined FORTIFY_JAVA_RUNTIME_SHA256_WIN32_X64 (
      echo missing java runtime checksum for !TARGET! 1>&2
      exit /b 1
    )

    set "JAVA_TARGET_CACHE_DIR=!CACHE_ROOT!\java\!TARGET!\!FORTIFY_JAVA_RUNTIME_VERSION!"
    set "JAVA_EXTRACT_DIR=!JAVA_TARGET_CACHE_DIR!\extracted"
    set "JAVA_ARCHIVE_PATH=!JAVA_TARGET_CACHE_DIR!\runtime.zip"
    set "TEMP_JAVA_ARCHIVE=!JAVA_ARCHIVE_PATH!.download"

    if exist "!JAVA_EXTRACT_DIR!" (
      for /r "!JAVA_EXTRACT_DIR!" %%J in (java.exe) do (
        if not defined JAVA_RUNTIME set "JAVA_RUNTIME=%%~fJ"
      )
    )

    if not defined JAVA_RUNTIME (
      mkdir "!JAVA_TARGET_CACHE_DIR!" >nul 2>&1

      if defined FORTIFY_JAVA_RUNTIME_URL (
        set "JAVA_DOWNLOAD_URL=!FORTIFY_JAVA_RUNTIME_URL!"
      ) else (
        set "JAVA_DOWNLOAD_URL=!FORTIFY_JAVA_RUNTIME_URL_WIN32_X64!"
      )

      powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest -Uri '!JAVA_DOWNLOAD_URL!' -OutFile '!TEMP_JAVA_ARCHIVE!'" >nul

      for /f "usebackq delims=" %%H in (`powershell -NoProfile -ExecutionPolicy Bypass -Command "(Get-FileHash -Algorithm SHA256 '!TEMP_JAVA_ARCHIVE!').Hash.ToLower()"`) do set "ACTUAL_JAVA_SHA=%%H"
      if /I not "!ACTUAL_JAVA_SHA!"=="!FORTIFY_JAVA_RUNTIME_SHA256_WIN32_X64!" (
        echo java runtime checksum mismatch for !TARGET!: expected !FORTIFY_JAVA_RUNTIME_SHA256_WIN32_X64! got !ACTUAL_JAVA_SHA! 1>&2
        exit /b 1
      )

      move /Y "!TEMP_JAVA_ARCHIVE!" "!JAVA_ARCHIVE_PATH!" >nul
      if exist "!JAVA_EXTRACT_DIR!" rmdir /s /q "!JAVA_EXTRACT_DIR!"
      mkdir "!JAVA_EXTRACT_DIR!" >nul 2>&1
      powershell -NoProfile -ExecutionPolicy Bypass -Command "Expand-Archive -LiteralPath '!JAVA_ARCHIVE_PATH!' -DestinationPath '!JAVA_EXTRACT_DIR!' -Force" >nul

      for /r "!JAVA_EXTRACT_DIR!" %%J in (java.exe) do (
        if not defined JAVA_RUNTIME set "JAVA_RUNTIME=%%~fJ"
      )
    )

    if not defined JAVA_RUNTIME (
      echo missing extracted java runtime executable in "!JAVA_EXTRACT_DIR!" 1>&2
      exit /b 1
    )

    set "JAVA_RUNTIME_MODE=bootstrap"
  )

  if exist "!LEGACY_FCLI_JAR!" (
    set "FCLI_JAR=!LEGACY_FCLI_JAR!"
    set "FCLI_JAR_MODE=packaged"
  ) else (
    if not exist "%CONFIG%" (
      echo missing runtime bootstrap config: "%CONFIG%" 1>&2
      exit /b 1
    )
    if not defined FORTIFY_FCLI_DEFAULT_URL (
      echo missing fcli jar download url 1>&2
      exit /b 1
    )
    if not defined FORTIFY_FCLI_SHA256 (
      echo missing fcli jar checksum 1>&2
      exit /b 1
    )

    set "FCLI_TARGET_CACHE_DIR=!CACHE_ROOT!\fcli\!FORTIFY_FCLI_VERSION!"
    set "FCLI_JAR=!FCLI_TARGET_CACHE_DIR!\fcli.jar"

    if not exist "!FCLI_JAR!" (
      mkdir "!FCLI_TARGET_CACHE_DIR!" >nul 2>&1

      if defined FORTIFY_FCLI_URL (
        set "FCLI_DOWNLOAD_URL=!FORTIFY_FCLI_URL!"
      ) else (
        set "FCLI_DOWNLOAD_URL=!FORTIFY_FCLI_DEFAULT_URL!"
      )

      set "TEMP_FCLI_JAR=!FCLI_JAR!.download"
      powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest -Uri '!FCLI_DOWNLOAD_URL!' -OutFile '!TEMP_FCLI_JAR!'" >nul

      for /f "usebackq delims=" %%H in (`powershell -NoProfile -ExecutionPolicy Bypass -Command "(Get-FileHash -Algorithm SHA256 '!TEMP_FCLI_JAR!').Hash.ToLower()"`) do set "ACTUAL_FCLI_SHA=%%H"
      if /I not "!ACTUAL_FCLI_SHA!"=="!FORTIFY_FCLI_SHA256!" (
        echo fcli jar checksum mismatch: expected !FORTIFY_FCLI_SHA256! got !ACTUAL_FCLI_SHA! 1>&2
        exit /b 1
      )

      move /Y "!TEMP_FCLI_JAR!" "!FCLI_JAR!" >nul
    )

    set "FCLI_JAR_MODE=bootstrap"
  )
)

set "FORTIFY_SKILL_ROOT=%ROOT_DIR%"
set "FORTIFY_SKILL_RUNTIME=!RUNTIME!"
set "FORTIFY_SKILL_ENTRYPOINT=%ENTRY%"
if defined JAVA_RUNTIME set "FORTIFY_SKILL_JAVA_RUNTIME=!JAVA_RUNTIME!"
if defined JAVA_RUNTIME_MODE set "FORTIFY_JAVA_RUNTIME_MODE=!JAVA_RUNTIME_MODE!"
if defined FCLI_JAR set "FORTIFY_SKILL_FCLI_JAR=!FCLI_JAR!"
if defined FCLI_JAR_MODE set "FORTIFY_FCLI_MODE=!FCLI_JAR_MODE!"
set "FORTIFY_RUNTIME_MODE=!RUNTIME_MODE!"
set "FORTIFY_RUNTIME_CACHE_DIR=!CACHE_ROOT!"
if defined MIRROR_URL set "FORTIFY_RUNTIME_MIRROR_URL=!MIRROR_URL!"

"!RUNTIME!" "%ENTRY%" %*
exit /b %ERRORLEVEL%

:command_requires_fcli
set "NEEDS_FCLI_JAR=0"
:parse_next_arg
if "%~1"=="" exit /b 0
if /I "%~1"=="--allow-write" (
  shift
  goto parse_next_arg
)
if /I "%~1"=="--allow-dangerous" (
  shift
  goto parse_next_arg
)
if /I "%~1"=="--config" (
  if "%~2"=="" (
    set "NEEDS_FCLI_JAR=1"
    exit /b 0
  )
  shift
  shift
  goto parse_next_arg
)
if /I "%~1"=="help" exit /b 0
if /I "%~1"=="-h" exit /b 0
if /I "%~1"=="--help" exit /b 0
if /I "%~1"=="version" exit /b 0
if /I "%~1"=="--version" exit /b 0
if /I "%~1"=="config" exit /b 0
set "NEEDS_FCLI_JAR=1"
exit /b 0

:unsupported
echo unsupported platform: win32-%ARCH% 1>&2
exit /b 1
