@echo off
title Compilador y Desplegador Firebase 🚀
cls

echo =====================================================
echo   ☕ INICIANDO PROCESO DE DESPLIEGUE AUTOMÁTICO
echo =====================================================
echo.
echo ¿Que sitio queres actualizar?
echo 1. Lulo Prode (lulomundial)
echo 2. TaTeTI Mundial (tatetimundial)
echo 3. Ambos sitios
echo.
set /p option="Elegi una opcion (1, 2 o 3): "

if "%option%"=="1" (
    set TARGET=lulo
) else if "%option%"=="2" (
    set TARGET=tatetimundial
) else if "%option%"=="3" (
    set TARGET=ambos
) else (
    echo Opcion invalida.
    pause
    exit /b
)

echo.
if "%TARGET%"=="ambos" (
    echo [1/2] 📦 Compilando y Subiendo Lulo...
    call npm run deploy:lulo
    if %errorlevel% neq 0 (
        echo ❌ ERROR: Fallo Lulo.
        pause
        exit /b %errorlevel%
    )
    
    echo.
    echo [2/2] 📦 Compilando y Subiendo TaTeTI...
    call npm run deploy:tatetimundial
    if %errorlevel% neq 0 (
        echo ❌ ERROR: Fallo TaTeTI.
        pause
        exit /b %errorlevel%
    )
) else (
    echo 📦 Compilando y Subiendo %TARGET%...
    call npm run deploy:%TARGET%
    if %errorlevel% neq 0 (
        echo ❌ ERROR: Fallo el despliegue de %TARGET%.
        pause
        exit /b %errorlevel%
    )
)

echo.
echo =====================================================
echo   🎉 ¡PROYECTO EN LA NUBE! Tu app ya esta actualizada.
echo =====================================================
echo.
pause