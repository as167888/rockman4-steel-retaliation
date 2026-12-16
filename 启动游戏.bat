@echo off
chcp 65001 >nul
rem 直接用默认浏览器打开 index.html 即可开始游戏
start "" "%~dp0index.html"
exit /b 0
