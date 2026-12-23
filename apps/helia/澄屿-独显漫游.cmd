@echo off
setlocal
chcp 65001 >nul
set "browser="
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "browser=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "browser=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "browser=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
set "city=%~dp0澄屿.html"
if not exist "%city%" exit /b 1
if not defined browser (
 start "" "%city%"
) else (
 start "" "%browser%" --user-data-dir="%LOCALAPPDATA%\HeliaCity\Viewer" --no-first-run --no-default-browser-check --disable-sync --force-high-performance-gpu --use-angle=d3d11 --start-maximized "%city%"
)
endlocal
