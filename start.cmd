@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 goto use_python
py -3 -B "%~dp0server.py" --open
goto done
:use_python
python -B "%~dp0server.py" --open
:done
if errorlevel 1 pause
