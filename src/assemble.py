"""Arma la app (un solo HTML) a partir de las piezas de src/.
Uso, desde la raíz del repo:  python3 src/assemble.py   ->  escribe app/index.html
"""
import os,re,base64,hashlib
D=os.path.dirname(os.path.abspath(__file__))+os.sep
OUT=os.path.join(D,os.pardir,"app","index.html")
v3=open(D+'v3.html').read()
# fuentes adentro del archivo (base64) en vez de Google Fonts, para que ande sin internet
GF=re.search(r'<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2\?[^"]*" rel="stylesheet">\n',v3)
assert GF,'no encontré los links de Google Fonts en v3.html'
fcss=open(D+'fonts/fonts.css').read()
def b64font(m):
    f=m.group(1);assert re.fullmatch(r'[a-z0-9-]+\.woff2',f),f
    return "url(data:font/woff2;base64,"+base64.b64encode(open(D+'fonts/'+f,'rb').read()).decode()+")"
fcss=re.sub(r'url\(([^)]+)\)',b64font,fcss)
assert 'url(http' not in fcss
FONTSTYLE='<style>\n'+fcss+'</style>\n'
# exportador (mediabunny) adentro del archivo, mismo hash que la versión del CDN
MB=open(D+'vendor/mediabunny.min.mjs','rb').read()
MB_SRI='sha384-'+base64.b64encode(hashlib.sha384(MB).digest()).decode()
MB=MB.decode()
assert '</script' not in MB.lower() and '<!--' not in MB
head=v3[:v3.index('<style>')+len('<style>')]
assert head.count(GF.group(0))==1
head=head.replace(GF.group(0),FONTSTYLE)
css=v3[v3.index('<style>')+len('<style>'):v3.index('</style>')]
rm=["body[data-layout=side] .panel{grid-template-rows:auto auto minmax(0,1fr)}\n","body[data-layout=bottom] .panel{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);grid-template-rows:auto minmax(0,1fr)}\n","body[data-layout=side] .browser{max-height:232px;border-bottom:1px solid var(--edge)}\n","body[data-layout=bottom] .browser{border-right:1px solid var(--edge)}\n","scrollbar-width:none;grid-column:1/-1;","  body[data-layout] .panel{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto}\n","  body[data-layout] .browser{max-height:none;border-right:0;border-bottom:1px solid var(--edge)}\n"]
for a in rm:
    assert css.count(a)==1,a
    css=css.replace(a,"scrollbar-width:none;" if a.startswith("scrollbar") else "")
extra=open(D+'extra.css').read().replace("touch-action:none}\n.lrow.sel","}\n.lrow.sel").replace(".cats{grid-area:cats;grid-column:auto!important;",".cats{grid-area:cats;")
extra+=open(D+'extra2.css').read()+open(D+'extra3.css').read()
js=open(D+'app.js').read();assert js.count(MB_SRI)==1,'el MB_SRI de app.js no coincide con src/vendor/mediabunny.min.mjs';BOOT='/* ================= boot ================= */'
assert js.count(BOOT)==1
js=js.replace(BOOT,open(D+'ui3.js').read()+'\n'+BOOT)
# bienvenida: el logo sale de brand/ y la imagen va adentro del archivo
body=open(D+'body.html').read();assert body.count('{{LOCKUP}}')==1 and extra.count('{{BIENVENIDA}}')==1
body=body.replace('{{LOCKUP}}',open(os.path.join(D,os.pardir,'brand','lockup.svg')).read().strip())
extra=extra.replace('{{BIENVENIDA}}','data:image/jpeg;base64,'+base64.b64encode(open(D+'img/bienvenida.jpg','rb').read()).decode())
html=head+css+extra+"</style>\n</head>\n"+body+"\n<script type=\"text/plain\" id=\"mbLib\">"+MB+"</script>\n<script>\n"+js+"\n</script>\n</body>\n</html>\n"
open(OUT,'w').write(html)
print(len(html))
