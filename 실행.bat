@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem seeds 폴더의 글을 고쳤다면 Node.js가 있을 때 데이터를 다시 만든 뒤 사이트를 연다
where node >nul 2>nul
if not errorlevel 1 (
  echo 데이터 다시 만드는 중...
  node build.js
)
start "" "%~dp0docs\index.html"
