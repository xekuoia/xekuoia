; The installer with the look of xekuoia: one dark window, the progress over the artwork, and a last screen that offers to open it.
; It asks nothing: always for this user, without administrator. Images and fonts are in instalador/

!macro customInstallMode
  StrCpy $isForceCurrentInstall "1"
!macroend

!ifndef BUILD_UNINSTALLER
!include nsDialogs.nsh
!include WinMessages.nsh
!define XK_W 640
!define XK_H 400
!define XK_INK 0x0E0D12
!define XK_PAPER 0xF4F1EC
!define XK_MUTED 0x9C98A8
; Volt, as the progress bar wants it: blue, green, red
!define XK_VOLT 0x2EFFC8
!define XK_LINE 0x372C2E
!define MUI_CUSTOMFUNCTION_GUIINIT xkWindow

Var xkTitle
Var xkText
Var xkSmall
Var xkArt
Var xkBtn
Var xkOnlyClose

; a label over the dark part of the artwork: parent, text, x, y, width, height, font, colour
!macro xkLabel PARENT TEXT X Y W H FONT COLOR
  System::Call 'user32::CreateWindowEx(i 0, t "STATIC", t "${TEXT}", i 0x50000000, i ${X}, i ${Y}, i ${W}, i ${H}, p ${PARENT}, p 0, p 0, p 0) p.r9'
  SendMessage $9 ${WM_SETFONT} ${FONT} 1
  SetCtlColors $9 ${COLOR} ${XK_INK}
!macroend

!macro xkHide ID
  GetDlgItem $0 $HWNDPARENT ${ID}
  ShowWindow $0 ${SW_HIDE}
!macroend
!macro xkAway ID
  GetDlgItem $0 $HWNDPARENT ${ID}
  System::Call 'user32::SetWindowPos(p $0, p 0, i -400, i -400, i 80, i 24, i 0x14)'
!macroend

; the artwork, behind everything else on the page $8
!macro xkArtwork FILE
  System::Call 'user32::LoadImage(p 0, t "$PLUGINSDIR\${FILE}", i 0, i 0, i 0, i 0x10) p.s'
  Pop $xkArt
  System::Call 'user32::CreateWindowEx(i 0, t "STATIC", t "", i 0x5400000E, i 0, i 0, i ${XK_W}, i ${XK_H}, p r8, p 0, p 0, p 0) p.r9'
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

!macro customPageAfterChangeDir
Function xkWindow
  InitPluginsDir
  SetOutPath $PLUGINSDIR
  File "${PROJECT_DIR}\instalador\instalando.bmp"
  File "${PROJECT_DIR}\instalador\listo.bmp"
  File "${PROJECT_DIR}\instalador\boton-es.bmp"
  File "${PROJECT_DIR}\instalador\boton-en.bmp"
  File "${PROJECT_DIR}\instalador\texto.ttf"
  File "${PROJECT_DIR}\instalador\titulo.ttf"
  System::Call 'gdi32::AddFontResourceEx(t "$PLUGINSDIR\texto.ttf", i 0x10, p 0)'
  System::Call 'gdi32::AddFontResourceEx(t "$PLUGINSDIR\titulo.ttf", i 0x10, p 0)'
  System::Call 'gdi32::CreateFont(i -27, i 0, i 0, i 0, i 400, i 0, i 0, i 0, i 1, i 0, i 0, i 5, i 0, t "xekuoia Titulo") p.s'
  Pop $xkTitle
  System::Call 'gdi32::CreateFont(i -15, i 0, i 0, i 0, i 400, i 0, i 0, i 0, i 1, i 0, i 0, i 5, i 0, t "xekuoia Texto") p.s'
  Pop $xkText
  System::Call 'gdi32::CreateFont(i -12, i 0, i 0, i 0, i 400, i 0, i 0, i 0, i 1, i 0, i 0, i 5, i 0, t "xekuoia Texto") p.s'
  Pop $xkSmall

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

Function xkInstalling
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
  System::Call 'user32::SetWindowPos(p r0, p 0, i 40, i 306, i 240, i 6, i 0x24)'
  !insertmacro xkLabel r8 "$(xkInstallingTitle)" 40 138 260 72 $xkTitle ${XK_PAPER}
  !insertmacro xkLabel r8 "$(xkInstallingText)" 40 188 240 64 $xkText ${XK_MUTED}
  !insertmacro xkLabel r8 "$(xkFoot)" 40 344 260 18 $xkSmall ${XK_MUTED}
  !insertmacro xkArtwork "instalando.bmp"
FunctionEnd

  !define MUI_PAGE_CUSTOMFUNCTION_SHOW xkInstalling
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

Function xkDone
  nsDialogs::Create 1018
  Pop $8
  SetCtlColors $8 ${XK_PAPER} ${XK_INK}
  System::Call 'user32::SetWindowPos(p r8, p 0, i 0, i 0, i ${XK_W}, i ${XK_H}, i 0x14)'
  GetDlgItem $0 $HWNDPARENT 1
  SendMessage $0 ${WM_SETTEXT} 0 "STR:$(xkOpenApp)"
  ${NSD_CreateBitmap} 40 292 168 44 "$(xkOpenApp)"
  Pop $xkBtn
  ${NSD_OnClick} $xkBtn xkClickOpen
  System::Call 'user32::LoadImage(p 0, t "$PLUGINSDIR\$(xkButton)", i 0, i 0, i 0, i 0x10) p.s'
  Pop $1
  SendMessage $xkBtn ${STM_SETIMAGE} 0 $1
  ${NSD_CreateLabel} 226 303 80 22 "$(xkClose)"
  Pop $0
  SendMessage $0 ${WM_SETFONT} $xkText 1
  SetCtlColors $0 ${XK_PAPER} ${XK_INK}
  ${NSD_OnClick} $0 xkClickClose
  !insertmacro xkLabel r8 "$(xkDoneTitle)" 40 138 270 72 $xkTitle ${XK_PAPER}
  !insertmacro xkLabel r8 "$(xkDoneText)" 40 224 250 44 $xkText ${XK_MUTED}
  !insertmacro xkLabel r8 "$(xkFoot)" 40 358 260 18 $xkSmall ${XK_MUTED}
  !insertmacro xkArtwork "listo.bmp"
  nsDialogs::Show
FunctionEnd

  AutoCloseWindow true
  Page custom xkDone xkOpen " "
!macroend

!macro customHeader
  LangString xkInstallingTitle 3082 "Instalando xekuoia"
  LangString xkInstallingTitle 1033 "Installing xekuoia"
  LangString xkInstallingText 3082 "Tarda menos de un minuto. No hace falta que hagas nada."
  LangString xkInstallingText 1033 "It takes less than a minute. There is nothing you need to do."
  LangString xkDoneTitle 3082 "Listo, ya está instalada"
  LangString xkDoneTitle 1033 "Done, it is installed"
  LangString xkDoneText 3082 "Tocá imágenes. Componé en vivo."
  LangString xkDoneText 1033 "Play images. Compose live."
  LangString xkFoot 3082 "Gratis, open source, hecho en Bariloche"
  LangString xkFoot 1033 "Free, open source, made in Bariloche"
  LangString xkOpenApp 3082 "Abrir xekuoia"
  LangString xkOpenApp 1033 "Open xekuoia"
  LangString xkButton 3082 "boton-es.bmp"
  LangString xkButton 1033 "boton-en.bmp"
  LangString xkClose 3082 "Cerrar"
  LangString xkClose 1033 "Close"
!macroend
!endif
