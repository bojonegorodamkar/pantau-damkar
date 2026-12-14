@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "REPO=%CD%"
set GIT_CONFIG_COUNT=1
set GIT_CONFIG_KEY_0=safe.directory
set "GIT_CONFIG_VALUE_0=%REPO:\=/%"
echo Membangun dashboard dari Excel di folder data...
python build.py
if errorlevel 1 (
  echo.
  echo GAGAL. Baca pesan di atas, perbaiki, lalu jalankan lagi.
  pause
  exit /b 1
)
echo.
echo Mengunggah ke GitHub...
git add index.html embedded.js
git commit -m "Update data dashboard %date%"
git push
echo.
echo Selesai. Dashboard terbarui dalam 1-2 menit.
pause
