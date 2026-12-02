@echo off
setlocal
echo ========================================================
echo   Starting IDEON - Alva's Institute of Engg & Tech
echo   "One Idea Can Change Everything."
echo ========================================================
set PATH=C:\Program Files\nodejs;%PATH%
cd /d "%~dp0"
call "C:\Program Files\nodejs\npm.cmd" run dev
pause
