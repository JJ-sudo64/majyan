@echo off
rem Build the Android debug APK. JDK 21 and the Android SDK live in C:\Users\user\android-dev
rem (the PC-wide Java settings are left untouched).  Usage: packages\app\build-android.cmd
setlocal
set "TOOLS=C:\Users\user\android-dev"
for /d %%D in ("%TOOLS%\jdk-21*") do set "JAVA_HOME=%%D"
set "ANDROID_HOME=%TOOLS%\sdk"
set "ANDROID_SDK_ROOT=%ANDROID_HOME%"
set "PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%PATH%"
cd /d "%~dp0"
call npx cap sync android || exit /b 1
cd android
call .\gradlew.bat assembleDebug || exit /b 1
echo.
echo Done: %~dp0android\app\build\outputs\apk\debug\app-debug.apk
endlocal
