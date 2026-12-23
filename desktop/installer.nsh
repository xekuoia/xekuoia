; The installer with the look of xekuoia: one dark window, the progress over the artwork, and a last screen that offers to open it.
; It asks nothing: always for this user, without administrator. The images, with their texts, are in instalador/

!macro customInstallMode
  StrCpy $isForceCurrentInstall "1"
!macroend

!ifndef BUILD_UNINSTALLER
!include nsDialogs.nsh
!include WinMessages.nsh
!define XK_W 720
!define XK_H 450
!define XK_INK 0x0E0D12
!define XK_PAPER 0xF4F1EC
; Volt, as the progress bar wants it: blue, green, red
!define XK_VOLT 0x2EFFC8
!define XK_LINE 0x372C2E
!define MUI_CUSTOMFUNCTION_GUIINIT xkWindow

Var xkArt
Var xkBtn
Var xkOnlyClose

!macro xkHide ID
  GetDlgItem $0 $HWNDPARENT ${ID}
  ShowWindow $0 ${SW_HIDE}
!macroend
!macro xkAway ID
  GetDlgItem $0 $HWNDPARENT ${ID}
  System::Call 'user32::SetWindowPos(p $0, p 0, i -400, i -400, i 80, i 24, i 0x14)'
!macroend

; the artwork, behind everything else on the page $8
!macro xkArtwork FILE TEXT
  System::Call 'user32::LoadImage(p 0, t "$PLUGINSDIR\${FILE}-$(xkLang).bmp", i 0, i 0, i 0, i 0x10) p.s'
  Pop $xkArt
  System::Call 'user32::CreateWindowEx(i 0, t "STATIC", t "${TEXT}", i 0x5400000E, i 0, i 0, i ${XK_W}, i ${XK_H}, p r8, p 0, p 0, p 0) p.r9'
  SendMessage $9 ${STM_SETIMAGE} 0 $xkArt
  System::Call 'user32::SetWindowPos(p r9, p 1, i 0, i 0, i 0, i 0, i 0x13)'
!macroend

; /lang=3082 or /lang=1033 chooses the language by hand; otherwise it is the one of Windows
!macro customInit
  ${GetParameters} $R0
  ${GetOptions} $R0 "/lang=" $R1
  ${IfNot} ${Errors}
    StrCpy $LANGUAGE $R1
  ${EndIf}
!macroend

!macro xkImageButton X Y W H FILE TEXT CLICK
  ${NSD_CreateBitmap} ${X} ${Y} ${W} ${H} "${TEXT}"
  Pop $xkBtn
  ${NSD_OnClick} $xkBtn ${CLICK}
  System::Call 'user32::LoadImage(p 0, t "$PLUGINSDIR\${FILE}-$(xkLang).bmp", i 0, i 0, i 0, i 0x10) p.s'
  Pop $1
  SendMessage $xkBtn ${STM_SETIMAGE} 0 $1
!macroend

!macro customPageAfterChangeDir
Function xkWindow
  InitPluginsDir
  SetOutPath $PLUGINSDIR
  File "${PROJECT_DIR}\instalador\instalando-es.bmp"
  File "${PROJECT_DIR}\instalador\instalando-en.bmp"
  File "${PROJECT_DIR}\instalador\listo-es.bmp"
  File "${PROJECT_DIR}\instalador\listo-en.bmp"
  File "${PROJECT_DIR}\instalador\boton-es.bmp"
  File "${PROJECT_DIR}\instalador\boton-en.bmp"
  File "${PROJECT_DIR}\instalador\cerrar-es.bmp"
  File "${PROJECT_DIR}\instalador\cerrar-en.bmp"

  ; dark title bar, where Windows has it
  System::Call 'dwmapi::DwmSetWindowAttribute(p $HWNDPARENT, i 20, *i 1, i 4)'
  SetCtlColors $HWNDPARENT ${XK_PAPER} ${XK_INK}

  ; the standard pieces go away; the buttons stay out of sight, so Enter and Esc still work
  !insertmacro xkHide 1028
  !insertmacro xkHide 1034
  !insertmacro xkHide 1035
  !insertmacro xkHide 1036
  !insertmacro xkHide 1037
  !insertmacro xkHide 1038
  !insertmacro xkHide 1039
  !insertmacro xkHide 1045
  !insertmacro xkHide 1046
  !insertmacro xkHide 1256
  !insertmacro xkAway 1
  !insertmacro xkAway 2
  !insertmacro xkAway 3

  ; the window with ${XK_W} x ${XK_H} inside, centred, and the page filling it
  System::Call '*(i 0, i 0, i ${XK_W}, i ${XK_H}) p.r1'
  System::Call 'user32::GetWindowLong(p $HWNDPARENT, i -16) i.r2'
  System::Call 'user32::GetWindowLong(p $HWNDPARENT, i -20) i.r3'
  System::Call 'user32::AdjustWindowRectEx(p r1, i r2, i 0, i r3)'
  System::Call '*$1(i.r4, i.r5, i.r6, i.r7)'
  System::Free $1
  IntOp $6 $6 - $4
  IntOp $7 $7 - $5
  System::Call 'user32::GetSystemMetrics(i 0) i.r4'
  System::Call 'user32::GetSystemMetrics(i 1) i.r5'
  IntOp $4 $4 - $6
  IntOp $4 $4 / 2
  IntOp $5 $5 - $7
  IntOp $5 $5 / 2
  System::Call 'user32::SetWindowPos(p $HWNDPARENT, p 0, i r4, i r5, i r6, i r7, i 0x14)'
  GetDlgItem $0 $HWNDPARENT 1018
  System::Call 'user32::SetWindowPos(p r0, p 0, i 0, i 0, i ${XK_W}, i ${XK_H}, i 0x14)'
FunctionEnd

Function xkInstallPage
  FindWindow $8 "#32770" "" $HWNDPARENT
  System::Call 'user32::SetWindowPos(p r8, p 0, i 0, i 0, i ${XK_W}, i ${XK_H}, i 0x14)'
  System::Call 'user32::GetWindowLong(p r8, i -16) i.r0'
  IntOp $0 $0 | 0x02000000
  System::Call 'user32::SetWindowLong(p r8, i -16, i r0)'
  SetCtlColors $8 ${XK_PAPER} ${XK_INK}
  GetDlgItem $0 $8 1006
  ShowWindow $0 ${SW_HIDE}
  GetDlgItem $0 $8 1016
  ShowWindow $0 ${SW_HIDE}
  GetDlgItem $0 $8 1027
  ShowWindow $0 ${SW_HIDE}
  ; flat bar: without the Windows theme nor its sunken edge
  GetDlgItem $0 $8 1004
  System::Call 'uxtheme::SetWindowTheme(p r0, w " ", w " ")'
  System::Call 'user32::GetWindowLong(p r0, i -16) i.r1'
  IntOp $1 $1 | 0x04000001
  IntOp $1 $1 & 0xFF7FFFFF
  System::Call 'user32::SetWindowLong(p r0, i -16, i r1)'
  System::Call 'user32::SetWindowLong(p r0, i -20, i 0)'
  SendMessage $0 0x409 0 ${XK_VOLT}
  SendMessage $0 0x2001 0 ${XK_LINE}
  System::Call 'user32::SetWindowPos(p r0, p 0, i 40, i 368, i 294, i 6, i 0x24)'
  !insertmacro xkArtwork "instalando" "$(xkInstalling)"
FunctionEnd

  !define MUI_PAGE_CUSTOMFUNCTION_SHOW xkInstallPage
!macroend

!macro customFinishPage
Function xkOpen
  ${If} $xkOnlyClose != "1"
    ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" ""
  ${EndIf}
FunctionEnd

Function xkClickOpen
  Pop $0
  SendMessage $HWNDPARENT ${WM_COMMAND} 1 0
FunctionEnd

Function xkClickClose
  Pop $0
  StrCpy $xkOnlyClose "1"
  SendMessage $HWNDPARENT ${WM_COMMAND} 1 0
FunctionEnd

Function xkDonePage
  nsDialogs::Create 1018
  Pop $8
  SetCtlColors $8 ${XK_PAPER} ${XK_INK}
  System::Call 'user32::SetWindowPos(p r8, p 0, i 0, i 0, i ${XK_W}, i ${XK_H}, i 0x14)'
  GetDlgItem $0 $HWNDPARENT 1
  SendMessage $0 ${WM_SETTEXT} 0 "STR:$(xkOpenApp)"
  !insertmacro xkImageButton 40 326 168 44 "boton" "$(xkOpenApp)" xkClickOpen
  !insertmacro xkImageButton 226 334 70 28 "cerrar" "$(xkClose)" xkClickClose
  !insertmacro xkArtwork "listo" "$(xkDone)"
  nsDialogs::Show
FunctionEnd

  AutoCloseWindow true
  Page custom xkDonePage xkOpen " "
!macroend

!macro customHeader
  LangString xkLang 3082 "es"
  LangString xkLang 1033 "en"
  LangString xkInstalling 3082 "Instalando xekuoia"
  LangString xkInstalling 1033 "Installing xekuoia"
  LangString xkDone 3082 "Listo, ya está instalada"
  LangString xkDone 1033 "Done, it is installed"
  LangString xkOpenApp 3082 "Abrir xekuoia"
  LangString xkOpenApp 1033 "Open xekuoia"
  LangString xkClose 3082 "Cerrar"
  LangString xkClose 1033 "Close"
!macroend
!endif
