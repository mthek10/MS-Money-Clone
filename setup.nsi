Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!define APP "MS-Money-Clone"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\MS-Money-Clone"
Name "${APP}"
OutFile "../outputs/MS-Money-Clone-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\MS-Money-Clone"
RequestExecutionLevel user
SetCompressor zlib
SetDatablockOptimize off
VIProductVersion "1.22.0.0"
VIAddVersionKey "ProductName" "${APP}"
VIAddVersionKey "FileDescription" "${APP} Setup"
VIAddVersionKey "FileVersion" "1.22.0"
VIAddVersionKey "LegalCopyright" "Based on Monize, licensed under AGPL-3.0-only"
!define MUI_ICON "Monize/desktop/build/icon.ico"
!define MUI_WELCOMEPAGE_TEXT "This will install MS-Money-Clone for your Windows account. Please quit any running copy from the system tray before continuing. Your data stays in a separate folder."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\MS-Money-Clone.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Function .onInit
 ${IfNot} ${RunningX64}
 MessageBox MB_OK "This application requires 64-bit Windows."
 Abort
 ${EndIf}
FunctionEnd
Section
 SetShellVarContext current
 StrCpy $INSTDIR "$LOCALAPPDATA\Programs\MS-Money-Clone"
 SetOutPath "$INSTDIR"
 File /r "app/*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$DESKTOP\MS-Money-Clone.lnk" "$INSTDIR\MS-Money-Clone.exe"
 CreateShortcut "$SMPROGRAMS\MS-Money-Clone.lnk" "$INSTDIR\MS-Money-Clone.exe"
 WriteRegStr HKCU "${KEY}" "DisplayName" "${APP}"
 WriteRegStr HKCU "${KEY}" "DisplayVersion" "1.22.0"
 WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\MS-Money-Clone.exe"
 WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 WriteRegDWORD HKCU "${KEY}" "NoModify" 1
 WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd
Section Uninstall
 SetShellVarContext current
 StrCpy $INSTDIR "$LOCALAPPDATA\Programs\MS-Money-Clone"
 Delete "$DESKTOP\MS-Money-Clone.lnk"
 Delete "$SMPROGRAMS\MS-Money-Clone.lnk"
 !include "remove.nsh"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "${KEY}"
SectionEnd
