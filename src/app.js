{
const PRISTINE='<!DOCTYPE html>\n'+document.documentElement.outerHTML;
const ARTIFACT_URL='https://claude.ai/artifact/4VDW7zrc1orxiD6xGstc3t';
const IN_ARTIFACT=typeof window.claude?.use==='function';
const OUT=location.hash==='#salida';
if(OUT) document.body.dataset.mode='out';
/* video memory meter: count what this window puts in the graphics card (textures and frame buffers), level 0 only; never breaks drawing */
const VRAM={tex:new WeakMap(),bytes:0};
(()=>{const P=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype;if(!P)return;
  const bpp=f=>({0x881A:8,0x881B:6,0x822F:4,0x8814:16,0x8815:12,0x8230:8,0x822D:2,0x822E:4,0x8229:1,0x822B:2,0x1909:1,0x1906:1,0x190A:2,0x1907:3,0x8051:3}[f]||4);
  const bind=(g,t)=>t===g.TEXTURE_2D_ARRAY?g.TEXTURE_BINDING_2D_ARRAY:t===g.TEXTURE_3D?g.TEXTURE_BINDING_3D:t===g.TEXTURE_2D?g.TEXTURE_BINDING_2D:0;
  const put=(g,target,n)=>{try{const b=bind(g,target);if(!b)return;const t=g.getParameter(b);if(!t)return;const old=VRAM.tex.get(t)||0;if(old===n)return;VRAM.tex.set(t,n);VRAM.bytes+=n-old;}catch(e){}};
  const wh=s=>s?[s.videoWidth||s.naturalWidth||s.displayWidth||s.width||0,s.videoHeight||s.naturalHeight||s.displayHeight||s.height||0]:[0,0];
  const wrap=(name,fn)=>{const o=P[name];if(typeof o!=='function')return;P[name]=function(...a){const r=o.apply(this,a);try{fn(this,a);}catch(e){}return r;};};
  wrap('texImage2D',(g,a)=>{if(a[1]!==0)return;let w,h;if(a.length>=8&&typeof a[3]==='number'){w=a[3];h=a[4];}else[w,h]=wh(a[5]);put(g,a[0],w*h*bpp(a[2]));});
  wrap('texImage3D',(g,a)=>{if(a[1]!==0)return;put(g,a[0],a[3]*a[4]*a[5]*bpp(a[2]));});
  wrap('texStorage2D',(g,a)=>put(g,a[0],a[3]*a[4]*bpp(a[2])*(a[1]>1?1.33:1)));
  wrap('texStorage3D',(g,a)=>put(g,a[0],a[3]*a[4]*a[5]*bpp(a[2])*(a[1]>1?1.33:1)));
  const del=P.deleteTexture;P.deleteTexture=function(t){try{const n=t&&VRAM.tex.get(t);if(n){VRAM.bytes-=n;VRAM.tex.delete(t);}}catch(e){}return del.call(this,t);};})();

/* ================= utilities ================= */
const $=s=>document.querySelector(s);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const TAU=Math.PI*2,FPS=30,HL=12;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,step)=>{const d=step>=1?0:step>=.1?1:step>=.01?2:3;return (+v).toFixed(d).replace('.',',');};
function bezier(x1,y1,x2,y2){const A=(a,b)=>1-3*b+3*a,B=(a,b)=>3*b-6*a,C=a=>3*a;const cx=t=>((A(x1,x2)*t+B(x1,x2))*t+C(x1))*t,cy=t=>((A(y1,y2)*t+B(y1,y2))*t+C(y1))*t,dx=t=>3*A(x1,x2)*t*t+2*B(x1,x2)*t+C(x1);
  return x=>{if(x<=0)return 0;if(x>=1)return 1;let t=x;for(let i=0;i<8;i++){const d=dx(t);if(Math.abs(d)<1e-6)break;t-=(cx(t)-x)/d;}return cy(clamp(t));};}
const EASE={'Salida suave':bezier(0.23,1,0.32,1),'Entrada y salida':bezier(0.77,0,0.175,1),'Lineal':u=>u,'Arranque lento':u=>u*u*u};
const easeOut=EASE['Salida suave'],easeIO=EASE['Entrada y salida'];
const hex3=h=>{const n=parseInt(String(h).slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];};
const hash=(a,b=0)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x);};
let toastT;
function toast(m,action){const t=$('#toast');t.textContent=m;if(action){const b=document.createElement('button');b.textContent=action.label;b.onclick=()=>{action.fn();t.classList.remove('show');};t.append(b);}
  t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),action?5000:2800);}

/* ================= icons ================= */
const P=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={
 fondo:P('<path d="M3 17c3-5 6-5 9-2s6 3 9-2"/><circle cx="8" cy="8" r="3" fill="currentColor" stroke="none"/>'),
 media:P('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>'),
 trama:P('<circle cx="6" cy="6" r="1.6" fill="currentColor"/><circle cx="12" cy="6" r="1.6" fill="currentColor"/><circle cx="18" cy="6" r="1.6" fill="currentColor"/><circle cx="6" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="18" cy="12" r="1.6" fill="currentColor"/><circle cx="6" cy="18" r="1.6" fill="currentColor"/><circle cx="12" cy="18" r="1.6" fill="currentColor"/><circle cx="18" cy="18" r="1.6" fill="currentColor"/>'),
 letra:P('<path d="M5 19 11 5h2l6 14M8 14h8"/>'),
 fluido:P('<path d="M4 15c2-3 4-3 6 0s4 3 6 0 3-2 4-1"/><path d="M5 9c1.6-2 3.4-2 5 0s3.4 2 5 0"/><circle cx="17" cy="19" r="1.4" fill="currentColor" stroke="none"/>'),
 orbe:P('<circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
 geo:P('<path d="M12 3l7 4v8l-7 4-7-4V7z"/><path d="M5 7l7 4 7-4M12 11v8"/>'),
 esquinas:P('<path d="M5 6l14-2 1 15-15 1z"/><circle cx="5" cy="6" r="1.7" fill="currentColor"/><circle cx="19" cy="4" r="1.7" fill="currentColor"/><circle cx="20" cy="19" r="1.7" fill="currentColor"/><circle cx="5" cy="20" r="1.7" fill="currentColor"/>'),
 audio:P('<path d="M4 15v-4M8 18V7M12 20V4M16 17V8M20 14v-3"/>'),
 dibujo:P('<path d="M4 20c2-1 3-3 5-3s2 2 4 2 3-2 3-2"/><path d="m14 4 5 5-7 7-3 1 1-3z"/>'),
 nodos:P('<path d="M6 7l6 10 6-8M6 7l12 2"/><circle cx="6" cy="7" r="2.2" fill="currentColor"/><circle cx="12" cy="17" r="2.2" fill="currentColor"/><circle cx="18" cy="9" r="2.2" fill="currentColor"/>'),
 modelo:P('<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>'),
 master:P('<rect x="3" y="4" width="18" height="12" rx="2.5"/><path d="M8 20h8M12 16v4"/>'),
 tiempo:P('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'),
 eco:P('<rect x="8" y="8" width="8" height="8" rx="1.5"/><rect x="5" y="5" width="14" height="14" rx="3" opacity=".6"/><rect x="2" y="2" width="20" height="20" rx="4.5" opacity=".3"/>'),
 desfase:P('<path d="M4 5h16M4 10h12M4 15h8M4 20h4"/>'),
 camara:P('<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="3"/>'),
 desenfoque:P('<path d="M3 8h9M3 12h13M3 16h7"/><circle cx="18" cy="12" r="3" fill="currentColor" stroke="none"/>'),
 onda:P('<path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-4 5-3"/>'),
 turbulencia:P('<path d="M4 8c3-3 6 2 9-1s5-3 7 0M4 13c3-3 6 2 9-1s5-3 7 0M4 18c3-3 6 2 9-1s5-3 7 0"/>'),
 ojo:P('<circle cx="12" cy="12" r="9"/><path d="M3.5 9c5 2 12 2 17 0M3.5 15c5-2 12-2 17 0M12 3c-2 5-2 13 0 18"/>'),
 datamosh:P('<rect x="3" y="3" width="7" height="7" fill="currentColor" stroke="none"/><rect x="13" y="6" width="8" height="5"/><rect x="5" y="13" width="9" height="8"/><rect x="16" y="15" width="5" height="5" fill="currentColor" stroke="none"/>'),
 sort:P('<path d="M5 20V9M9.5 20V4M14 20V12M18.5 20V7"/>'),
 rgb:P('<circle cx="9" cy="10" r="5"/><circle cx="15" cy="10" r="5"/><circle cx="12" cy="15" r="5"/>'),
 mapa:P('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M3 14h18" opacity=".6"/>'),
 croma:P('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="10" r="2.6"/><path d="M7.5 20c0-3 2-4.8 4.5-4.8s4.5 1.8 4.5 4.8"/>'),
 umbral:P('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>'),
 glow:P('<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'),
 grano:P('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r=".9" fill="currentColor"/><circle cx="14" cy="7" r=".9" fill="currentColor"/><circle cx="11" cy="12" r=".9" fill="currentColor"/><circle cx="16" cy="14" r=".9" fill="currentColor"/><circle cx="7" cy="16" r=".9" fill="currentColor"/><circle cx="13" cy="17" r=".9" fill="currentColor"/>'),
 semitono:P('<circle cx="6" cy="6" r="2.6" fill="currentColor" stroke="none"/><circle cx="13" cy="6" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="6" cy="13" r="1.8" fill="currentColor" stroke="none"/><circle cx="13" cy="13" r="1" fill="currentColor" stroke="none"/><circle cx="6" cy="19" r="1" fill="currentColor" stroke="none"/>'),
 dither:P('<path d="M4 4h4v4H4zM12 4h4v4h-4zM8 8h4v4H8zM16 8h4v4h-4zM4 12h4v4H4zM12 12h4v4h-4zM8 16h4v4H8zM16 16h4v4h-4z" fill="currentColor" stroke="none" opacity=".9"/>'),
 pixel:P('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" fill="currentColor" stroke="none"/><path d="M14 14h6v6h-6z"/>'),
 analogico:P('<rect x="2.5" y="5" width="19" height="13" rx="3"/><path d="M8 21h8M5.5 9.5h13M5.5 13.5h13" opacity=".6"/>'),
 feed:P('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6.5 7.5h11v9h-11z" opacity=".7"/><path d="M10 10.5h4v3h-4z" fill="currentColor" stroke="none"/><path d="m3 4 7 6.5M21 4l-7 6.5M3 20l7-6.5M21 20l-7-6.5" opacity=".45"/>'),
 tunel:P('<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.6"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2.5v4M12 17.4v4M2.5 12h4M17.4 12h4" opacity=".6"/>'),
 escaner:P('<path d="M11 3v18"/><path d="M3 6h5M3 12h5M3 18h5"/><path d="M14 7h7M14 10.3h7M14 13.6h7M14 17h7" opacity=".55"/>'),
 planeta:P('<circle cx="12" cy="12" r="5.5"/><path d="M12 6.5V3M17.5 12H21M12 17.5V21M6.5 12H3M15.900 8.100l2.400-2.400M8.100 15.900l-2.400 2.400"/><path d="M9.500 3h5M9.500 21h5" opacity=".55"/>'),
 derretir:P('<path d="M4 4h16v7c0 1.700-2.600 1.700-2.600 0v-1c0-1.500-2.500-1.500-2.500 0v8c0 2-2.900 2-2.900 0v-6c0-1.500-2.500-1.500-2.500 0v2c0 1.800-2.700 1.800-2.700 0v-3C6.800 9.500 4 9.500 4 8z"/>'),
 rayos:P('<circle cx="12" cy="5" r="2.500" fill="currentColor" stroke="none"/><path d="M12 10v11M8.500 9.200 4.500 20M15.500 9.200l4 10.800M6 6.800 2.500 11M18 6.800l3.500 4.200" opacity=".8"/>'),
 caleido:P('<path d="M12 2.5 20.2 7.2v9.6L12 21.5l-8.2-4.7V7.2z"/><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8"/>'),
 deforma:P('<path d="M4 4c3 2 5-1 8 0s5 1 8 0c-1 3 1 5 0 8s1 5 0 8c-3 1-5-1-8 0s-5 1-8 0c1-3-1-5 0-8s-1-5 0-8z"/><path d="M12 4c-1.500 3 1.500 5 0 8s1.500 5 0 8M4 12c3-1.500 5 1.500 8 0s5-1.500 8 0" opacity=".6"/>'),
 glitch:P('<path d="M3 5h12M8 9h13M3 13h9M10 17h11"/><path d="M18 5h3M3 9h2M15 13h4M4 17h3" opacity=".55"/>'),
 letras:P('<path d="M3 10 6 3h.6L9.500 10M4 7.600h4.600"/><path d="M14 3h3.500a1.700 1.700 0 0 1 0 3.500H14zM14 6.500h4a1.750 1.750 0 0 1 0 3.500h-4z"/><path d="M9 15.500a3.200 3.200 0 1 0 0 4M14 14v7h2a3.500 3.500 0 0 0 0-7z"/>'),
 acido:P('<circle cx="12" cy="12" r="9"/><path d="M8.500 9.500v1.200M15.500 9.500v1.200M7.500 14.200c2 3.200 7 3.200 9 0"/>'),
 golpe:P('<path d="M13.500 2.500 5 13.500h6l-1.500 8L18.500 10h-6.300z" fill="currentColor"/>'),
 luz:P('<path d="M3 21C9 15 15 9 21 3"/><circle cx="16" cy="8" r="4" fill="currentColor" opacity=".5" stroke="none"/><circle cx="7" cy="17" r="2.5" fill="currentColor" opacity=".35" stroke="none"/>'),
 dup:'<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 3.5V3a1.5 1.5 0 0 0-1.5-1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
 x:'<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
 eye:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.8 10S4.8 4.5 10 4.5 18.2 10 18.2 10 15.2 15.5 10 15.5 1.8 10 1.8 10Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="10" r="2.6" fill="currentColor"/></svg>',
 eyeoff:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M5.3 5.8C3 7.4 1.8 10 1.8 10s3 5.5 8.2 5.5c1.6 0 3-.5 4.1-1.2M8.6 4.6c.5-.1.9-.1 1.4-.1 5.2 0 8.2 5.5 8.2 5.5s-.7 1.3-2 2.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
 grip:'<svg viewBox="0 0 10 16" aria-hidden="true"><g fill="currentColor"><circle cx="3" cy="3" r="1.4"/><circle cx="7" cy="3" r="1.4"/><circle cx="3" cy="8" r="1.4"/><circle cx="7" cy="8" r="1.4"/><circle cx="3" cy="13" r="1.4"/><circle cx="7" cy="13" r="1.4"/></g></svg>',
 play:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.6v10.8c0 .5.5.8.9.5l8.3-5.4c.4-.2.4-.8 0-1L5.4 2.1c-.4-.3-.9 0-.9.5Z" fill="currentColor"/></svg>',
 pause:'<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.5" width="3.2" height="11" rx="1" fill="currentColor"/><rect x="9.3" y="2.5" width="3.2" height="11" rx="1" fill="currentColor"/></svg>',
 reset:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 6.2A5.2 5.2 0 1 1 3 9.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M2.6 2.8v3.6h3.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 v:'<svg viewBox="0 0 14 14"><rect x="4" y="1.5" width="6" height="11" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
 h:'<svg viewBox="0 0 14 14"><rect x="1.5" y="4" width="11" height="6" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
 s:'<svg viewBox="0 0 14 14"><rect x="2.5" y="2.5" width="9" height="9" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
};

/* ================= schema ================= */
const FONTS={'Anton':'400','Archivo':'900','Bowlby One':'400','DM Serif Display':'400','Hanken Grotesk':'800','Caveat Brush':'400','Rubik Mono One':'400'};
const FONT_LIST=Object.keys(FONTS);const BUILTIN_FONTS=FONT_LIST.slice();
const FORMATS={'9:16':[1080,1920],'16:9':[1920,1080],'1:1':[1080,1080]};
const CATS=[['tiempo','Tiempo','#00A3FF'],['movimiento','Movimiento','#00E0B0'],['distorsion','Distorsión','#8A2BFF'],['color','Color','#FF3DA8'],['textura','Textura','#FF6A1F']];
const HUE={fuentes:'#FFD23F',...Object.fromEntries(CATS.map(c=>[c[0],c[2]]))};
const GMAPS={Brasa:['#120404','#ff3b30','#ffd6b0'],Cromo:['#07080c','#7d8698','#f5f7ff'],Lago:['#0d2633','#2f8f8a','#d9fff4'],Ocre:['#2b1a0a','#c8762a','#ffe2a8'],Rosa:['#2a1033','#e0559a','#ffe0ec'],Noche:['#06070d','#3a4bb8','#a9c4ff'],Gouache:['#1f4e5a','#c8643b','#F4F1EC']};
const BLENDS=['Normal','Pantalla','Multiplicar','Superponer','Sumar','Diferencia'];
const MATTES=['Ninguna','Alfa de la capa de abajo','Luma de la capa de abajo'];
/* Trama: shapes drawn per cell, and procedural textures (after Blender's texture nodes) drawn by a shader */
const TR_FORMAS=['Círculos','Anillos','Cuadrados','Rombos','Triángulos','Hexágonos','Estrellas','Cruces','Líneas','Zigzag','Arcos','Diagonales','Imagen'];
const TR_TEX=['Voronoi','Mosaico','Grietas','Burbujas','Ruido','Crestas','Mármol','Madera','Bandas','Magia','Ladrillos','Damero','Gabor','Estática'];
const GEO_BASES=['Círculo','Polígono','Cubo','Esfera','Toro','Modelo'],GEO_OPS=['Ninguno','Subdividir','Extruir','Copiar en puntos','Espiral','Grilla','Torcer','Ruido','Desarmar'],GEO_PIEZAS=['Cubo','Esfera','Pirámide'],GEO_MAT=['Degradé','Color','Cromo','Alambre','Puntos'];
const ORBE_FORMAS=['Bola','Círculo','Toro','Infinito','Triángulo','Prisma','Cristal','Estrella'];
const LET_JUEGOS={'Letras xekuoia':'xekuoia','Signos':' .:-=+*#%@','Ceros y unos':'01','Texto propio':''};
const ACID={'Arcoíris':['#ff2d2d','#ffe600','#00d97a','#3b3bff'],Spectral:['#2B3BFF','#FF3DA8','#FF6A1F','#FFD23F'],Aurora:['#00E0B0','#00A3FF','#6B4BFF','#E040FB'],Fuego:['#0a0000','#c4160a','#ff8a00','#fff3b0'],'Tóxico':['#0a0f00','#C8FF2E','#0b7a4b','#d400ff']};
const GOLPES=['Negativo','Blanco y negro','Un color','Destello','Apagón','Congelar','Variado'];
const LAYERCTL=[['blend','sel','Fusión',BLENDS],['mascara','sel','Máscara',MATTES],['opac','knob','Opacidad',0,1,.01]];
const MATERIALS=['Original','Color','Cromo','Alambre','Puntos','Realista'];
/* models with moving parts (see src/DESARROLLO.md): up to 8 controls, named by the file. They come first so they land on the 8 knobs of the controller */
const RIGK=['p1','p2','p3','p4','p5','p6','p7','p8'];
const UNITS=[
 {id:'fondo',cat:'fuentes',name:'Fondo',desc:'Color de base, con o sin patrón',c:[['estilo','sel','Estilo',['Patrón','Sólido','Degradé','Manchas','Recortes']],['marca','sel','Patrón de',['Logo xekuoia','Texto','Imagen']],['txt','txt','Texto del patrón'],['img','imgsel','Imagen del patrón'],['c1','col','Base'],['pcol','col','Color del patrón'],['c2','col','Color 2'],['c3','col','Color 3'],['c4','col','Color 4'],
   ['popac','knob','Opacidad del patrón',0,1,.01],['tam','knob','Tamaño',.2,1.6,.01],['pesp','knob','Separación',.3,3,.01],['pgiro','knob','Giro',-90,90,1],['mov','knob','Movimiento',0,1,.01],['lob','knob','Borde',0,1,.01],['ang','knob','Ángulo',0,360,1],...LAYERCTL]},
 {id:'media',cat:'fuentes',name:'Media',desc:'Imagen o video del banco',c:[['clip','clip','Clip'],['ajuste','sel','Ajuste',['Cubrir','Contener']],
   ['esc','knob','Escala',.2,3,.01],['rot','knob','Giro',-180,180,1],['x','knob','Pos X',-1,1,.01],['y','knob','Pos Y',-1,1,.01],['vel','knob','Velocidad',.25,2,.05],...LAYERCTL]},
 {id:'modelo',cat:'fuentes',name:'Objeto 3D',desc:'Modelo 3D o logo SVG extruido',c:[['clip','model','Modelo'],['material','sel','Material',MATERIALS],['auto','sel','Rotación automática',['Gira','Quieto']],['color','col','Color'],['color2','col','Color 2'],
   ...RIGK.map((k,i)=>[k,'knob','Parte '+(i+1),0,1,.005]),['reacc','knob','Reacción al sonido',0,1,.01],
   ['esc','knob','Escala',.1,3,.01],['prof','knob','Profundidad',.05,4,.01],['rx','knob','Giro X',0,360,1],['ry','knob','Giro Y',0,360,1],['rz','knob','Giro Z',0,360,1],['giro','knob','Vueltas por loop',-4,4,1],
   ['x','knob','Pos X',-2,2,.01],['y','knob','Pos Y',-2,2,.01],['z','knob','Pos Z',-4,1,.01],['persp','knob','Perspectiva',0,1,.01],['luz','knob','Luz',0,360,1],['luzint','knob','Intensidad de luz',0,2,.01],['grosor','knob','Grosor',.5,8,.1],...LAYERCTL]},
 {id:'dibujo',cat:'fuentes',name:'Dibujo',desc:'Trazos a mano alzada',c:[['trazos','draw','Dibujo'],['aparicion','sel','Aparición',['Fija','Se dibuja en el loop','Se dibuja y se borra']],
   ['temblor','knob','Temblor',0,1,.01],['esc','knob','Escala',.2,3,.01],['rot','knob','Giro',-180,180,1],['x','knob','Pos X',-1,1,.01],['y','knob','Pos Y',-1,1,.01],...LAYERCTL]},
 {id:'nodos',cat:'fuentes',name:'Nodos',desc:'Redes de líneas y puntos dibujadas con el lápiz',c:[['red','nodes','Red'],['trazo','sel','Trazo',['Línea','Curva','Circuito','Rayo','Punteada','Guiones','Doble']],['forma','sel','Nodo',['Círculo','Anillo','Cuadrado','Diamante','Cruz','Ninguno']],
   ['paleta','sel','Paleta',['Un color','Dos colores','Spectral','Aurora']],['color','col','Color'],['color2','col','Color 2'],['simetria','sel','Simetría',['No','Espejo','×3','×4','×6','×8']],['aparicion','sel','Aparición',['Fija','Se arma en el loop','Se arma y se desarma','Destellos']],
   ['grosor','knob','Grosor',.5,24,.1],['tam','knob','Tamaño de nodo',0,60,.5],['neon','knob','Neón',0,1,.01],['plexo','knob','Plexo',0,1,.01],['viajeros','knob','Chispas',0,1,.01],['vibra','knob','Vibración',0,1,.01],['explota','knob','Explosión',0,1,.01],['copias','knob','Copias',0,8,1],['reacc','knob','Reacción al sonido',0,1,.01],
   ['esc','knob','Escala',.2,3,.01],['rot','knob','Giro',-180,180,1],['x','knob','Pos X',-1,1,.01],['y','knob','Pos Y',-1,1,.01],...LAYERCTL]},
 {id:'fluido',cat:'fuentes',name:'Tinta',desc:'Tinta y fluido que se empujan con el mouse, el lápiz o el ritmo',c:[['empuje','sel','La empujan',['Mouse y lápiz','El ritmo']],['paleta','sel','Paleta',['Arcoíris','Un color','Dos colores']],['c1','col','Color 1'],['c2','col','Color 2'],
   ['tam','knob','Tamaño de la gota',.2,3,.01],['fuerza','knob','Fuerza',0,2,.01],['disipa','knob','Se apaga',0,1,.01],['remolino','knob','Remolinos',0,1,.01],['visc','knob','Espesor',0,1,.01],['brillo','knob','Brillo',.2,2,.01],['reacc','knob','Reacción al sonido',0,1,.01],...LAYERCTL]},
 {id:'geo',cat:'fuentes',name:'Forma 3D',desc:'Una forma 3D que se arma con pasos, como los nodos de Blender',c:[['base','sel','Base',GEO_BASES],['clip','model','Modelo'],['paso1','sel','Paso 1',GEO_OPS],['paso2','sel','Paso 2',GEO_OPS],['paso3','sel','Paso 3',GEO_OPS],['pieza','sel','Pieza para copiar',GEO_PIEZAS],['material','sel','Material',GEO_MAT],['color','col','Color'],['color2','col','Color 2'],
   ['cant1','knob','Paso 1',0,1,.01],['cant2','knob','Paso 2',0,1,.01],['cant3','knob','Paso 3',0,1,.01],['lados','knob','Lados',3,12,1],['mov','knob','Movimiento',0,1,.01],['reacc','knob','Reacción al sonido',0,1,.01],
   ['esc','knob','Escala',.1,3,.01],['rx','knob','Giro X',0,360,1],['ry','knob','Giro Y',0,360,1],['giro','knob','Vueltas por loop',-4,4,1],['x','knob','Pos X',-2,2,.01],['y','knob','Pos Y',-2,2,.01],['persp','knob','Perspectiva',0,1,.01],['luz','knob','Luz',0,360,1],['grosor','knob','Grosor',.5,8,.1],...LAYERCTL]},
 /* the first 8 knobs are the ones a MIDI controller moves */
 {id:'orbe',cat:'fuentes',name:'Forma de luz',desc:'Una forma 3D incandescente que alumbra y late con la música',c:[['forma','sel','Forma',ORBE_FORMAS],['base','col','Color de base'],
   ['int','knob','Intensidad',0,2,.01],['tono','knob','Color',0,1,.005],['reacc','knob','Reacción al sonido',0,1,.01],['esc','knob','Tamaño',.1,3,.01],['halo','knob','Halo',0,1,.01],['rayos','knob','Rayos',0,1,.01],['mov','knob','Movimiento',0,1,.01],['latido','knob','Latido al tempo',0,1,.01],
   ['x','knob','Pos X',-1,1,.01],['y','knob','Pos Y',-1,1,.01],['rx','knob','Giro X',-180,180,1],['ry','knob','Giro Y',-180,180,1],['giro','knob','Vueltas por loop',-4,4,1],...LAYERCTL]},
 {id:'trama',cat:'fuentes',name:'Trama',desc:'Patrón repetido',c:[['forma','sel','Forma',[...TR_FORMAS,...TR_TEX]],['mapa','sel','Dibujar con imagen',['No','Forma de la imagen','Forma invertida']],['img','imgsel','Imagen'],['tenir','sel','Teñir la imagen',['Sí','No']],['color','col','Color'],
   ['n','knob','Columnas',2,24,1],['tam','knob','Tamaño',2,200,1],['rot','knob','Giro',-180,180,1],['ola','knob','Ola',0,1,.01],['desf','knob','Desfase',0,1,.01],...LAYERCTL]},
 {id:'letra',cat:'fuentes',name:'Texto',desc:'Tipografía cinética al ritmo',c:[['txt','txt','Texto'],['fuente','sel','Fuente',FONT_LIST],['modo','sel','Aparición',['Palabra por palabra','Acumular palabras','Todo junto']],
   ['color','col','Color'],['cs','col','Sombra'],['tam','knob','Tamaño',40,420,1],['ppb','knob','Beats',.25,4,.25],['sombra','knob','Sombra',0,40,1],['track','knob','Interletra',-.1,.5,.01],
   ['x','knob','Pos X',-1,1,.01],['y','knob','Pos Y',-1,1,.01],['esc','knob','Escala',.5,2,.01],['rot','knob','Giro',-45,45,.5],...LAYERCTL]},
 {id:'audio',cat:'fuentes',name:'Visualizador',desc:'Barras, círculo u onda que siguen el sonido',c:[['estilo','sel','Estilo',['Barras','Círculo','Onda']],['espejo','sel','Espejo',['Sí','No']],['color','col','Color'],['color2','col','Color 2'],
   ['n','knob','Barras',8,96,1],['alto','knob','Altura',.05,1,.01],['grosor','knob','Grosor',1,40,1],['sens','knob','Sensibilidad',.5,4,.05],['x','knob','Pos X',-1,1,.01],['y','knob','Pos Y',-1,1,.01],['esc','knob','Escala',.3,2,.01],['rot','knob','Giro',-180,180,1],...LAYERCTL]},
 {id:'tiempo',cat:'tiempo',name:'Rampa de tiempo',desc:'Acelera y frena; cuadros a mano',c:[['cuadros','sel','Cuadros',['Fluido','12 fps','8 fps','6 fps']],['rampa','knob','Rampa',0,1,.01],['ciclos','knob','Ciclos',1,6,1]]},
 {id:'eco',cat:'tiempo',name:'Eco',desc:'Realimentación: estelas y túneles',c:[['pers','knob','Persistencia',0,.98,.01],['zoom','knob','Zoom',.9,1.1,.001],['giro','knob','Giro',-6,6,.05]]},
 {id:'desfase',cat:'tiempo',name:'Desfase temporal',desc:'Cada zona muestra otro instante',c:[['modo','sel','Dirección',['Vertical','Horizontal','Radial']],['cant','knob','Cantidad',0,1,.01]]},
 {id:'feed',cat:'tiempo',name:'Realimentación',desc:'Estelas que se alejan y cambian de color en cada vuelta',c:[['entra','sel','Qué deja estela',['Luces','Sombras','Colores','Bordes']],['pers','knob','Persistencia',0,1,.01],['umbral','knob','Umbral',0,1,.01],['zoom','knob','Zoom',.9,1.1,.001],['giro','knob','Giro',-6,6,.05],['color','knob','Cambio de color',0,1,.01],['tinte','knob','Tinte',0,1,.01],['onda','knob','Ondulación',0,1,.01]]},
 {id:'camara',cat:'movimiento',name:'Cámara',desc:'Zoom al beat, barridos y sacudida',c:[['dir','sel','Barrido',['Horizontal','Vertical']],['punch','knob','Golpe',0,1,.01],['barrido','knob','Barrido cada',0,16,4],['estela','knob','Estela',0,1,.01],['sac','knob','Sacudida',0,1,.01],['giro','knob','Inclinación',-15,15,.5]]},
 {id:'desenfoque',cat:'movimiento',name:'Desenfoque',desc:'Motion blur direccional o radial',c:[['modo','sel','Tipo',['Direccional','Radial']],['cant','knob','Cantidad',0,1,.01],['ang','knob','Ángulo',0,360,1]]},
 {id:'tunel',cat:'movimiento',name:'Túnel infinito',desc:'Enrolla la imagen en un túnel que avanza',c:[['vueltas','knob','Avance',-8,8,1],['tors','knob','Torsión',-1,1,.01],['copias','knob','Copias',1,8,1],['prof','knob','Profundidad',.1,1,.01],['centro','knob','Centro oscuro',0,1,.01],['x','knob','Pos X',-.5,.5,.01],['y','knob','Pos Y',-.5,.5,.01]]},
 {id:'escaner',cat:'movimiento',name:'Escáner',desc:'Una línea recorre la imagen y la estira hasta el borde',c:[['dir','sel','Dirección',['Horizontal','Vertical']],['modo','sel','Recorrido',['Ida','Ida y vuelta','Quieto']],['pos','knob','Posición',0,1,.01],['vueltas','knob','Vueltas',1,8,1],['onda','knob','Ondulación',0,1,.01],['linea','knob','Línea de luz',0,1,.01]]},
 {id:'planeta',cat:'movimiento',name:'Planeta',desc:'Curva la imagen hasta volverla un planeta',c:[['modo','sel','Tipo',['Planeta','Agujero']],['tam','knob','Tamaño',.3,3,.01],['curva','knob','Curvatura',.2,1.5,.01],['vueltas','knob','Vueltas',-4,4,1],['giro','knob','Giro',-180,180,1],['x','knob','Pos X',-.5,.5,.01],['y','knob','Pos Y',-.5,.5,.01]]},
 {id:'derretir',cat:'movimiento',name:'Derretir',desc:'La imagen se cae en hilos',c:[['modo','sel','Movimiento',['Cae y vuelve','Quieto']],['dir','sel','Dirección',['Abajo','Arriba']],['cant','knob','Cantidad',0,1,.01],['hilos','knob','Hilos',10,300,1],['azar','knob','Desparejo',0,1,.01],['ciclos','knob','Ciclos',1,8,1]]},
 {id:'onda',cat:'distorsion',name:'Onda',desc:'Ondula la imagen',c:[['onda','knob','Intensidad',0,1,.01],['frec','knob','Frecuencia',0,12,.1],['vel','knob','Vueltas',0,6,1]]},
 {id:'turbulencia',cat:'distorsion',name:'Turbulencia',desc:'Desplazamiento líquido',c:[['cant','knob','Cantidad',0,1,.01],['escala','knob','Escala',.5,12,.1],['vueltas','knob','Vueltas',0,4,1]]},
 {id:'esquinas',cat:'distorsion',name:'Mapping de esquinas',desc:'Mové las cuatro esquinas para calzar la imagen en el escenario',c:[['pin','pin','Esquinas'],['donde','sel','Dónde',['Monitor y salida','Solo en la salida en vivo']]]},
 {id:'ojo',cat:'distorsion',name:'Ojo de pez',desc:'Compensación óptica',c:[['cant','knob','Curvatura',-1,1,.01]]},
 {id:'datamosh',cat:'distorsion',name:'Datamosh',desc:'Bloques arrastrados del cuadro anterior',c:[['cant','knob','Cantidad',0,1,.01],['bloque','knob','Bloque',4,64,1]]},
 {id:'sort',cat:'distorsion',name:'Pixel sort',desc:'Estira los píxeles claros',c:[['cant','knob','Cantidad',0,1,.01],['umbral','knob','Umbral',0,1,.01],['largo','knob','Largo',10,400,1],['ang','knob','Ángulo',0,360,1]]},
 {id:'caleido',cat:'distorsion',name:'Caleidoscopio',desc:'Espejos: mandala, mitades o mosaico',c:[['modo','sel','Tipo',['Caleidoscopio','Espejo','Espejo doble','Mosaico']],['lados','knob','Lados',2,24,1],['vueltas','knob','Vueltas',-4,4,1],['zoom','knob','Zoom',.3,3,.01],['giro','knob','Giro',-180,180,1],['x','knob','Centro X',-.5,.5,.01],['y','knob','Centro Y',-.5,.5,.01]]},
 {id:'deforma',cat:'distorsion',name:'Deformar con capa',desc:'Otra capa empuja y derrite esta imagen',c:[['con','lsel','Deformar con'],['modo','sel','Tipo',['Vidrio','Empuje']],['cant','knob','Cantidad',0,1,.01],['ang','knob','Ángulo',0,360,1],['escala','knob','Escala',.5,12,.1],['vueltas','knob','Vueltas',0,4,1]]},
 {id:'rgb',cat:'color',name:'RGB split',desc:'Separa los canales de color',c:[['ab','knob','Cantidad',0,1,.01],['ang','knob','Ángulo',0,360,1],['radial','knob','Radial',0,1,.01]]},
 {id:'mapa',cat:'color',name:'Mapa de degradé',desc:'Duotono o tritono por luz',presets:true,c:[['g0','col','Sombras'],['g1','col','Medios'],['g2','col','Luces'],['mix','knob','Mezcla',0,1,.01],['bal','knob','Balance',0,1,.01]]},
 {id:'umbral',cat:'color',name:'Umbral',desc:'Alto contraste',c:[['nivel','knob','Nivel',0,1,.01],['suave','knob','Suavidad',0,.3,.01],['mix','knob','Mezcla',0,1,.01]]},
 {id:'glow',cat:'color',name:'Glow y halation',desc:'Brillo y halo rojo de película',c:[['cant','knob','Glow',0,1,.01],['umbral','knob','Umbral',0,1,.01],['radio','knob','Radio',0,1,.01],['halo','knob','Halation',0,1,.01]]},
 {id:'croma',cat:'color',name:'Croma',desc:'Quita el fondo verde o de un color parejo',c:[['color','col','Color del fondo'],['ver','sel','Ver',['Resultado','Máscara']],['tol','knob','Tolerancia',0,1,.01],['suave','knob','Suavidad',0,1,.01],['reflejo','knob','Quitar reflejo',0,1,.01],['borde','knob','Achicar borde',0,4,.1]]},
 {id:'acido',cat:'color',name:'Color ácido',desc:'Bandas de color que circulan según la luz',c:[['paleta','sel','Paleta',Object.keys(ACID)],['bandas','knob','Bandas',.2,6,.1],['vueltas','knob','Vueltas',-8,8,1],['niveles','knob','Escalones',2,24,1],['borde','knob','Contorno',0,1,.01],['mix','knob','Mezcla',0,1,.01]]},
 {id:'golpe',cat:'color',name:'Golpe al beat',desc:'Cambia toda la imagen en cada golpe del tempo',c:[['modo','sel','Golpe',GOLPES],['cada','sel','Cada',['1 beat','2 beats','4 beats','8 beats']],['color','col','Color'],['cant','knob','Fuerza',0,1,.01],['dur','knob','Duración',.05,1,.01],['nivel','knob','Nivel',0,1,.01]]},
 {id:'rayos',cat:'color',name:'Rayos de luz',desc:'La luz de la imagen se dispara en rayos',c:[['color','col','Color'],['cant','knob','Cantidad',0,1,.01],['umbral','knob','Umbral',0,1,.01],['largo','knob','Largo',.05,1,.01],['oscuro','knob','Oscurecer',0,1,.01],['mov','knob','Movimiento',0,1,.01],['x','knob','Pos X',-.7,.7,.01],['y','knob','Pos Y',-.7,.7,.01]]},
 {id:'grano',cat:'textura',name:'Grano fílmico',desc:'Grano, temblor y viñeta',c:[['formato','sel','Formato',['35 mm','16 mm','Super 8']],['cant','knob','Grano',0,1,.01],['boil','knob','Temblor',0,1,.01],['vin','knob','Viñeta',0,1,.01]]},
 {id:'semitono',cat:'textura',name:'Semitono',desc:'Trama de puntos de imprenta',c:[['tam','knob','Tamaño',3,40,1],['ang','knob','Ángulo',0,90,1],['mix','knob','Mezcla',0,1,.01]]},
 {id:'dither',cat:'textura',name:'Dither',desc:'Ordenado tipo Bayer',c:[['niveles','knob','Niveles',2,8,1],['escala','knob','Escala',1,8,1],['mix','knob','Mezcla',0,1,.01]]},
 {id:'pixel',cat:'textura',name:'Píxel',desc:'Pixelado y posterizado',c:[['tam','knob','Píxel',1,40,1],['niveles','knob','Niveles',2,16,1]]},
 {id:'analogico',cat:'textura',name:'Analógico',desc:'VHS o tubo CRT',c:[['tipo','sel','Tipo',['VHS','CRT']],['cant','knob','Cantidad',0,1,.01],['lineas','knob','Líneas',0,1,.01],['curva','knob','Curvatura',0,1,.01]]},
 {id:'luz',cat:'textura',name:'Fugas de luz',desc:'Light leaks y quemado de película',c:[['cant','knob','Cantidad',0,1,.01],['calidez','knob','Tono',0,1,.01],['vueltas','knob','Vueltas',0,4,1],['quemado','knob','Quemado',0,1,.01]]},
 {id:'glitch',cat:'textura',name:'Glitch de bloques',desc:'Corta la imagen en franjas y bloques corridos al ritmo',c:[['ritmo','sel','Cambia cada',['1 beat','1/2 beat','1/4 beat','1/8 beat']],['cant','knob','Cantidad',0,1,.01],['corri','knob','Corrimiento',0,1,.01],['franjas','knob','Franjas',4,80,1],['bloques','knob','Bloques',0,1,.01],['rgb','knob','RGB',0,1,.01],['colores','knob','Color',0,1,.01]]},
 {id:'letras',cat:'textura',name:'Imagen en letras',desc:'Escribe la imagen con letras',c:[['juego','sel','Con',Object.keys(LET_JUEGOS)],['txt','txt','Texto propio'],['tinta','sel','Color',['De la imagen','Un color']],['color','col','Color de las letras'],['tam','knob','Tamaño',10,120,1],['contraste','knob','Contraste',0,1,.01],['fondo','knob','Fondo negro',0,1,.01],['mix','knob','Mezcla',0,1,.01]]}
];
const U=Object.fromEntries(UNITS.map(u=>[u.id,u]));
const SRC=['fondo','media','modelo','dibujo','nodos','fluido','geo','orbe','trama','letra','audio'];
const FXU=UNITS.filter(u=>!SRC.includes(u.id));
const LCOM={blend:'Normal',mascara:'Ninguna',opac:1};
const DEF={
 fondo:{estilo:'Recortes',marca:'Logo xekuoia',txt:'xekuoia',img:0,c1:'#1f4e5a',c2:'#c8643b',c3:'#9bab8a',c4:'#d9a441',pcol:'#F4F1EC',popac:.2,tam:1,pesp:1,pgiro:0,mov:.5,lob:.4,ang:160,...LCOM},
 media:{clip:0,ajuste:'Cubrir',esc:1,rot:0,x:0,y:0,vel:1,...LCOM},
 dibujo:{trazos:[],aparicion:'Fija',temblor:0,esc:1,rot:0,x:0,y:0,...LCOM},
 nodos:{red:{n:[],e:[]},trazo:'Línea',forma:'Círculo',paleta:'Dos colores',color:'#F4F1EC',color2:'#FF3DA8',simetria:'No',aparicion:'Fija',grosor:3,tam:16,neon:.35,plexo:0,viajeros:.25,vibra:.1,explota:0,copias:0,reacc:.5,esc:1,rot:0,x:0,y:0,...LCOM},
 fluido:{empuje:'Mouse y lápiz',paleta:'Arcoíris',c1:'#FF3DA8',c2:'#00A3FF',tam:1,fuerza:1,disipa:.35,remolino:.45,visc:.2,brillo:1,reacc:.5,...LCOM},
 geo:{base:'Esfera',clip:0,paso1:'Subdividir',paso2:'Extruir',paso3:'Ninguno',pieza:'Cubo',material:'Degradé',color:'#F4F1EC',color2:'#FF3DA8',cant1:.3,cant2:.6,cant3:.5,lados:6,mov:.6,reacc:.6,esc:1,rx:20,ry:0,giro:1,x:0,y:0,persp:.4,luz:45,grosor:2,...LCOM},
 orbe:{forma:'Bola',base:'#ff8f2e',int:1,tono:0,reacc:.6,esc:1,halo:.5,rayos:.35,mov:.5,latido:0,x:0,y:0,rx:0,ry:0,giro:0,...LCOM},
 modelo:{clip:0,auto:'Gira',z:0,material:'Original',color:'#F4F1EC',color2:'#FF3DA8',esc:1,prof:1,rx:20,ry:0,rz:0,giro:1,x:0,y:0,persp:.4,luz:45,luzint:1,grosor:2,...Object.fromEntries(RIGK.map(k=>[k,0])),reacc:.5,...LCOM},
 trama:{forma:'Círculos',mapa:'No',img:0,tenir:'Sí',color:'#F4F1EC',n:6,tam:40,rot:0,ola:.5,desf:.3,...LCOM,opac:.3},
 letra:{txt:'escribí algo',fuente:'Anton',modo:'Palabra por palabra',color:'#F4F1EC',cs:'#17282d',tam:200,ppb:1,sombra:0,track:0,x:0,y:0,esc:1,rot:0,...LCOM},
 audio:{estilo:'Barras',espejo:'Sí',color:'#ffffff',color2:'#FF3DA8',n:48,alto:.45,grosor:10,sens:1.4,x:0,y:0,esc:1,rot:0,...LCOM},
 tiempo:{cuadros:'Fluido',rampa:.6,ciclos:1},eco:{pers:.85,zoom:1.015,giro:.6},desfase:{modo:'Vertical',cant:.6},
 esquinas:{pin:[0,0,1,0,1,1,0,1],donde:'Monitor y salida'},
 camara:{dir:'Horizontal',punch:.4,barrido:8,estela:.6,sac:0,giro:0},desenfoque:{modo:'Direccional',cant:.3,ang:0},
 onda:{onda:.2,frec:3,vel:1},turbulencia:{cant:.4,escala:3,vueltas:1},ojo:{cant:.4},datamosh:{cant:.25,bloque:24},sort:{cant:.7,umbral:.55,largo:140,ang:90},
 rgb:{ab:.4,ang:0,radial:1},mapa:{g0:'#120404',g1:'#ff3b30',g2:'#ffd6b0',mix:1,bal:.5},umbral:{nivel:.5,suave:.05,mix:1},glow:{cant:.4,umbral:.6,radio:.5,halo:.3},croma:{color:'#00b140',ver:'Resultado',tol:1,suave:.25,reflejo:.5,borde:0},
 grano:{formato:'35 mm',cant:.3,boil:0,vin:.3},semitono:{tam:10,ang:15,mix:.8},dither:{niveles:3,escala:2,mix:1},pixel:{tam:8,niveles:16},
 analogico:{tipo:'VHS',cant:.7,lineas:.5,curva:.5},luz:{cant:.5,calidez:.15,vueltas:1,quemado:.2},
 feed:{entra:'Colores',pers:.96,umbral:.4,zoom:1.03,giro:.8,color:.25,tinte:.6,onda:.3},
 tunel:{vueltas:2,tors:.25,copias:3,prof:.4,centro:.4,x:0,y:0},escaner:{dir:'Horizontal',modo:'Ida',pos:.5,vueltas:1,onda:.3,linea:.6},
 caleido:{modo:'Caleidoscopio',lados:8,vueltas:1,zoom:1.4,giro:0,x:0,y:0},deforma:{con:'',modo:'Vidrio',cant:.5,ang:90,escala:3,vueltas:1},
 planeta:{modo:'Planeta',tam:1,curva:.55,vueltas:1,giro:0,x:0,y:0},derretir:{modo:'Cae y vuelve',dir:'Abajo',cant:.6,hilos:90,azar:.6,ciclos:1},rayos:{color:'#ffc070',cant:.6,umbral:.7,largo:.8,oscuro:.75,mov:.4,x:0,y:-.12},
 acido:{paleta:'Arcoíris',bandas:2,vueltas:2,niveles:12,borde:.6,mix:1},golpe:{modo:'Negativo',cada:'1 beat',color:'#ff1f59',cant:1,dur:.35,nivel:.5},
 glitch:{ritmo:'1/4 beat',cant:.5,corri:.4,franjas:28,bloques:.4,rgb:.4,colores:.3},letras:{juego:'Letras xekuoia',txt:'escribí algo',tinta:'De la imagen',color:'#F4F1EC',tam:36,contraste:.5,fondo:1,mix:1}
};
const ctrl=(u,k)=>U[u].c.find(c=>c[0]===k);
const MODES=['Fijo','Rampa','Onda','Pulso','Audio'];

/* ================= state ================= */
const S={gfonts:[],fmt:'9:16',dur:8,bpm:90,t:0,playing:false,rec:false,scene:'',layers:[],master:null,selL:'master',tab:'tiempo',selU:'grano'};
let lidN=1;
const mkParams=(type,vals={})=>{const p={};const base={...DEF[type],...vals};for(const k in base)p[k]={v:Array.isArray(base[k])?base[k].slice():base[k]};return p;};
function mkFx(fx={}){const o={};for(const u of FXU){const f=fx[u.id];o[u.id]={on:!!f,p:mkParams(u.id,f||{})};if(f&&f._a)for(const k in f._a)o[u.id].p[k].a=normA(u.id,k,f._a[k],o[u.id].p[k].v);}return o;}
function normA(u,k,a,v){const c=ctrl(u,k),span=c[4]-c[3];return {m:a.m,to:a.to??v,amt:a.amt??+(span*.15).toFixed(3),c:a.c??1,e:a.e??'Salida suave'};}
function layerName(type,clip){if(type==='media'||type==='modelo'){const b=BIN.find(x=>x.id===clip);if(!b)return 'Media';const n=b.name.replace(/\.[^.]+$/,'');return n.length>26?n.slice(0,24)+'…':n;}return U[type].name;}
function newLayer(type,vals={},fx={},anims={}){
  const L={id:'L'+(lidN++),type,vis:true,p:mkParams(type,vals),fx:mkFx(fx)};
  for(const k in anims)L.p[k].a=normA(type,k,anims[k],L.p[k].v);
  L.name=layerName(type,L.p.clip?.v);return L;}
function newMaster(fx={}){return {id:'master',type:'master',vis:true,name:'Salida general',fx:mkFx(fx)};}
const layerById=id=>id==='master'?S.master:S.layers.find(l=>l.id===id);
const selLayer=()=>layerById(S.selL)||S.master;
function getP(lid,u){const L=layerById(lid);if(!L)return null;if(u===L.type)return L.p;return L.fx?.[u]?.p||null;}

/* ================= styles (scenes) ================= */
const SC=(type,vals,fx,a)=>({type,vals,fx,a});
const SCENES={
 'Analógico 16 mm':{dur:8,bpm:90,layers:[SC('fondo',{tam:1.05,mov:.55,lob:.45},{onda:{onda:.08,frec:2.5}}),SC('letra',{txt:'la luz vuelve siempre',fuente:'DM Serif Display',ppb:3,tam:190,sombra:10,cs:'#1f4e5a',y:-.04},{glow:{cant:.35,umbral:.5,radio:.5,halo:.7}},{rot:{m:'Onda',amt:3}})],
   master:{tiempo:{cuadros:'12 fps',rampa:0},grano:{formato:'16 mm',cant:.5,boil:.5,vin:.5},luz:{cant:.55,calidez:.1,quemado:.3}}},
 'VHS':{dur:8,bpm:100,layers:[SC('fondo',{estilo:'Manchas',c1:'#1a0d33',c2:'#ff4f8b',c3:'#3cc6ff',c4:'#ffd166',mov:.7}),SC('trama',{forma:'Líneas',n:10,tam:40,color:'#ffffff',ola:0,opac:.08}),
   SC('letra',{txt:'rebobinar antes de devolver',fuente:'Bowlby One',ppb:2,tam:170,color:'#ffffff',sombra:8,cs:'#ff4f8b'},{rgb:{ab:.45,ang:0,radial:0}})],
   master:{analogico:{tipo:'VHS',cant:.8,lineas:.6},desenfoque:{cant:.1,ang:0},grano:{cant:.25}}},
 'Glitch Y2K':{dur:6,bpm:128,layers:[SC('fondo',{estilo:'Degradé',c1:'#06060c',c2:'#2b2bff',c3:'#00ffd0',ang:120},{dither:{niveles:3,escala:2,mix:.6}}),SC('trama',{forma:'Cruces',n:9,tam:28,color:'#e8fffb',ola:1,desf:.6,opac:.4}),
   SC('letra',{txt:'error de sistema',fuente:'Rubik Mono One',modo:'Acumular palabras',tam:120,color:'#ffffff',track:.04},{sort:{cant:.7,umbral:.5,largo:170,ang:90},rgb:{ab:.55,_a:{ab:{m:'Pulso',amt:.5}}}})],
   master:{datamosh:{cant:.18,bloque:28},camara:{punch:.25,barrido:0,sac:.35,estela:.3}}},
 'Swiss editorial':{dur:6,bpm:96,layers:[SC('fondo',{estilo:'Sólido',c1:'#f1efe8'}),SC('trama',{forma:'Líneas',n:12,tam:30,color:'#111111',ola:0,opac:.1}),
   SC('letra',{txt:'forma sigue función',fuente:'Archivo',modo:'Acumular palabras',ppb:1,tam:170,color:'#e3241b',track:-.03,x:-.12},{camara:{punch:.3,barrido:0,estela:0}})],master:{grano:{cant:.12,vin:0}}},
 'Líquido cromo':{dur:8,bpm:84,layers:[SC('fondo',{estilo:'Manchas',c1:'#0a0b10',c2:'#5a6275',c3:'#d7dcea',c4:'#2c3242',mov:.8,tam:1.2},{turbulencia:{cant:.55,escala:2.6,vueltas:1}}),
   SC('trama',{forma:'Círculos',n:5,tam:90,color:'#ffffff',ola:1,desf:.4,opac:.6},{onda:{onda:.3,frec:2},turbulencia:{cant:.35,escala:4}})],
   master:{mapa:{g0:'#07080c',g1:'#7d8698',g2:'#f5f7ff'},glow:{cant:.5,umbral:.55,radio:.6,halo:0},grano:{cant:.1,vin:.4}}},
 'Tipografía cinética':{dur:8,bpm:110,layers:[SC('fondo',{estilo:'Sólido',c1:'#ff5a1f'}),SC('trama',{forma:'Rombos',n:8,tam:40,color:'#111111',ola:1,opac:.14}),
   SC('letra',{txt:'cada beat cuenta algo nuevo',fuente:'Anton',ppb:1,tam:330,color:'#111111'},{camara:{punch:.6,barrido:8,estela:.7}})],master:{grano:{cant:.15,vin:.2}}},
 'Collage':{dur:8,bpm:92,layers:[SC('fondo',{c1:'#e8dcc4',c2:'#d24b2a',c3:'#2a5b8c',c4:'#f2c14e',tam:.9},{semitono:{tam:9,ang:20,mix:.5}}),SC('trama',{forma:'Círculos',color:'#1b1b1b',opac:.18}),
   SC('letra',{txt:'pegar cortar mirar',fuente:'DM Serif Display',modo:'Acumular palabras',ppb:2,tam:160,color:'#1b1b1b',sombra:8,cs:'#f2c14e'})],master:{grano:{formato:'16 mm',cant:.3},luz:{cant:.25}}},
 'Túnel':{dur:8,bpm:120,layers:[SC('fondo',{estilo:'Sólido',c1:'#050505'}),SC('trama',{forma:'Rombos',n:5,tam:70,color:'#ffffff',ola:1,desf:.5,opac:1},{eco:{pers:.9,zoom:1.03,giro:1.2,_a:{giro:{m:'Onda',amt:2,c:2}}},desfase:{modo:'Radial',cant:.5},mapa:{}},{rot:{m:'Onda',amt:45}})],
   master:{grano:{cant:.3,vin:.45}}},
 'Red neón':{dur:8,bpm:120,layers:[SC('fondo',{estilo:'Manchas',c1:'#0E0D12',c2:'#2a0f4f',c3:'#06243a',c4:'#3a0f2f',mov:.5}),
   SC('nodos',{red:{n:[.5,.3,1,.68,.4,.6,.68,.6,.8,.5,.7,1,.32,.6,.6,.32,.4,.8,.5,.5,.4,.58,.5,.7,.42,.5,.7,.6,.2,.5,.4,.2,.5,.8,.2,.5],e:[0,1,1,2,2,3,3,4,4,5,5,0,0,6,1,6,2,6,3,6,4,6,5,6,1,7,5,8,7,9,8,10,9,11,10,11]},trazo:'Curva',paleta:'Spectral',simetria:'×6',grosor:2.4,tam:14,neon:.75,plexo:.25,viajeros:.6,vibra:.25,esc:.9},{},{rot:{m:'Rampa',to:60},explota:{m:'Pulso',amt:.4}}),],
   master:{glow:{cant:.45,umbral:.45,radio:.6,halo:.1},grano:{cant:.18,vin:.45}}},
 'Visualizador':{dur:8,bpm:100,layers:[SC('fondo',{estilo:'Manchas',c1:'#07060d',c2:'#2a1a6b',c3:'#0f4d5c',c4:'#3a0f3f',mov:.6}),
   SC('audio',{estilo:'Círculo',n:64,alto:.5,grosor:8,color:'#ffffff',color2:'#FF3DA8'},{eco:{pers:.82,zoom:1.02,giro:.4},glow:{cant:.6,umbral:.35,radio:.6,halo:.2}}),
   SC('audio',{estilo:'Onda',alto:.25,grosor:5,color:'#7ee0ff',color2:'#7ee0ff',y:.55,opac:.8})],
   master:{rgb:{ab:.2,_a:{ab:{m:'Audio',amt:.5}}},grano:{cant:.2,vin:.4}}},
 'Loop gouache':{dur:8,bpm:90,layers:[SC('fondo'),SC('trama',{n:7,tam:26,color:'#f1e6cf',ola:.8,desf:.25,opac:.22}),SC('letra',{txt:'la luz vuelve siempre',fuente:'DM Serif Display',ppb:3,tam:190,sombra:10,cs:'#1f4e5a'},{onda:{onda:.12,frec:2.5}})],
   master:{tiempo:{cuadros:'12 fps',rampa:0},grano:{cant:.42,boil:.55,vin:.35}}}
};
function applyScene(name){
  const sc=SCENES[name];freeAll();S.blank=false;S.dur=sc.dur;S.bpm=sc.bpm;S.scene=name;S.t=Math.min(1.4,sc.dur*.2);
  S.layers=sc.layers.map(l=>newLayer(l.type,l.vals||{},l.fx||{},l.a||{}));
  const vis=BIN.filter(b=>b.kind!=='audio');
  if(vis.length){const m=newLayer('media',{clip:vis[0].id,blend:name==='Collage'?'Multiplicar':'Normal'});S.layers.splice(1,0,m);}
  S.master=newMaster(sc.master||{});
  const txt=S.layers.find(l=>l.type==='letra');S.selL=txt?txt.id:S.layers[S.layers.length-1].id;S.tab='fuente';S.selU=layerById(S.selL).type;
  afterStructural();
}
const FONDO_BASE={estilo:'Patrón',c1:'#000000'};
function blankScene(quiet){freeAll();S.scene='';S.blank=true;S.layers=[newLayer('fondo',FONDO_BASE)];S.master=newMaster();S.selL='master';S.tab='tiempo';S.selU='tiempo';afterStructural();
  if(!quiet)toast('Fondo base: negro con el logo. Sumá capas con + Capa o soltá archivos en el monitor.');}
const REC={on:false,full:false,dest:null,q:'Normal',audio:true};
/* live quality: fullscreen and the output window can draw lighter so the graphics card never chokes */
const VIVOQ=['auto','1','.75','.5'];
const VIVO={q:(()=>{try{const v=localStorage.getItem('xekuoia-vivo');return VIVOQ.includes(v)?v:'auto';}catch(e){return 'auto';}})(),auto:1};
const liveScale=()=>VIVO.q==='auto'?VIVO.auto:+VIVO.q;
const baseRes=()=>REC.full?1:(OUT||document.fullscreenElement||mirrorOn())?liveScale():PREVIEW;
function afterStructural(){auxSweep();resizeRec();syncTop();buildBin();buildLayers();buildCats();buildBrowser();buildInsp();setRes(baseRes());resetAllFB();refresh();persist();}
let saveT;
const serial=()=>({gfonts:S.gfonts.slice(),fmt:S.fmt,dur:S.dur,bpm:S.bpm,scene:S.scene,layers:S.layers.map(l=>({id:l.id,type:l.type,vis:l.vis,name:l.name,p:l.p,fx:l.fx})),master:{fx:S.master.fx}});
function persist(){markDirty();markState();try{scnCheck();}catch(e){}}
const gTargets=g=>[...g.fb,g.outB,g.src,g.pre,g.post,g.frz].filter(Boolean);
function freeG(g){if(!g||!gl)return;gTargets(g).forEach(freeTarget);if(g.hist)gl.deleteTexture(g.hist);ALLOC=ALLOC.filter(t=>!gTargets(g).includes(t));}
/* project files are untrusted input: every value is checked against what the control accepts */
const HEX=/^#[0-9a-f]{3,8}$/i,FONTNAME=/^[\p{L}\p{N} ]{1,60}$/u,AMODES=['Fijo','Rampa','Onda','Pulso','Audio','Grabado'];
function cleanVal(c,v,def){if(!c)return typeof v==='number'&&Number.isFinite(v)?v:def;const t=c[1];
  if(t==='knob'){const n=+v;return Number.isFinite(n)?clamp(n,c[3],c[4]):def;}
  if(t==='sel'){if(c[0]==='fuente')return typeof v==='string'&&FONTNAME.test(v)?v:def;return c[3].includes(v)?v:def;}
  if(t==='col')return typeof v==='string'&&HEX.test(v)?v:def;
  if(t==='txt')return typeof v==='string'?v.slice(0,2000):def;
  if(t==='lsel')return typeof v==='string'&&/^(|propia|ruido|L\d{1,6})$/.test(v)?v:def;
  if(t==='draw')return cleanStrokes(v);
  if(t==='nodes')return cleanNet(v);
  if(t==='pin')return cleanPin(v,def);
  if(t==='clip'||t==='imgsel'||t==='model'){const n=+v;return Number.isInteger(n)&&n>=0&&n<1e6?n:def;}
  return def;}
function cleanAuto(a){if(!a||typeof a!=='object'||!AMODES.includes(a.m))return null;const o={m:a.m};
  for(const k of ['to','amt','c']){const n=+a[k];if(a[k]!=null&&Number.isFinite(n))o[k]=n;}
  if(typeof a.e==='string'&&Object.hasOwn(EASE,a.e))o.e=a.e;if(typeof a.band==='string'&&Object.hasOwn(BANDS,a.band))o.band=a.band;return o;}
function hydrate(d,keepClips){
  const oldG=new Map();for(const L of S.layers)if(L._g)oldG.set(L.id,L._g);const mg=S.master&&S.master._g;S.fmt=FORMATS[d.fmt]?d.fmt:'9:16';S.dur=clamp(+d.dur||8,1,MAXDUR);S.gfonts=[];for(const f of (Array.isArray(d.gfonts)?d.gfonts:[]).slice(0,30))if(typeof f==='string'&&FONTNAME.test(f))loadGFont(f,{quiet:true}).then(ok=>{if(!ok&&!S.gfonts.includes(f))S.gfonts.push(f);});S.bpm=clamp(+d.bpm||90,30,300);S.scene=d.scene||'';
  const fixP=(type,p)=>{const out=mkParams(type);for(const k in p||{})if(Object.hasOwn(out,k)&&p[k]&&typeof p[k]==='object'){const c=U[type]?.c.find(x=>x[0]===k)||LAYERCTL.find(x=>x[0]===k),v=cleanVal(c,p[k].v,out[k].v);out[k].v=v;
      const a=cleanAuto(p[k].a);if(a)out[k].a=a;if(Array.isArray(p[k].rec))out[k].rec=p[k].rec.slice(0,FPS*600).map(x=>x!==null&&Number.isFinite(+x)?+x:null);}return out;};
  const fixFx=fx=>{const o=mkFx();for(const id in fx||{})if(Object.hasOwn(o,id)&&fx[id]){o[id].on=!!fx[id].on;o[id].p=fixP(id,fx[id].p);}return o;};
  S.layers=(Array.isArray(d.layers)?d.layers:[]).filter(l=>l&&SRC.includes(l.type)).slice(0,64).map(l=>{const L={id:/^L\d{1,6}$/.test(l.id)?l.id:('L'+lidN++),type:l.type,vis:l.vis!==false,name:typeof l.name==='string'?l.name.slice(0,60):U[l.type].name,p:fixP(l.type,l.p),fx:fixFx(l.fx)};
    if(!keepClips&&L.type==='media')L.p.clip.v=0;return L;});
  for(const l of S.layers){const n=parseInt(String(l.id).slice(1));if(n>=lidN)lidN=n+1;}
  S.master={...newMaster(),fx:fixFx(d.master?.fx)};
  for(const L of S.layers){const g=oldG.get(L.id);if(g){L._g=g;oldG.delete(L.id);}}
  if(mg)S.master._g=mg;for(const g of oldG.values())freeG(g);if(typeof auxSweep==='function')auxSweep();
}
function load(){try{const d=JSON.parse(localStorage.getItem('bastidor-v4')||'null');if(!d||!Array.isArray(d.layers))return false;hydrate(d,!!readBin());PROJ.name=d.projName||PROJ.name;
  S.selL=layerById(d.selL)?d.selL:'master';S.tab=d.tab||'tiempo';S.selU=d.selU||'grano';const L=selLayer();if(S.tab==='fuente'&&L.type==='master')S.tab='tiempo';
  if(S.tab==='fuente')S.selU=L.type;else if(!U[S.selU]||SRC.includes(S.selU))S.selU='grano';S.t=Math.min(1.4,S.dur*.2);return true;}catch(e){return false;}}
function custom(){if(S.scene||S.blank){S.scene='';S.blank=false;$('#scene').value='';}persist();}

/* ================= media bin + audio ================= */
const BIN=[];let binId=1;
const MAXDUR=600;
let actx=null,abuf=null,ENV=null,ENVB=null,ENVDUR=0,asrc=null,aname='';
const AUD={mode:'file',stream:null,src:null,an:null,monitor:false,devId:'',devices:[],err:'',cerr:'',surf:'',cableOpen:null,label:''};
const LIV={all:0,low:0,mid:0,high:0,spec:new Float32Array(48),wave:new Float32Array(256)};
const AF={lvl:{all:0,low:0,mid:0,high:0},spec:new Float32Array(48),wave:new Float32Array(256)};
const BANDS={all:'Todo',low:'Graves',mid:'Medios',high:'Agudos'};
function addClip(blob,name,id,onReady,opts={}){
  const isV=blob.type.startsWith('video'),url=URL.createObjectURL(blob);id=id||binId++;if(id>=binId)binId=id+1;
  const el=isV?Object.assign(document.createElement('video'),{muted:true,loop:true,playsInline:true,preload:'auto'}):new Image();
  const item={id,kind:isV?'video':'image',el,url,name,blob,thumb:'',size:blob.size,type:blob.type,hash:opts.hash||''};
  if(!OUT){if(item.hash){if(!opts.noCache)cacheMedia(item.hash,blob,name);saveBin();}else hashFile(blob,name).then(h=>{item.hash=h;cacheMedia(h,blob,name);saveBin();});}
  const ready=()=>{const c=document.createElement('canvas');c.width=c.height=124;const g=c.getContext('2d');const w=isV?el.videoWidth:el.naturalWidth,h=isV?el.videoHeight:el.naturalHeight,k=Math.max(124/w,124/h);
    try{g.drawImage(el,(124-w*k)/2,(124-h*k)/2,w*k,h*k);item.thumb=c.toDataURL('image/jpeg',.7);}catch(e){}onReady&&onReady(item);};
  if(isV)countFrames(el);
  if(isV)el.addEventListener('loadeddata',()=>{el.currentTime=Math.min(.1,(el.duration||1)/2);el.addEventListener('seeked',ready,{once:true});},{once:true});else el.onload=ready;
  el.onerror=()=>{toast('No se pudo abrir '+name+'.');const i=BIN.indexOf(item);if(i>=0)BIN.splice(i,1);buildBin();};
  BIN.push(item);
  if(isV&&!OUT&&blob instanceof File&&(!opts.noCache||FH.has(blob)))toMemory(item).then(()=>{if(BIN.includes(item))el.src=item.url;});else el.src=url;
  return item;
}
/* a video that is no longer used lets go of its decoder now; left alone, the browser keeps it until it feels like cleaning up */
function dropMedia(b,revoke=true){const el=b.el;if(el&&el.tagName==='VIDEO'){el.onerror=null;el.pause();el.removeAttribute('src');el.load();const v=VTEX.get(el);if(v){gl?.deleteTexture(v.tex);VTEX.delete(el);}}if(revoke&&b.url)URL.revokeObjectURL(b.url);}
/* videos: how many frames each one has shown, so a layer is only redrawn when its video really has a new frame */
const VFRAME=new WeakMap();
function countFrames(el){if(!el.requestVideoFrameCallback)return;VFRAME.set(el,0);const f=()=>{VFRAME.set(el,VFRAME.get(el)+1);el.requestVideoFrameCallback(f);};el.requestVideoFrameCallback(f);}
/* a video picked from a USB stick would be read from it all along the show: it is copied to memory first (up to BIG each, MEMV in all) */
const MEMV=1.5*1073741824,INMEM=new WeakSet();
async function toMemory(item){const f=item.blob;if(f.size>BIG||BIN.reduce((n,b)=>n+(b.blob&&INMEM.has(b.blob)?b.size:0),0)+f.size>MEMV)return;
  try{const m=new File([await f.arrayBuffer()],f.name,{type:f.type});INMEM.add(m);const h=FH.get(f);if(h)FH.set(m,h);URL.revokeObjectURL(item.url);item.blob=m;item.url=URL.createObjectURL(m);}catch(e){}}
function resolveLink(raw){
  let url;try{url=new URL(String(raw).trim());}catch(e){return {err:'url'};}
  const h=url.hostname.toLowerCase(),path=url.pathname;
  if(/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(h))return {err:'yt'};
  if(/giphy\.com$/.test(h)){const m=path.match(/\/media\/(?:v1\.[^/]+\/)?([A-Za-z0-9]+)\//)||path.match(/^\/([A-Za-z0-9]+)\.(?:gif|webp|mp4)$/)||path.match(/\/(?:gifs|stickers|clips)\/(?:[^/]*-)?([A-Za-z0-9]+)\/?$/);
    if(!m)return {err:'giphy'};return {kind:'video',url:`https://media.giphy.com/media/${m[1]}/giphy.mp4`,name:'GIPHY '+m[1]};}
  const ext=(path.split('.').pop()||'').toLowerCase(),name=decodeURIComponent(path.split('/').pop()||h);
  if(['mp4','webm','mov','m4v'].includes(ext))return {kind:'video',url:url.href,name};
  if(['png','jpg','jpeg','webp','svg','avif','gif'].includes(ext))return {kind:'image',url:url.href,name,gif:ext==='gif'};
  return {err:'unknown'};}
function addLink(raw){
  const r=resolveLink(raw);
  if(r.err){toast({yt:'Los enlaces de YouTube no funcionan acá. Usá un enlace de Giphy o soltá el video como archivo.',giphy:'No reconozco ese enlace de Giphy. Copiá el enlace del GIF (giphy.com/gifs/…) o el de "Copiar enlace del GIF".',url:'Eso no parece un enlace.',unknown:'Ese enlace no lleva directo a una imagen o un video. Probá con un enlace de Giphy o uno que termine en .mp4, .webm, .png o .jpg.'}[r.err]);return;}
  if(!navigator.onLine){toast(OFFLINE_MSG);return;}
  if(IN_ARTIFACT){toast('Dentro de Claude el navegador bloquea imágenes y videos de otros sitios. Los enlaces funcionan en la versión para la compu.');return;}
  const it=addClipUrl(r.kind,r.url,r.name,0,ok=>{if(!ok)return;const L=newLayer('media',{clip:it.id});placeNew([L]);S.tab='fuente';S.selU='media';
    syncVideos();buildBin();buildLayers();buildCats();buildBrowser();buildInsp();custom();refresh();newToast([L],r.gif?'GIF cargado como imagen fija. Para que se mueva, usá el enlace de Giphy o un MP4.':'Capa nueva: '+r.name);keySuggest([L]);});
  sendClip(it);}
function addClipUrl(kind,url,name,id,done){
  id=id||binId++;if(id>=binId)binId=id+1;const isV=kind==='video';
  const el=isV?Object.assign(document.createElement('video'),{muted:true,loop:true,playsInline:true,preload:'auto',crossOrigin:'anonymous'}):Object.assign(new Image(),{crossOrigin:'anonymous'});
  const item={id,kind,el,url,name,remote:true,thumb:'',hash:'url:'+url};if(!OUT)setTimeout(saveBin);
  const ready=()=>{const c=document.createElement('canvas');c.width=c.height=124;const g=c.getContext('2d');const w=isV?el.videoWidth:el.naturalWidth,h=isV?el.videoHeight:el.naturalHeight,k=Math.max(124/w,124/h);
    try{g.drawImage(el,(124-w*k)/2,(124-h*k)/2,w*k,h*k);item.thumb=c.toDataURL('image/jpeg',.7);}catch(e){}buildBin();done&&done(true);};
  if(isV)countFrames(el);
  if(isV)el.addEventListener('loadeddata',()=>{el.currentTime=Math.min(.1,(el.duration||1)/2);el.addEventListener('seeked',ready,{once:true});},{once:true});else el.onload=ready;
  el.onerror=()=>{const i=BIN.indexOf(item);if(i>=0)BIN.splice(i,1);buildBin();if(!OUT)toast(navigator.onLine?'No se pudo cargar ese enlace: el sitio no permite usarlo desde otra página o no es un archivo directo.':OFFLINE_MSG);done&&done(false);};
  el.src=url;BIN.push(item);return item;}
async function addFiles(files,o={}){
  let added=[];const models=[];files=[...files];
  const objs=files.filter(f=>/\.obj$/i.test(f.name));let skip=new Set();
  for(const ob of objs){const pk=await packOBJ(ob,files.filter(f=>f!==ob));files[files.indexOf(ob)]=pk.file;for(const u of pk.used)skip.add(u);}
  files=files.filter(f=>!skip.has(f));
  if(files.some(f=>/\.mtl$/i.test(f.name))&&!objs.length)toast('El .mtl va junto con su .obj: soltalos a la vez.');
  for(const f of files){
    if(/\.mtl$/i.test(f.name))continue;
    if(isModelFile(f)&&!(o.flatSvg&&isSvgFile(f))){const it=addModel(f,f.name,0,()=>{buildBin();buildLayers();if(S.selU==='modelo')buildInsp();sendClip(it);});models.push(it);continue;}
    if(f.type.startsWith('audio')){loadAudio(f);continue;}
    if(!f.type.startsWith('image')&&!f.type.startsWith('video')){toast('Ese archivo no se puede usar. Probá con imagen, video o audio.');continue;}
    const it=addClip(f,f.name,0,()=>{buildBin();buildLayers();if(S.selU==='media')buildInsp();refresh();});added.push(it);sendClip(it);
  }
  heavyCheck(added.slice());
  if(models.length){const T=o.intoLayer;
    if(T&&T.type==='modelo'){T.p.clip.v=models[0].id;T.name=layerName('modelo',models[0].id);rigFresh(T);models.shift();}
    else if(T&&T.type==='geo'){T.p.clip.v=models[0].id;T.p.base.v='Modelo';models.shift();if(!models.length){buildBin();buildInsp();custom();refresh();toast('Objeto 3D cargado.');return;}}
    const NL=models.map(it=>{const L=newLayer('modelo',{clip:it.id});L.name=it.name.replace(/\.[^.]+$/,'').slice(0,26);rigFresh(L);return L;});if(NL.length)placeNew(NL);
    S.tab='fuente';S.selU='modelo';buildBin();buildLayers();buildCats();buildBrowser();buildInsp();custom();refresh();
    const svgs=files.filter(f=>isSvgFile(f)&&!o.flatSvg);
    if(svgs.length===1&&models.length+(T?1:0)===1){const f=svgs[0],it=BIN.find(b=>b.blob===f);
      toast('Logo 3D creado a partir del SVG.',{label:'Usar como imagen plana',fn:()=>{if(it){const i=BIN.indexOf(it);if(i>=0)BIN.splice(i,1);S.layers=S.layers.filter(l=>!(l.type==='modelo'&&l.p.clip.v===it.id));}addFiles([f],{flatSvg:true});}});}
    else if(NL.length)newToast(NL,models.length>1?`${models.length} objetos 3D nuevos.`:'Objeto 3D cargado.');else if(T)toast('Objeto 3D cargado.');}
  if(added.length){const T=o.intoLayer;
    if(T&&T.type==='media'&&S.layers.includes(T)){const it=added.shift();T.p.clip.v=it.id;T.name=layerName('media',it.id);S.selL=T.id;
      if(!added.length){S.tab='fuente';S.selU='media';syncVideos();buildBin();buildLayers();buildCats();buildBrowser();buildInsp();custom();refresh();toast('Cargado en esta capa: '+it.name);keySuggest([T]);return;}}
    const NL=added.map(it=>newLayer('media',{clip:it.id}));placeNew(NL);
    S.tab='fuente';S.selU='media';syncVideos();buildBin();buildLayers();buildCats();buildBrowser();buildInsp();custom();refresh();
    newToast(NL,added.length>1?`${added.length} capas nuevas de media.`:'Capa nueva: '+added[0].name);keySuggest(NL);
  }
}
let ABLOB=null,AHASH='';
async function loadAudio(f,opts={}){
  try{actx=actx||new AudioContext();abuf=await actx.decodeAudioData(await f.arrayBuffer());ENVB=await buildBands(abuf);ENV=ENVB.all;ENVDUR=abuf.duration;aname=opts.name||f.name;ABLOB=f;stopLive();AUD.mode='file';specT=-1;
    const old=AHASH;AHASH=opts.hash||await hashFile(f,aname);if(!opts.noCache)cacheMedia(AHASH,f,aname);saveBin();if(old&&old!==AHASH)mediaTidy();
    buildBin();drawSound();syncDur();if(S.playing)startAudio();refresh();if(!opts.quiet){if(Math.abs(Math.min(MAXDUR,abuf.duration)-S.dur)>.5)askFit();else toast('Track cargado: '+aname);}}
  catch(e){toast('No se pudo leer ese audio. Probá con MP3 o WAV.');}
}
function buildEnv(buf){const ch=buf.getChannelData(0),hop=Math.max(1,Math.floor(buf.sampleRate/60)),n=Math.ceil(ch.length/hop),e=new Float32Array(n);let mx=1e-6;
  for(let i=0;i<n;i++){let s=0;const a=i*hop,b=Math.min(ch.length,a+hop);for(let j=a;j<b;j++)s+=ch[j]*ch[j];e[i]=Math.sqrt(s/Math.max(1,b-a));}
  for(let i=1;i<n;i++)e[i]=Math.max(e[i],e[i-1]*.86);for(let i=0;i<n;i++)mx=Math.max(mx,e[i]);for(let i=0;i<n;i++)e[i]/=mx;return e;}
async function buildBands(buf){const sr=buf.sampleRate,len=buf.length;
  const mk=async(type,freq,Q)=>{const oc=new OfflineAudioContext(1,len,sr),s=oc.createBufferSource();s.buffer=buf;let node=s;if(type){const f=oc.createBiquadFilter();f.type=type;f.frequency.value=freq;if(Q)f.Q.value=Q;s.connect(f);node=f;}node.connect(oc.destination);s.start();return buildEnv(await oc.startRendering());};
  const [all,low,mid,high]=await Promise.all([mk(null),mk('lowpass',150),mk('bandpass',1000,.8),mk('highpass',4000)]);return {all,low,mid,high};}
function envAt(t,band='all'){if(OUT)return AF.lvl[band]||0;if(AUD.mode==='live')return LIV[band]||0;if(!ENVB||!ENVDUR)return 0;const arr=ENVB[band]||ENVB.all,d=ENVDUR,tt=((t%d)+d)%d;return arr[Math.min(arr.length-1,Math.floor(tt*60))];}
const env=t=>envAt(t,'all');
/* file spectrum + waveform at time t (deterministic, used for export too) */
const SPEC=new Float32Array(48),WAVE=new Float32Array(256),XS=new Float32Array(1024);let specT=-1;
function fileFrame(t){if(specT===t)return;specT=t;if(!abuf){SPEC.fill(0);WAVE.fill(0);return;}
  const ch=abuf.getChannelData(0),sr=abuf.sampleRate,len=ch.length,Nw=1024,d=abuf.duration,start=Math.floor((((t%d)+d)%d)*sr)-Nw/2;
  for(let i=0;i<Nw;i++){const x=ch[((start+i)%len+len)%len];XS[i]=x*(.5-.5*Math.cos(TAU*i/(Nw-1)));if(i%4===0)WAVE[i/4]=x;}
  for(let b=0;b<48;b++){const f=40*Math.pow(300,b/47),k=2*Math.cos(TAU*f/sr);let s1=0,s2=0;for(let i=0;i<Nw;i++){const s0=XS[i]+k*s1-s2;s2=s1;s1=s0;}
    const mag=Math.sqrt(Math.max(0,s1*s1+s2*s2-k*s1*s2))/(Nw/4),db=20*Math.log10(mag+1e-9);SPEC[b]=clamp((db+66)/58+b/47*.18);}}
function specAt(t){if(OUT)return AF.spec;if(AUD.mode==='live')return LIV.spec;fileFrame(t);return SPEC;}
function waveAt(t){if(OUT)return AF.wave;if(AUD.mode==='live')return LIV.wave;fileFrame(t);return WAVE;}
/* live input: mic or USB interface */
let FB_=null,TB_=null;const PEAK={all:.02,low:.02,mid:.02,high:.02};
async function listDevices(){try{const d=await navigator.mediaDevices.enumerateDevices();AUD.devices=d.filter(x=>x.kind==='audioinput');}catch(e){}}
/* virtual audio cable (VB-Cable, BlackHole): it shows up as an input, so there is no tab sharing and no Chrome bar */
const CABLE_RE=/cable[\w\s-]*output|vb-?cable|vb-audio|blackhole/i;
const isCable=d=>!!d&&CABLE_RE.test(d.label||'');
const findCable=()=>AUD.devices.find(d=>isCable(d)&&d.deviceId!=='default'&&d.deviceId!=='communications')||null;
const cableName=d=>(d.label||'').replace(/\s*\(.*$/,'').trim()||'CABLE Output';
async function useCable(){AUD.cerr='';AUD.err='';
  if(!navigator.mediaDevices?.getUserMedia){AUD.err='unsupported';drawSound();return;}
  await listDevices();
  /* without the microphone permission Chrome hides the names of the inputs */
  if(!findCable()&&!AUD.devices.some(d=>d.label)){
    try{const st=await navigator.mediaDevices.getUserMedia({audio:true});st.getTracks().forEach(t=>t.stop());}catch(e){AUD.err=e&&e.name||'error';drawSound();return;}
    await listDevices();}
  const c=findCable();if(!c){AUD.cerr='nocable';drawSound();return;}
  await startLive(c.deviceId);}
async function startLive(devId){
  actx=actx||new AudioContext();try{await actx.resume();}catch(e){}
  if(!navigator.mediaDevices?.getUserMedia){AUD.err='unsupported';drawSound();return;}
  try{const st=await navigator.mediaDevices.getUserMedia({audio:{deviceId:devId?{exact:devId}:undefined,echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    stopLive();stopAudio();AUD.stream=st;AUD.src=actx.createMediaStreamSource(st);AUD.an=actx.createAnalyser();AUD.an.fftSize=2048;AUD.an.smoothingTimeConstant=.45;AUD.src.connect(AUD.an);
    if(AUD.monitor)AUD.src.connect(actx.destination);FB_=new Float32Array(AUD.an.frequencyBinCount);TB_=new Float32Array(AUD.an.fftSize);
    AUD.mode='live';AUD.err='';AUD.devId=devId||st.getAudioTracks()[0]?.getSettings().deviceId||'';AUD.label=st.getAudioTracks()[0]?.label||'Entrada de audio';
    await listDevices();liveLoop();toast('Entrada en vivo: '+AUD.label);}
  catch(e){AUD.err=e&&e.name||'error';}
  buildBin();drawSound();}
function stopLive(){if(AUD.stream)AUD.stream.getTracks().forEach(t=>{t.onended=null;t.stop();});try{AUD.src&&AUD.src.disconnect();}catch(e){}AUD.stream=AUD.src=AUD.an=null;AUD.sys=false;if(AUD.mode==='live')AUD.mode='file';}
/* what the computer is playing (Spotify, YouTube…), captured through Chrome's screen-share dialog; only the sound is kept */
/* the whole screen, not a tab: a shared tab leaves Chrome's bar over the page, the screen only opens a small window with a Hide button */
const IS_MAC=/Mac/.test(navigator.userAgent);
async function startSystem(){
  actx=actx||new AudioContext();try{await actx.resume();}catch(e){}AUD.serr='';
  if(!navigator.mediaDevices?.getDisplayMedia){AUD.serr='unsupported';drawSound();return;}
  let st;try{st=await navigator.mediaDevices.getDisplayMedia({video:IS_MAC?true:{displaySurface:'monitor'},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,suppressLocalAudioPlayback:false},systemAudio:'include',selfBrowserSurface:'exclude',surfaceSwitching:'exclude',monitorTypeSurfaces:'include'});}
  catch(e){AUD.serr=e&&e.name||'error';drawSound();return;}
  const at=st.getAudioTracks(),surf=st.getVideoTracks()[0]?.getSettings().displaySurface||'';st.getVideoTracks().forEach(t=>t.stop());
  if(!at.length){st.getTracks().forEach(t=>t.stop());AUD.serr='noaudio';drawSound();return;}
  stopLive();stopAudio();const ms=new MediaStream(at);AUD.stream=ms;AUD.src=actx.createMediaStreamSource(ms);AUD.an=actx.createAnalyser();AUD.an.fftSize=2048;AUD.an.smoothingTimeConstant=.45;AUD.src.connect(AUD.an);
  FB_=new Float32Array(AUD.an.frequencyBinCount);TB_=new Float32Array(AUD.an.fftSize);AUD.mode='live';AUD.sys=true;AUD.surf=surf;AUD.err='';AUD.label='Audio de la compu';
  at[0].onended=()=>{if(!AUD.sys)return;stopLive();buildBin();drawSound();refresh();toast('Se dejó de compartir el audio de la compu.');};
  liveLoop();buildBin();drawSound();toast(surf==='monitor'?'Usando el audio de la compu. Tocá Ocultar en la ventanita de Chrome.':'Usando el audio de la compu.');}
function setMonitor(v){AUD.monitor=v;if(!AUD.src)return;try{AUD.src.disconnect();}catch(e){}AUD.src.connect(AUD.an);if(v&&!AUD.sys)AUD.src.connect(actx.destination);}
function readLive(){if(!AUD.an)return;const an=AUD.an,bin=actx.sampleRate/an.fftSize;an.getFloatTimeDomainData(TB_);let s=0;for(let i=0;i<TB_.length;i++)s+=TB_[i]*TB_[i];
  an.getFloatFrequencyData(FB_);const band=(lo,hi)=>{let a=0,n=0;for(let i=Math.max(1,Math.floor(lo/bin));i<=Math.min(FB_.length-1,Math.ceil(hi/bin));i++){a+=Math.pow(10,FB_[i]/20);n++;}return n?a/n:0;};
  const raw={all:Math.sqrt(s/TB_.length),low:band(20,150),mid:band(300,2000),high:band(4000,12000)};
  for(const k in raw){PEAK[k]=Math.max(PEAK[k]*.997,raw[k],1e-4);const v=clamp(raw[k]/PEAK[k]);LIV[k]=v>LIV[k]?v:LIV[k]*.86+v*.14;}
  for(let b=0;b<48;b++){const f=40*Math.pow(300,b/47),i=Math.min(FB_.length-1,Math.round(f/bin)),v=clamp((FB_[i]+90)/62+b/47*.15);LIV.spec[b]=Math.max(v,LIV.spec[b]*.84);}
  for(let i=0;i<256;i++)LIV.wave[i]=TB_[i*4]||0;}
let liveRaf=0;
function liveLoop(){cancelAnimationFrame(liveRaf);const step=(now,pumped)=>{if(AUD.mode!=='live'||!AUD.an)return;if(!S.playing){LOOP.at=performance.now();if(!pumped)LOOP.pumped=false;readLive();render(S.t);postAudio(S.t);meters();}if(!pumped)liveRaf=requestAnimationFrame(step);};LOOP.live=step;liveRaf=requestAnimationFrame(step);}
function audioActive(){return AUD.mode==='live'?!!AUD.an:!!ENVB;}
function postAudio(t){if(OUT||!(OUTS.size||childWin)||!audioActive())return;post({type:'aud',lvl:{all:envAt(t,'all'),low:envAt(t,'low'),mid:envAt(t,'mid'),high:envAt(t,'high')},spec:specAt(t),wave:waveAt(t)});}
function meters(){const t=S.t;const m=document.getElementById('meter');if(m)m.style.transform=`scaleX(${envAt(t).toFixed(3)})`;
  if(soundSheet&&soundSheet.classList.contains('open'))for(const b in BANDS){const el=document.getElementById('bm-'+b);if(el)el.style.transform=`scaleX(${envAt(t,b).toFixed(3)})`;}}
function startAudio(){stopAudio();if(!abuf||!actx)return;asrc=actx.createBufferSource();asrc.buffer=abuf;asrc.loop=true;asrc.connect(actx.destination);if(REC.dest)asrc.connect(REC.dest);asrc.start(0,S.t%abuf.duration);}
function stopAudio(){if(asrc){try{asrc.stop();}catch(e){}asrc.disconnect();asrc=null;}}
const clipOf=L=>L&&L.type==='media'?BIN.find(b=>b.id===L.p.clip.v):null;
/* a hidden layer keeps running while a visible layer (or the main output) uses it to deform its image */
const deformsWith=(X,id)=>!!X&&X.fx.deforma.on&&X.fx.deforma.p.con.v===id;
const inUse=L=>L.vis||deformsWith(S.master,L.id)||S.layers.some(X=>X!==L&&X.vis&&deformsWith(X,L.id));
/* which videos run. Live, a video that is switched on starts at once from where it stands (it was rewound when it was switched off):
   looking for the right moment of the loop would hold the projector. VST keeps how far each one is from the loop, its speed and the order they started in */
const VST=new WeakMap();let vSeq=0;
const TOPES=['2','3','4','0'];
const TOPE={v:(()=>{try{const v=localStorage.getItem('xekuoia-tope-video');return TOPES.includes(v)?v:'3';}catch(e){return '3';}})()};
const liveNow=()=>OUT||OUTS.size>0||!!document.fullscreenElement;
function videosNow(t){const M=timeAt(S.master.fx,t).tq,m=new Map();for(const L of S.layers){const c=inUse(L)&&clipOf(L);if(c&&c.kind==='video'&&!m.has(c.el))m.set(c.el,{vel:+L.p.vel.v,at:(timeAt(L.fx,M).tq*L.p.vel.v)%(c.el.duration||1)});}return m;}
function runVideos(t,on,phase){
  const want=videosNow(t),top=on&&liveNow()?+TOPE.v:0,still=new Set();
  if(top&&want.size>top){const order=[...want.keys()].map((el,i)=>[el,VST.get(el)?.seq||1e9+i]).sort((a,b)=>b[1]-a[1]);for(const [el] of order.slice(top))still.add(el);}
  for(const b of BIN){if(b.kind!=='video'||b.parked)continue;const el=b.el,w=want.get(el);
    if(!on||still.has(el)){el.pause();continue;}
    if(!w){if(!el.paused)el.pause();VST.delete(el);if(el.currentTime>.05&&!el.seeking)el.currentTime=0;continue;}
    const st=VST.get(el);
    if(el.paused){if(phase&&Math.abs(el.currentTime-w.at)>.05)el.currentTime=w.at;VST.set(el,{off:el.currentTime-w.at,vel:w.vel,seq:++vSeq});el.playbackRate=w.vel;el.play().catch(()=>{});}
    else if(!st||st.vel!==w.vel){VST.set(el,{off:el.currentTime-w.at,vel:w.vel,seq:st?.seq||++vSeq});el.playbackRate=w.vel;}
    else if(phase)steerVideo(el,w,st);}}
function syncVideos(){wakeUsed();runVideos(S.t,S.playing,false);clearTimeout(parkT);parkT=setTimeout(parkVideos,1500);}
/* a show with 12 scenes has dozens of videos, and each open one holds a decoder and memory of the graphics card, even when it is not seen.
   Only WARM stay open: the ones of these layers, then the next scene, the previous one and so on. The rest close and open again when they are needed */
const WARM=16;let parkT=0;
const clipIds=ls=>(Array.isArray(ls)?ls:[]).flatMap(l=>[l?.p?.clip?.v,l?.p?.img?.v]).filter(Boolean);
function wakeVideo(b){if(b.kind!=='video'||!b.parked)return;b.parked=false;b.el.addEventListener('loadeddata',()=>{if(OUT)outSyncVideos();else{syncVideos();refresh();}},{once:true});b.el.src=b.url;}
function wakeUsed(){const ids=new Set(clipIds(S.layers));for(const b of BIN)if(b.parked&&ids.has(b.id))wakeVideo(b);}
function parkVideos(){if(SIMFIX)return;const open=BIN.filter(b=>b.kind==='video'&&!b.parked&&b.thumb&&b.url);if(open.length<=WARM&&!BIN.some(b=>b.parked))return;
  const now=new Set(clipIds(S.layers)),order=new Set(now),n=SCN.slots.length,c=SCN.cur>=0?SCN.cur:0;
  for(const d of [1,-1,2,-2,3])for(const id of clipIds(SCN.slots[((c+d)%n+n)%n]?.state.layers))order.add(id);
  if(SCN.cur<0)for(const id of clipIds(SCN.slots[0]?.state.layers))order.add(id);for(const b of BIN)order.add(b.id);
  let k=0;for(const id of order){const b=BIN.find(x=>x.id===id);if(!b||b.kind!=='video'||!b.url)continue;
    if(k<WARM||now.has(id)){k++;wakeVideo(b);}else if(!b.parked&&b.thumb){b.parked=true;b.el.onerror=null;b.el.pause();b.el.removeAttribute('src');b.el.load();VST.delete(b.el);const v=VTEX.get(b.el);if(v){gl?.deleteTexture(v.tex);VTEX.delete(b.el);}}}}
function buildBin(){
  if(OUT)return;if(OUTS.size||childWin)post({type:'bank',ids:BIN.map(b=>b.id)});
  const L=selLayer(),cur=L.type==='media'||L.type==='modelo'?L.p.clip.v:-1;
  $('#bin').innerHTML=BIN.map(b=>`<div class="clip${b.id===cur?' on':''}" data-id="${b.id}"><button class="use" aria-label="${L.type==='media'?'Usar':'Agregar como capa'} ${esc(b.name)}">${b.thumb?`<img src="${b.thumb}" alt="">`:''}</button><span class="k">${b.kind==='video'?'Video':b.kind==='model'?'3D':'Imagen'}</span><button class="x" aria-label="Quitar ${esc(b.name)} del banco">${IC.x}</button></div>`).join('')
   +(audioActive()?`<button class="music" id="musicTile" style="text-align:left"><span class="cap">${AUD.mode==='live'?(AUD.sys?'Audio de la compu':'Entrada en vivo'):'Track'}</span><b>${esc(AUD.mode==='live'?AUD.label:aname)}</b><div class="meter"><i id="meter"></i></div></button>`:'')
   +`<label class="load">Cargar archivos<input type="file" id="fileIn" multiple accept="image/*,video/*,audio/*,.obj,.mtl,.glb,.gltf,.stl"></label><form class="link" id="linkForm"><input type="url" id="linkIn" placeholder="Pegar enlace de Giphy" aria-label="Enlace de Giphy"><button class="btn" type="submit">Agregar</button></form>`
;
}
if(!OUT){
$('#bin').addEventListener('click',e=>{
  const tile=e.target.closest('.clip');if(!tile)return;const id=+tile.dataset.id;
  if(e.target.closest('.x')){const i=BIN.findIndex(b=>b.id===id),b=BIN[i];if(!b)return;
    const sc=SCN.slots.map((s,k)=>s&&clipIds(s.state.layers).includes(id)?k+1:0).filter(Boolean);if(sc.length){toast(`Ese archivo lo ${sc.length===1?'usa la escena':'usan las escenas'} ${sc.join(', ')}. Para quitarlo, primero sacalo de ahí.`);return;}
    dropMedia(b);BIN.splice(i,1);
    for(const L of S.layers)if((L.type==='media'||L.type==='modelo')&&L.p.clip.v===id)L.p.clip.v=0;saveBin();mediaTidy();}
  else if(BIN.find(b=>b.id===id)?.kind==='model'){const L=selLayer();if(L.type==='modelo'){L.p.clip.v=id;L.name=layerName('modelo',id);rigFresh(L);}else{const N=newLayer('modelo',{clip:id});rigFresh(N);placeNew([N]);S.tab='fuente';S.selU='modelo';buildCats();buildBrowser();setTimeout(()=>newToast([N]));}}
  else{const L=selLayer();if(L.type==='media'){L.p.clip.v=id;L.name=layerName('media',id);}else{const N=newLayer('media',{clip:id});placeNew([N]);S.tab='fuente';S.selU='media';buildCats();buildBrowser();setTimeout(()=>newToast([N]));}}
  buildBin();buildLayers();buildInsp();syncVideos();custom();refresh();
});
$('#bin').addEventListener('click',e=>{if(e.target.closest('#musicTile'))$('#sndBtn').click();});
$('#bin').addEventListener('submit',e=>{e.preventDefault();const v=$('#linkIn').value;if(v){addLink(v);$('#linkIn').value='';}});
document.addEventListener('paste',e=>{if(e.target.closest('input,textarea'))return;const tx=e.clipboardData?.getData('text');if(tx&&/^https?:\/\//.test(tx.trim())){e.preventDefault();addLink(tx);}});
$('#bin').addEventListener('change',e=>{if(e.target.id==='fileIn'&&e.target.files.length)addFiles([...e.target.files]);});
}
const mon=$('#monitor');let dragDepth=0;
const hasFiles=e=>[...(e.dataTransfer?.types||[])].includes('Files');
if(!OUT){
document.addEventListener('dragenter',e=>{if(hasFiles(e)){dragDepth++;mon.classList.add('over');}});
document.addEventListener('dragleave',e=>{if(hasFiles(e)){dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)mon.classList.remove('over');}});
document.addEventListener('dragover',e=>{if(hasFiles(e))e.preventDefault();});
document.addEventListener('drop',e=>{if(!hasFiles(e)){const u=e.dataTransfer?.getData('text/uri-list')||e.dataTransfer?.getData('text/plain');if(u&&/^https?:\/\//.test(u.trim())){e.preventDefault();mon.classList.remove('over');dragDepth=0;addLink(u.split('\n')[0]);}return;}e.preventDefault();dragDepth=0;mon.classList.remove('over');const fs=[...e.dataTransfer.files];const hp=grabHandles(e.dataTransfer);
  const go=()=>{if(RELINK.open){relinkFiles(fs);return;}const pj=fs.find(isProjectFile);if(pj){guard(()=>openProjectFile(pj));return;}addFiles(fs);};
  if(hp)hp.then(async hs=>{const dirs=(hs||[]).filter(h=>h&&h.kind==='directory');if(!dirs.length){pairHandles(fs,hs);go();return;}
    const list=[];for(const d of dirs)await walkDir(d,0,dirs.length>1?d.name+'/':'',list);if(RELINK.open){relinkFiles(list.map(x=>x.file));return;}
    if(list.some(x=>isProjJson(x.path)))guard(()=>openProjectList(list,dirs.length===1?dirs[0]:null));else addFiles(list.map(x=>x.file).filter(f=>/^(image|video|audio)\//.test(f.type)||isModelFile(f)));});else go();});
/* file handles: asked for during the drop (the browser only allows it then), matched to the files by name and size */
function grabHandles(dt){try{const its=[...dt.items].filter(i=>i.kind==='file');if(!its.length||typeof its[0].getAsFileSystemHandle!=='function')return null;
  return Promise.race([Promise.all(its.map(i=>i.getAsFileSystemHandle().catch(()=>null))),new Promise(r=>setTimeout(()=>r([]),1500))]);}catch(e){return null;}}
function pairHandles(fs,hs){const left=(hs||[]).filter(h=>h&&h.kind==='file');for(const f of fs){const i=left.findIndex(h=>h.name===f.name);if(i>=0){FH.set(f,left[i]);left.splice(i,1);}}}
/* the file buttons use the system picker when there is one, so the app gets a handle to each file too */
const PICK={fileIn:fs=>addFiles(fs),relinkIn:fs=>relinkFiles(fs),trackIn:fs=>fs[0]&&loadAudio(fs[0])};
const PICK_TYPES={image:['.png','.jpg','.jpeg','.gif','.webp','.avif','.svg'],video:['.mp4','.webm','.mov','.m4v','.mkv'],audio:['.mp3','.wav','.ogg','.oga','.m4a','.aac','.flac','.opus']};
if(!OUT&&typeof window.showOpenFilePicker==='function'&&window.self===window.top)document.addEventListener('click',e=>{
  const inp=e.target.matches?.('input[type=file]')?e.target:e.target.closest?.('label')?.querySelector('input[type=file]');if(!inp||!PICK[inp.id])return;
  if(inp.dataset.native){delete inp.dataset.native;return;}
  e.preventDefault();const acc=inp.accept||'',accept={};
  for(const k of ['image','video','audio'])if(acc.includes(k+'/'))accept[k+'/*']=PICK_TYPES[k];
  if(/\.obj/.test(acc))accept['application/octet-stream']=['.obj','.mtl','.glb','.gltf','.stl'];
  showOpenFilePicker({multiple:inp.multiple,...(Object.keys(accept).length?{types:[{description:inp.id==='trackIn'?'Audio':'Imágenes, videos y audio',accept}]}:{}),excludeAcceptAllOption:false}).then(async hs=>{const fs=[];for(const h of hs){try{const f=await h.getFile();FH.set(f,h);fs.push(f);}catch(err){}}if(fs.length)PICK[inp.id](fs);})
    .catch(err=>{if(err&&err.name!=='AbortError'){try{inp.dataset.native='1';inp.click();}catch(e2){}}});},true);
document.addEventListener('dragover',e=>{if([...(e.dataTransfer?.types||[])].includes('text/uri-list'))e.preventDefault();});
}

/* ================= parameter evaluation ================= */
const N=()=>Math.max(1,Math.round(S.dur*FPS));
function eachParam(fn){for(const L of [...S.layers,S.master]){if(L.p)for(const k in L.p)fn(L.p[k],L,L.type,k);for(const u in L.fx)for(const k in L.fx[u].p)fn(L.fx[u].p[k],L,u,k);}}
function resizeRec(){const n=N();eachParam(p=>{if(p.rec&&p.rec.length!==n){const r=new Array(n).fill(null);for(let i=0;i<n&&i<p.rec.length;i++)r[i]=p.rec[i];p.rec=r;}});}
function pv(P,k,t){
  const p=P[k],v=+p.v,a=p.a;if(!a||a.m==='Fijo')return v;
  const u=clamp(t/S.dur);
  switch(a.m){
    case 'Rampa':return v+((+a.to)-v)*(EASE[a.e]||easeOut)(u);
    case 'Onda':return v+(+a.amt)*Math.sin(TAU*Math.round(+a.c||1)*u);
    case 'Pulso':{const b=t*S.bpm/60,f=b-Math.floor(b);return v+(+a.amt)*Math.exp(-f*7);}
    case 'Audio':return v+(+a.amt)*envAt(t,a.band||'all');
    case 'Grabado':{if(!p.rec)return v;const n=p.rec.length,x=(((t%S.dur)+S.dur)%S.dur)*FPS,i=Math.floor(x)%n,j=(i+1)%n,f=x-Math.floor(x);const A=p.rec[i]??v,B=p.rec[j]??A;return A+(B-A)*f;}
  }
  return v;
}
function modRange(p){const a=p.a,v=+p.v;if(!a||a.m==='Fijo')return null;
  if(a.m==='Rampa')return [Math.min(v,+a.to),Math.max(v,+a.to)];
  if(a.m==='Onda')return [v-Math.abs(a.amt),v+Math.abs(a.amt)];
  if(a.m==='Grabado'){const r=(p.rec||[]).filter(x=>x!=null);return r.length?[Math.min(v,...r),Math.max(v,...r)]:[v,v];}
  return [Math.min(v,v+(+a.amt)),Math.max(v,v+(+a.amt))];}
function timeAt(fx,t){
  let tw=t;const T=fx.tiempo;
  if(T.on){const r=pv(T.p,'rampa',t),n=Math.max(1,Math.round(pv(T.p,'ciclos',t))),u=t/S.dur;tw=S.dur*(u-clamp(r)*Math.sin(TAU*n*u)/(TAU*n));}
  const step=T.on?({'12 fps':12,'8 fps':8,'6 fps':6}[T.p.cuadros.v]||0):0;
  return {tq:step?Math.floor(tw*step+1e-6)/step:tw,step};
}
const layerTime=(L,t)=>{const M=timeAt(S.master.fx,t);return L.type==='master'?M:timeAt(L.fx,M.tq);};

/* ================= 2D sources ================= */
const comp=document.createElement('canvas'),ctx=comp.getContext('2d');
let W=1080,H=1920;
const sv=(P,k)=>P[k].v;
/* Fondo Patrón: el logo xekuoia, un texto o una imagen repetidos en grilla alternada sobre la base */
const WORDMARK=["M759 131.25C754.029 131.25 750 127.221 750 122.25V112.5V102.75C750 97.7794 745.971 93.75 741 93.75H731.25H712.5H702.75C697.779 93.75 693.75 97.7794 693.75 102.75V112.5V122.25C693.75 127.221 689.721 131.25 684.75 131.25H684C679.029 131.25 675 127.221 675 122.25V112.5V93.75V75V56.25V37.5V27.75C675 22.7794 679.029 18.75 684 18.75H684.75C689.721 18.75 693.75 22.7794 693.75 27.75V37.5V56.25V66C693.75 70.9706 697.779 75 702.75 75H712.5H731.25H741C745.971 75 750 70.9706 750 66V56.25V37.5V27.75C750 22.7794 754.029 18.75 759 18.75H759.75C764.721 18.75 768.75 22.7794 768.75 27.75V37.5V56.25V75V93.75V112.5V122.25C768.75 127.221 764.721 131.25 759.75 131.25H759ZM750 9.75C750 14.7206 745.971 18.75 741 18.75H731.25H712.5H702.75C697.779 18.75 693.75 14.7206 693.75 9.75V9C693.75 4.02944 697.779 0 702.75 0H712.5H731.25H741C745.971 0 750 4.02944 750 9V9.75Z", "M637.5 112.5H647.25C652.221 112.5 656.25 116.529 656.25 121.5V122.25C656.25 127.221 652.221 131.25 647.25 131.25H637.5H618.75H600H581.25H571.5C566.529 131.25 562.5 127.221 562.5 122.25V121.5C562.5 116.529 566.529 112.5 571.5 112.5H581.25H591C595.971 112.5 600 108.471 600 103.5V93.75V75V56.25V37.5V27.75C600 22.7794 595.971 18.75 591 18.75H581.25H571.5C566.529 18.75 562.5 14.7206 562.5 9.75V9C562.5 4.02944 566.529 0 571.5 0H581.25H600H618.75H637.5H647.25C652.221 0 656.25 4.02944 656.25 9V9.75C656.25 14.7206 652.221 18.75 647.25 18.75H637.5H627.75C622.779 18.75 618.75 22.7794 618.75 27.75V37.5V56.25V75V93.75V103.5C618.75 108.471 622.779 112.5 627.75 112.5H637.5Z", "M506.25 112.5H516C520.971 112.5 525 116.529 525 121.5V122.25C525 127.221 520.971 131.25 516 131.25H506.25H487.5H477.75C472.779 131.25 468.75 127.221 468.75 122.25V121.5C468.75 116.529 472.779 112.5 477.75 112.5H487.5H506.25ZM534 112.5C529.029 112.5 525 108.471 525 103.5V93.75V75V56.25V37.5V27.75C525 22.7794 529.029 18.75 534 18.75H534.75C539.721 18.75 543.75 22.7794 543.75 27.75V37.5V56.25V75V93.75V103.5C543.75 108.471 539.721 112.5 534.75 112.5H534ZM468.75 103.5C468.75 108.471 464.721 112.5 459.75 112.5H459C454.029 112.5 450 108.471 450 103.5V93.75V75V56.25V37.5V27.75C450 22.7794 454.029 18.75 459 18.75H459.75C464.721 18.75 468.75 22.7794 468.75 27.75V37.5V56.25V75V93.75V103.5ZM525 9.75C525 14.7206 520.971 18.75 516 18.75H506.25H487.5H477.75C472.779 18.75 468.75 14.7206 468.75 9.75V9C468.75 4.02944 472.779 0 477.75 0H487.5H506.25H516C520.971 0 525 4.02944 525 9V9.75Z", "M393.75 112.5H403.5C408.471 112.5 412.5 116.529 412.5 121.5V122.25C412.5 127.221 408.471 131.25 403.5 131.25H393.75H375H365.25C360.279 131.25 356.25 127.221 356.25 122.25V121.5C356.25 116.529 360.279 112.5 365.25 112.5H375H393.75ZM421.5 112.5C416.529 112.5 412.5 108.471 412.5 103.5V93.75V75V56.25V37.5V18.75V9C412.5 4.02944 416.529 0 421.5 0H422.25C427.221 0 431.25 4.02944 431.25 9V18.75V37.5V56.25V75V93.75V103.5C431.25 108.471 427.221 112.5 422.25 112.5H421.5ZM356.25 103.5C356.25 108.471 352.221 112.5 347.25 112.5H346.5C341.529 112.5 337.5 108.471 337.5 103.5V93.75V75V56.25V37.5V18.75V9C337.5 4.02944 341.529 0 346.5 0H347.25C352.221 0 356.25 4.02944 356.25 9V18.75V37.5V56.25V75V93.75V103.5Z", "M309 131.25C304.029 131.25 300 127.221 300 122.25V121.5C300 116.529 304.029 112.5 309 112.5H309.75C314.721 112.5 318.75 116.529 318.75 121.5V122.25C318.75 127.221 314.721 131.25 309.75 131.25H309ZM234 131.25C229.029 131.25 225 127.221 225 122.25V112.5V93.75V75V56.25V37.5V18.75V9C225 4.02944 229.029 0 234 0H234.75C239.721 0 243.75 4.02944 243.75 9V18.75V37.5V47.25C243.75 52.2206 247.779 56.25 252.75 56.25H253.5C258.471 56.25 262.5 60.2794 262.5 65.25V66C262.5 70.9706 266.529 75 271.5 75H272.25C277.221 75 281.25 79.0294 281.25 84V84.75C281.25 89.7206 285.279 93.75 290.25 93.75H291C295.971 93.75 300 97.7794 300 102.75V103.5C300 108.471 295.971 112.5 291 112.5H290.25C285.279 112.5 281.25 108.471 281.25 103.5V102.75C281.25 97.7794 277.221 93.75 272.25 93.75H271.5C266.529 93.75 262.5 89.7206 262.5 84.75V84C262.5 79.0294 258.471 75 253.5 75H252.75C247.779 75 243.75 79.0294 243.75 84V93.75V112.5V122.25C243.75 127.221 239.721 131.25 234.75 131.25H234ZM271.5 56.25C266.529 56.25 262.5 52.2206 262.5 47.25V46.5C262.5 41.5294 266.529 37.5 271.5 37.5H272.25C277.221 37.5 281.25 41.5294 281.25 46.5V47.25C281.25 52.2206 277.221 56.25 272.25 56.25H271.5ZM290.25 37.5C285.279 37.5 281.25 33.4706 281.25 28.5V27.75C281.25 22.7794 285.279 18.75 290.25 18.75H291C295.971 18.75 300 22.7794 300 27.75V28.5C300 33.4706 295.971 37.5 291 37.5H290.25ZM309 18.75C304.029 18.75 300 14.7206 300 9.75V9C300 4.02944 304.029 0 309 0H309.75C314.721 0 318.75 4.02944 318.75 9V9.75C318.75 14.7206 314.721 18.75 309.75 18.75H309Z", "M187.5 112.5H197.25C202.221 112.5 206.25 116.529 206.25 121.5V122.25C206.25 127.221 202.221 131.25 197.25 131.25H187.5H168.75H150H131.25H121.5C116.529 131.25 112.5 127.221 112.5 122.25V112.5V93.75V75V56.25V37.5V18.75V9C112.5 4.02944 116.529 0 121.5 0H131.25H150H168.75H187.5H197.25C202.221 0 206.25 4.02944 206.25 9V9.75C206.25 14.7206 202.221 18.75 197.25 18.75H187.5H168.75H150H140.25C135.279 18.75 131.25 22.7794 131.25 27.75V37.5V47.25C131.25 52.2206 135.279 56.25 140.25 56.25H150H168.75H178.5C183.471 56.25 187.5 60.2794 187.5 65.25V66C187.5 70.9706 183.471 75 178.5 75H168.75H150H140.25C135.279 75 131.25 79.0294 131.25 84V93.75V103.5C131.25 108.471 135.279 112.5 140.25 112.5H150H168.75H187.5Z", "M84 131.25C79.0294 131.25 75 127.221 75 122.25V112.5V102.75C75 97.7794 79.0294 93.75 84 93.75H84.75C89.7206 93.75 93.75 97.7794 93.75 102.75V112.5V122.25C93.75 127.221 89.7206 131.25 84.75 131.25H84ZM9 131.25C4.02944 131.25 0 127.221 0 122.25V112.5V102.75C0 97.7794 4.02944 93.75 9 93.75H9.75C14.7206 93.75 18.75 97.7794 18.75 102.75V112.5V122.25C18.75 127.221 14.7206 131.25 9.75 131.25H9ZM75 84.75C75 89.7206 70.9706 93.75 66 93.75H65.25C60.2794 93.75 56.25 89.7206 56.25 84.75V84C56.25 79.0294 60.2794 75 65.25 75H66C70.9706 75 75 79.0294 75 84V84.75ZM27.75 93.75C22.7794 93.75 18.75 89.7206 18.75 84.75V84C18.75 79.0294 22.7794 75 27.75 75H28.5C33.4706 75 37.5 79.0294 37.5 84V84.75C37.5 89.7206 33.4706 93.75 28.5 93.75H27.75ZM46.5 75C41.5294 75 37.5 70.9706 37.5 66V65.25C37.5 60.2794 41.5294 56.25 46.5 56.25H47.25C52.2206 56.25 56.25 60.2794 56.25 65.25V66C56.25 70.9706 52.2206 75 47.25 75H46.5ZM65.25 56.25C60.2794 56.25 56.25 52.2206 56.25 47.25V46.5C56.25 41.5294 60.2794 37.5 65.25 37.5H66C70.9706 37.5 75 41.5294 75 46.5V47.25C75 52.2206 70.9706 56.25 66 56.25H65.25ZM37.5 47.25C37.5 52.2206 33.4706 56.25 28.5 56.25H27.75C22.7794 56.25 18.75 52.2206 18.75 47.25V46.5C18.75 41.5294 22.7794 37.5 27.75 37.5H28.5C33.4706 37.5 37.5 41.5294 37.5 46.5V47.25ZM84 37.5C79.0294 37.5 75 33.4706 75 28.5V18.75V9C75 4.02944 79.0294 0 84 0H84.75C89.7206 0 93.75 4.02944 93.75 9V18.75V28.5C93.75 33.4706 89.7206 37.5 84.75 37.5H84ZM18.75 28.5C18.75 33.4706 14.7206 37.5 9.75 37.5H9C4.02944 37.5 0 33.4706 0 28.5V18.75V9C0 4.02944 4.02944 0 9 0H9.75C14.7206 0 18.75 4.02944 18.75 9V18.75V28.5Z"];let WMP=null,PTILE=null,PTKEY='';
function patronStamp(P,h){
  const m=P.marca.v,cv=document.createElement('canvas'),x=cv.getContext('2d');
  if(m==='Imagen'){const it=BIN.find(b=>b.id===P.img.v&&b.kind!=='model');const el=it&&it.kind!=='video'?tinted(it,P.pcol.v):null;if(!el)return null;
    const w=el.naturalWidth||el.width,hh=el.naturalHeight||el.height;if(!w||!hh)return null;const k=Math.min(h*1.6/hh,h*5/w);cv.width=Math.max(1,Math.ceil(w*k));cv.height=Math.max(1,Math.ceil(hh*k));x.drawImage(el,0,0,cv.width,cv.height);return cv;}
  if(m==='Texto'){const s=(P.txt.v||'').replace(/\s+/g,' ').trim().slice(0,60);if(!s)return null;const f=`600 ${h}px "Space Grotesk", sans-serif`;x.font=f;const w=Math.ceil(x.measureText(s).width)+2;
    cv.width=Math.max(1,w);cv.height=Math.ceil(h*1.3);x.font=f;x.fillStyle=P.pcol.v;x.textBaseline='middle';x.fillText(s,1,cv.height/2);return cv;}
  if(!WMP)WMP=WORDMARK.map(d=>new Path2D(d));const k=h/131.25;cv.width=Math.ceil(768.75*k)+2;cv.height=h+2;x.translate(1,1);x.scale(k,k);x.fillStyle=P.pcol.v;WMP.forEach(p=>x.fill(p));return cv;}
function fondoPatron(c,P,t){
  const M=Math.min(W,H)/1080,op=pv(P,'popac',t);if(op<=.001)return;
  const h=Math.max(6,Math.round(34*pv(P,'tam',t)*M)),sp=pv(P,'pesp',t),it=P.marca.v==='Imagen'?BIN.find(b=>b.id===P.img.v):null;
  const key=[P.marca.v,P.txt.v,P.img.v,it&&it.el?(it.el.naturalWidth||0):0,P.pcol.v,h,sp.toFixed(2),document.fonts.status].join('|');
  if(key!==PTKEY){PTKEY=key;PTILE=null;const st=patronStamp(P,h);
    if(st){const gx=h*1.6*sp,gy=h*1.5*sp,cw=Math.ceil(st.width+gx),ch=Math.ceil(st.height+gy),tl=document.createElement('canvas');tl.width=cw;tl.height=ch*2;const x=tl.getContext('2d');
      x.drawImage(st,(cw-st.width)/2,(ch-st.height)/2);[-cw/2,cw/2].forEach(o=>x.drawImage(st,(cw-st.width)/2+o,ch+(ch-st.height)/2));PTILE={cv:tl,cw,ch:ch*2};}}
  if(!PTILE)return;const pat=c.createPattern(PTILE.cv,'repeat');if(!pat)return;
  /* se corre en diagonal una cantidad entera de baldosas por loop, así el loop no salta */
  const u=t/S.dur,n=Math.round(pv(P,'mov',t)*2);
  pat.setTransform(new DOMMatrix().translateSelf(W/2,H/2).rotateSelf(pv(P,'pgiro',t)).translateSelf(-PTILE.cw/2+u*n*PTILE.cw,-PTILE.ch/2+u*n*PTILE.ch));
  c.save();c.globalAlpha=op;c.fillStyle=pat;c.fillRect(0,0,W,H);c.restore();}
function blob(c,cx,cy,r,lob,ph,seed){c.beginPath();for(let i=0;i<=72;i++){const th=i/72*TAU,rr=r*(1+lob*.16*Math.sin(3*th+seed+ph)+lob*.09*Math.sin(5*th-seed*1.7-ph*2));const x=cx+Math.cos(th)*rr,y=cy+Math.sin(th)*rr;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();}
const DRAW={
 fondo(c,P,t){
  const u=t/S.dur,st=P.estilo.v,cols=['c1','c2','c3','c4'].map(k=>P[k].v),M=Math.min(W,H)/1080;
  c.fillStyle=cols[0];c.fillRect(0,0,W,H);if(st==='Sólido')return;
  if(st==='Patrón'){fondoPatron(c,P,t);return;}
  if(st==='Degradé'){const a=pv(P,'ang',t)*Math.PI/180,R=Math.hypot(W,H)/2,dx=Math.cos(a)*R,dy=Math.sin(a)*R,g=c.createLinearGradient(W/2-dx,H/2-dy,W/2+dx,H/2+dy);g.addColorStop(0,cols[0]);g.addColorStop(.55,cols[1]);g.addColorStop(1,cols[2]);c.fillStyle=g;c.fillRect(0,0,W,H);return;}
  const tam=pv(P,'tam',t),mov=pv(P,'mov',t),lob=pv(P,'lob',t);
  [[cols[1],.25,.28,1,2,0],[cols[2],.8,.55,2,1,.33],[cols[3],.35,.85,1,1,.66],[cols[1],.78,.12,1,3,.5]].forEach(([col,px,py,kx,ky,ph],i)=>{
    const cx=px*W+Math.cos(TAU*(kx*u+ph))*W*.24*mov,cy=py*H+Math.sin(TAU*(ky*u+ph))*H*.2*mov,r=(i===3?260:430)*tam*M*(W>H?1.25:1);
    if(st==='Manchas'){const g=c.createRadialGradient(cx,cy,0,cx,cy,r*1.5);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,W,H);}
    else{c.fillStyle=col;blob(c,cx,cy,r,lob*2.2,TAU*u*(i%2?1:-1),i*1.9);}});
 },
 media(c,P,t,L){
  const it=clipOf(L);if(!it)return;const el=it.el,w=it.kind==='video'?el.videoWidth:el.naturalWidth,h=it.kind==='video'?el.videoHeight:el.naturalHeight;if(!w||!h)return;
  const k=(P.ajuste.v==='Contener'?Math.min:Math.max)(W/w,H/h)*pv(P,'esc',t);
  c.save();c.translate(W/2+pv(P,'x',t)*W/2,H/2+pv(P,'y',t)*H/2);c.rotate(pv(P,'rot',t)*Math.PI/180);c.drawImage(el,-w*k/2,-h*k/2,w*k,h*k);c.restore();
 },
 dibujo(c,P,t,L){drawLayer(c,P,t,L);},
 nodos(c,P,t,L){nodesLayer(c,P,t,L);},
 fluido(c,P,t,L){fluidoLayer(c,P,t,L);},geo(c,P,t,L){geoLayer(c,P,t,L);},orbe(c,P,t,L){orbeLayer(c,P,t,L);},
 modelo(c,P,t,L){const it=BIN.find(b=>b.id===P.clip.v&&b.kind==='model');if(!it||!it.mesh)return;const cv=R3.draw(it.mesh,W,H,{...modelOpts(P,t),pose:rigPose(it.mesh,L,P,t)});if(cv)c.drawImage(cv,0,0,W,H);},
 trama(c,P,t,L){
  const form=P.forma.v;if(TR_TEX.includes(form)){tramaTex(c,P,t,L);return;}
  const n=Math.round(pv(P,'n',t)),cell=W/n,hex=form==='Hexágonos',dy=hex?cell*.866:cell,rows=Math.ceil(H/dy)+1,u=t/S.dur,tam=pv(P,'tam',t),ola=pv(P,'ola',t),desf=pv(P,'desf',t),rot=pv(P,'rot',t)*Math.PI/180;
  const it=BIN.find(b=>b.id===P.img.v),useMap=it&&P.mapa.v!=='No',map=useMap?imageMap(it,n,rows,cell,P.mapa.v==='Forma invertida'):null;
  const stamp=form==='Imagen'?(it?(P.tenir.v==='Sí'?tinted(it,P.color.v):it.el):null):null;if(form==='Imagen'&&!stamp)return;
  c.save();c.fillStyle=c.strokeStyle=P.color.v;c.lineCap='round';c.lineJoin='round';
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){let s=tam*(1-ola*.5+ola*.5*Math.sin(TAU*(u+(i+j)*desf*.15)));if(map)s*=map[j*n+i];if(s<=.5)continue;
    c.save();c.translate((i+.5+(hex&&j%2?.5:0))*cell,(j+.5)*dy);c.rotate(rot);
    if(stamp){const sw=stamp.videoWidth||stamp.naturalWidth||stamp.width,sh=stamp.videoHeight||stamp.naturalHeight||stamp.height;if(sw&&sh){const k=s/Math.max(sw,sh);c.drawImage(stamp,-sw*k/2,-sh*k/2,sw*k,sh*k);}}
    else tramaShape(c,form,s,cell,i,j);
    c.restore();}
  c.restore();
 },
 audio(c,P,t){
  const st=P.estilo.v,sens=pv(P,'sens',t),alto=pv(P,'alto',t),gr=pv(P,'grosor',t),M=Math.min(W,H),mirror=P.espejo.v==='Sí';
  c.save();c.translate(W/2+pv(P,'x',t)*W/2,H/2+pv(P,'y',t)*H/2);c.rotate(pv(P,'rot',t)*Math.PI/180);const s=pv(P,'esc',t);c.scale(s,s);
  c.lineCap='round';c.lineJoin='round';
  if(st==='Onda'){const wv=waveAt(t),w=W*.86,amp=alto*H*.4*sens;const g=c.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,P.color.v);g.addColorStop(1,P.color2.v);
    c.strokeStyle=g;c.lineWidth=Math.max(1,gr*.5);c.beginPath();for(let i=0;i<wv.length;i++){const x=-w/2+i/(wv.length-1)*w,y=clamp(wv[i]*sens*1.6,-1,1)*amp;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();c.restore();return;}
  const sp=specAt(t),n=Math.round(pv(P,'n',t)),val=i=>{const f=i/(Math.max(1,n-1))*(sp.length-1),a=Math.floor(f),b=Math.min(sp.length-1,a+1);return clamp((sp[a]+(sp[b]-sp[a])*(f-a))*sens*.8);};
  if(st==='Círculo'){const r=M*.2,len=M*.36*alto;c.lineWidth=Math.max(1,Math.min(gr,TAU*r/n*.7));
    for(let i=0;i<n;i++){const v=val(mirror?(i<n/2?i*2:(n-1-i)*2):i),a=i/n*TAU-Math.PI/2,l=4+v*len,col=i%2?P.color2.v:P.color.v;
      c.strokeStyle=v>.5?P.color2.v:P.color.v;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+l),Math.sin(a)*(r+l));c.stroke();}
    c.restore();return;}
  const w=W*.86,bw=w/n,hmax=H*.5*alto;const g=c.createLinearGradient(0,-hmax,0,hmax);g.addColorStop(0,P.color2.v);g.addColorStop(.5,P.color.v);g.addColorStop(1,P.color2.v);
  c.fillStyle=g;const th=Math.max(1,Math.min(gr,bw*.85));
  for(let i=0;i<n;i++){const v=val(i),h=Math.max(th,v*hmax),x=-w/2+(i+.5)*bw;const y0=mirror?-h:-h,hh=mirror?h*2:h;c.beginPath();c.roundRect(x-th/2,mirror?y0:-h,th,mirror?hh:h,th/2);c.fill();}
  c.restore();
 },
 letra(c,P,t){
  const raw=String(P.txt.v||'').trim();if(!raw)return;
  const font=P.fuente.v,size=pv(P,'tam',t),mode=P.modo.v;
  c.save();c.translate(W/2+pv(P,'x',t)*W/2,H/2+pv(P,'y',t)*H/2);c.rotate(pv(P,'rot',t)*Math.PI/180);const s=pv(P,'esc',t);c.scale(s,s);
  c.font=`${FONTS[font]||400} ${size}px "${font}"`;c.textBaseline='middle';c.textAlign='left';c.letterSpacing=(pv(P,'track',t)*size).toFixed(1)+'px';
  const sh=pv(P,'sombra',t),col=P.color.v,cs=P.cs.v;
  const put=(str,x,y)=>{if(sh>0){c.fillStyle=cs;c.fillText(str,x+sh,y+sh);}c.fillStyle=col;c.fillText(str,x,y);};
  const per=Math.max(.05,pv(P,'ppb',t))*60/S.bpm;
  const enter=(local,draw)=>{const e=easeOut(clamp(local/.24));c.save();c.globalAlpha*=e;c.translate(0,(1-e)*size*.12);const k=.9+.1*e;c.scale(k,k);draw();c.restore();};
  if(mode==='Palabra por palabra'){const words=raw.split(/\s+/),n=Math.floor(t/per),w=words[n%words.length],ww=c.measureText(w).width;enter(t-n*per,()=>put(w,-ww/2,0));}
  else{const lh=size*1.04,maxW=W*.84,space=c.measureText(' ').width,lines=[];let idx=0;
    raw.split('\n').forEach(para=>{let line=[],lw=0;para.split(/\s+/).filter(Boolean).forEach(w=>{const ww=c.measureText(w).width;if(line.length&&lw+space+ww>maxW){lines.push({ws:line,w:lw});line=[];lw=0;}line.push({w,ww,i:idx++});lw+=(line.length>1?space:0)+ww;});if(line.length)lines.push({ws:line,w:lw});});
    const steps=idx+2,n=Math.floor(t/per),cur=n%steps,local=t-n*per,y0=-(lines.length-1)*lh/2;
    lines.forEach((ln,li)=>{let x=-ln.w/2;const y=y0+li*lh;ln.ws.forEach(o=>{const xx=x;
      if(mode==='Todo junto')enter(t,()=>put(o.w,xx,y));else if(o.i<cur)put(o.w,xx,y);else if(o.i===cur)enter(local,()=>put(o.w,xx,y));x+=o.ww+space;});});}
  c.restore();
 }
};

/* image helpers for Trama */
const MAPC=document.createElement('canvas'),MAPX=MAPC.getContext('2d',{willReadFrequently:true});const MAPCACHE=new Map(),TINT=new Map();
function imageMap(it,n,rows,cell,inv){
  const key=it.id+':'+n+':'+rows+':'+W+':'+H+':'+inv;if(it.kind==='image'&&MAPCACHE.has(key))return MAPCACHE.get(key);
  const el=it.el,w=it.kind==='video'?el.videoWidth:el.naturalWidth,h=it.kind==='video'?el.videoHeight:el.naturalHeight,out=new Float32Array(n*rows);if(!w||!h)return out;
  MAPC.width=n;MAPC.height=rows;MAPX.clearRect(0,0,n,rows);const gw=W*.9,gh=H*.9,k=Math.min(gw/w,gh/h),dw=w*k/cell,dh=h*k/cell;
  MAPX.drawImage(el,(n-dw)/2,(H/cell-dh)/2,dw,dh);let d;try{d=MAPX.getImageData(0,0,n,rows).data;}catch(e){return out.fill(1);}
  let alpha=false;for(let i=3;i<d.length;i+=4)if(d[i]<250&&d[i]>0){alpha=true;break;}if(!alpha){for(let i=3;i<d.length;i+=4)if(d[i]===0){alpha=true;break;}}
  for(let i=0;i<n*rows;i++){const r=d[i*4]/255,g=d[i*4+1]/255,b=d[i*4+2]/255,a=d[i*4+3]/255,l=.299*r+.587*g+.114*b;let f=alpha?a:a*(1-l);out[i]=inv?1-f:f;}
  if(it.kind==='image'){if(MAPCACHE.size>40)MAPCACHE.clear();MAPCACHE.set(key,out);}return out;}
function tinted(it,color){if(it.kind==='video')return it.el;const key=it.id+color;if(TINT.has(key))return TINT.get(key);const el=it.el,w=el.naturalWidth,h=el.naturalHeight;if(!w||!h)return null;
  const k=Math.min(1,512/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');g.drawImage(el,0,0,c.width,c.height);
  g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,c.width,c.height);if(TINT.size>60)TINT.clear();TINT.set(key,c);return c;}

/* one cell of a Trama shape, centred on 0,0; s is the size, cell the grid step */
const trHash=(i,j)=>{const x=Math.sin(i*12.9898+j*78.233+.5)*43758.5453;return x-Math.floor(x);};
function tramaShape(c,form,s,cell,i,j){const r=s/2;
  if(form==='Círculos'){c.beginPath();c.arc(0,0,r,0,TAU);c.fill();}
  else if(form==='Anillos'){c.lineWidth=Math.max(1.5,s*.14);c.beginPath();c.arc(0,0,Math.max(.5,r-c.lineWidth/2),0,TAU);c.stroke();}
  else if(form==='Cuadrados'){c.fillRect(-r*.86,-r*.86,r*1.72,r*1.72);}
  else if(form==='Rombos'){c.beginPath();c.moveTo(0,-r);c.lineTo(r,0);c.lineTo(0,r);c.lineTo(-r,0);c.closePath();c.fill();}
  else if(form==='Triángulos'){const f=(i+j)%2?-1:1;c.beginPath();c.moveTo(0,-r*f);c.lineTo(r*.94,r*.6*f);c.lineTo(-r*.94,r*.6*f);c.closePath();c.fill();}
  else if(form==='Hexágonos'){c.beginPath();for(let k=0;k<6;k++){const a=TAU*k/6+Math.PI/6;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();}
  else if(form==='Estrellas'){c.beginPath();for(let k=0;k<10;k++){const a=TAU*k/10-Math.PI/2,q=k%2?r*.42:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.closePath();c.fill();}
  else if(form==='Cruces'){c.lineWidth=Math.max(2,s*.16);c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke();}
  else if(form==='Líneas'){c.lineWidth=Math.max(2,s*.12);c.beginPath();c.moveTo(-cell*.45,0);c.lineTo(cell*.45,0);c.stroke();}
  else if(form==='Zigzag'){c.lineWidth=Math.max(2,s*.1);c.beginPath();c.moveTo(-cell/2,cell*.18);c.lineTo(0,-cell*.18);c.lineTo(cell/2,cell*.18);c.stroke();}
  else if(form==='Arcos'){const h=cell/2;c.lineWidth=Math.max(2,s*.12);c.lineCap='butt';if(trHash(i,j)>.5)c.scale(-1,1);c.beginPath();c.arc(-h,-h,h,0,Math.PI/2);c.stroke();c.beginPath();c.arc(h,h,h,Math.PI,Math.PI*1.5);c.stroke();c.lineCap='round';}
  else if(form==='Diagonales'){const h=cell/2;c.lineWidth=Math.max(2,s*.12);c.lineCap='square';if(trHash(i,j)>.5)c.scale(-1,1);c.beginPath();c.moveTo(-h,-h);c.lineTo(h,h);c.stroke();c.lineCap='round';}
}
/* procedural textures: one shader, the mode picks the texture. Seamless in the loop: motion goes around a circle in time */
const TRTEX_FS=`uniform vec2 res; uniform float sc,fill,rot,ph,ola,desf,mode,tick; uniform vec3 col;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s/.97;}
float ridge(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){float r=1.-abs(2.*vn(p)-1.);s+=a*r*r;p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s/.97;}
vec2 cpt(vec2 g){vec2 r=h2(g);return .5+(r-.5)*(1.-.5*ola)+.25*ola*vec2(sin(ph+6.2832*r.y),cos(ph+6.2832*r.x));}
/* x: distance to the nearest point, y: distance to the cell edge, z: half the distance to the closest neighbour, w: cell id */
vec4 voro(vec2 p,bool edge){vec2 n=floor(p),f=fract(p),mg,mr;float md=8.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+cpt(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
  float me=8.,mn=8.;if(!edge)return vec4(sqrt(md),me,mn,h1(n+mg));
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+cpt(n+g)-f;vec2 dd=r-mr;float l2=dot(dd,dd);if(l2>1e-5){me=min(me,dot(.5*(mr+r),dd/sqrt(l2)));mn=min(mn,sqrt(l2));}}
  return vec4(sqrt(md),me,mn*.5,h1(n+mg));}
float magic(vec2 q,float z,float d){float x=sin((q.x+q.y+z)*5.),y=cos((-q.x+q.y-z)*5.),w=-cos((-q.x-q.y+z)*5.);
  x*=d;y*=d;w*=d;y=-cos(x-y+w);y*=d;x=cos(x-y-w);x*=d;w=sin(-x-y-w);w*=d;x=-cos(-x+y-w);x*=d;d*=2.;x/=d;y/=d;w/=d;return clamp(dot(vec3(.5-x,.5-y,.5-w),vec3(.333)),0.,1.);}
void main(){
  float asp=res.x/res.y,px=sc/res.x,aa=px*1.5; vec2 p=(uv-.5)*vec2(asp,1.)*sc/asp; float cs=cos(rot),sn=sin(rot); p=mat2(cs,sn,-sn,cs)*p;
  vec2 m=vec2(cos(ph),sin(ph))*ola*.6;
  if(desf>0.){vec2 dq=p*.35; p+=(vec2(fbm(dq+3.1+m*.5),fbm(dq+7.7-m*.5))-.5)*desf*2.2;}
  float th=clamp(fill*1.5,.02,.98),w=clamp(fill,.02,1.5)*.25,a=0.;int md=int(mode+.5);
  if(md<=3){vec4 v=voro(p,md>0);
    if(md==0)a=smoothstep(0.,.35+fill,v.x);
    else if(md==1)a=(.25+.75*v.w)*smoothstep(w*.35,w*.35+aa,v.y);
    else if(md==2)a=1.-smoothstep(w*.5,w*.5+aa,v.y);
    else{float r=v.z*clamp(.35+fill*2.,.1,1.);a=1.-smoothstep(r-aa,r,v.x);}}
  else if(md==4){float v=fbm(p*.6+m);float k=.04+.45*clamp(fill,0.,1.);a=smoothstep(.5-k,.5+k,v);}
  else if(md==5){float v=ridge(p*.5+m);a=pow(clamp(v*1.35,0.,1.),mix(5.,1.,clamp(fill*2.,0.,1.)));}
  else if(md==6){float v=abs(sin(p.x*1.2+fbm(p*.45+m)*6.));a=1.-smoothstep(0.,th*.5+.03,v);a+=.25*smoothstep(.6,.1,v)*fbm(p*2.+m);}
  else if(md==7){float v=fract(length(p)*1.3+fbm(p*.35+m*.5)*1.4-ph/6.2832*floor(ola*3.+.5));a=smoothstep(1.-th,1.,v)+smoothstep(.06,0.,v)*.8;}
  else if(md==8){float v=.5+.5*cos(6.2832*(p.x-ph/6.2832*floor(ola*4.+.5)));a=smoothstep(1.-th-aa*6.,1.-th+aa*6.,v);}
  else if(md==9){a=smoothstep(.15,.85,magic(p*.18,sin(ph)*ola*.5,1.+fill*5.));}
  else if(md==10){vec2 b=p*vec2(1.,2.);float row=floor(b.y);b.x+=mod(row,2.)*.5+ph/6.2832*floor(ola*2.+.5)*(mod(row,2.)*2.-1.);vec2 f=fract(b),g=min(f,1.-f)*vec2(1.,.5);float e=min(g.x,g.y);
    a=(.55+.45*h1(floor(b)))*smoothstep(w*.4,w*.4+aa,e);}
  else if(md==11){vec2 q=p+m*.8;float sx=clamp((abs(fract(q.x)-.5)-.25)/aa+.5,0.,1.),sy=clamp((abs(fract(q.y)-.5)-.25)/aa+.5,0.,1.);a=sx+sy-2.*sx*sy;}
  else if(md==12){vec2 n0=floor(p),f=fract(p);float g=0.,fr=1.5+fill*5.;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)for(int k=0;k<2;k++){vec2 cc=n0+vec2(i,j)+float(k)*.37,r=h2(cc),d=vec2(i,j)+r-f;float ang=(r.x-.5)*desf*3.;vec2 dir=vec2(cos(ang),sin(ang));
      g+=exp(-3.1416*dot(d,d)*2.)*cos(6.2832*fr*dot(d,dir)+r.y*6.2832+ph*floor(ola*2.+.5));}
    a=smoothstep(-.6,.6,g);}
  else{float ps=1.+fill*10.;a=step(.5,h1(floor(uv*res/ps)+tick*13.17));}
  a=clamp(a,0.,1.);o=vec4(col*a,a);}`;
const TRMASK=new Map();
/* mask for "Dibujar con imagen" on textures: the image's alpha, or its dark parts when it has no transparency */
function tramaMask(it){const el=it.el,w=it.kind==='video'?el.videoWidth:el.naturalWidth,h=it.kind==='video'?el.videoHeight:el.naturalHeight;if(!w||!h)return null;
  if(it.kind==='image'&&TRMASK.has(it.id))return TRMASK.get(it.id);
  const k=Math.min(1,(it.kind==='video'?256:512)/Math.max(w,h)),cv=it.kind==='video'&&tramaMask.v?tramaMask.v:document.createElement('canvas');cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));
  const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(el,0,0,cv.width,cv.height);let im;try{im=g.getImageData(0,0,cv.width,cv.height);}catch(e){return null;}
  const d=im.data;let alpha=false;for(let i=3;i<d.length;i+=4)if(d[i]<250){alpha=true;break;}
  for(let i=0;i<d.length;i+=4){const l=(.299*d[i]+.587*d[i+1]+.114*d[i+2])/255;d[i+3]=alpha?d[i+3]:Math.round(255*(1-l));d[i]=d[i+1]=d[i+2]=255;}g.putImageData(im,0,0);
  if(it.kind==='video')tramaMask.v=cv;else{if(TRMASK.size>20)TRMASK.clear();TRMASK.set(it.id,cv);}return cv;}
function tramaTexRun(P,t,w,h){const A=AUX,pr=auxProg('trtex',TRTEX_FS);if(A.cv.width!==w||A.cv.height!==h){A.cv.width=w;A.cv.height=h;}
  const n=Math.round(pv(P,'n',t)),cell=W/n;
  A.g.clearColor(0,0,0,0);A.g.bindFramebuffer(A.g.FRAMEBUFFER,null);A.g.viewport(0,0,w,h);A.g.clear(A.g.COLOR_BUFFER_BIT);
  auxRun(pr,null,{res:[w,h],sc:n,fill:pv(P,'tam',t)/cell,rot:-pv(P,'rot',t)*Math.PI/180,ph:TAU*(t/S.dur),ola:pv(P,'ola',t),desf:pv(P,'desf',t),mode:TR_TEX.indexOf(P.forma.v),tick:Math.floor(t*24)%997,col:hex3(P.color.v)},{});}
function tramaTex(c,P,t,L){
  if(!aux()){noAux();return;}
  tramaTexRun(P,t,comp.width,comp.height);
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(AUX.cv,0,0);
  const it=BIN.find(b=>b.id===P.img.v);
  if(it&&P.mapa.v!=='No'){const mk=tramaMask(it);if(mk){const k=Math.min(comp.width*.9/mk.width,comp.height*.9/mk.height),dw=mk.width*k,dh=mk.height*k;
    c.globalCompositeOperation=P.mapa.v==='Forma invertida'?'destination-out':'destination-in';c.drawImage(mk,(comp.width-dw)/2,(comp.height-dh)/2,dw,dh);}}
  c.restore();}
/* small previews for the Trama gallery, made once */
const TRTHUMB=new Map();
function tramaThumb(form){if(TRTHUMB.has(form))return TRTHUMB.get(form);const sz=96,cv=document.createElement('canvas');cv.width=cv.height=sz;const g=cv.getContext('2d');
  try{if(TR_TEX.includes(form)){if(!aux())return '';const n=4,P={forma:{v:form},n:{v:n},tam:{v:W/n*.35},rot:{v:0},ola:{v:0},desf:{v:form==='Mármol'||form==='Madera'?.2:0},color:{v:'#F4F1EC'}};
      const keepW=AUX.cv.width,keepH=AUX.cv.height;tramaTexRun(P,0,sz,sz);g.drawImage(AUX.cv,0,0);AUX.cv.width=keepW;AUX.cv.height=keepH;}
    else if(form==='Imagen'){g.strokeStyle='#F4F1EC';g.lineWidth=5;g.lineJoin='round';g.strokeRect(22,26,52,44);g.beginPath();g.moveTo(26,66);g.lineTo(44,46);g.lineTo(56,58);g.lineTo(62,52);g.lineTo(72,66);g.stroke();g.beginPath();g.arc(60,38,5,0,TAU);g.fillStyle='#F4F1EC';g.fill();}
    else{const n=3,cell=sz/n,hex=form==='Hexágonos',dy=hex?cell*.866:cell;g.fillStyle=g.strokeStyle='#F4F1EC';g.lineCap='round';g.lineJoin='round';
      for(let j=0;j<Math.ceil(sz/dy)+1;j++)for(let i=-1;i<n+1;i++){g.save();g.translate((i+.5+(hex&&j%2?.5:0))*cell,(j+.5)*dy);tramaShape(g,form,cell*.72,cell,i,j);g.restore();}}
  }catch(e){return '';}
  const url=cv.toDataURL();TRTHUMB.set(form,url);return url;}
/* ================= WebGL ================= */
const out=$('#out');
const gl=out.getContext('webgl2',{preserveDrawingBuffer:true,alpha:false,antialias:false,premultipliedAlpha:false});
/* if the graphics card resets, say so instead of looking frozen */
let GPUSAVE=null;
const gpuReload=()=>{(GPUSAVE||Promise.resolve()).then(()=>{try{if(!OUT)sessionStorage.setItem('xekuoia-auto','1');}catch(e){}location.reload();});};
out.addEventListener('webglcontextlost',e=>{e.preventDefault();if(GPUSAVE)return;GPUSAVE=OUT?Promise.resolve():new Promise(r=>setTimeout(r,0)).then(()=>rescueSave(true,true));
  setTimeout(()=>{$('#gpuLost')?.classList.add('open');const b=$('#gpuReload');if(b)b.onclick=gpuReload;},0);});
out.addEventListener('webglcontextrestored',gpuReload);
const VS=`#version 300 es
in vec2 p; out vec2 uv; void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const LIB=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}`;
const FSA=`#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 uv; out vec4 o;
uniform sampler2DArray hist; uniform sampler2D srcT,prev; uniform vec2 res; uniform float head,seed,seed6,useHist,flipS;
uniform vec2 camOff,blurVec; uniform float camZoom,camRot,blurAmt,blurAng,blurRad;
uniform float fish,turb,turbScale,turbPh,wave,waveFreq,wavePh,boil,slit,slitMode;
uniform float rgb,rgbAng,rgbRad,sortAmt,sortTh,sortLen,sortAng,pers,ecoZoom,ecoRot,mosh,moshBlock,pinOn; uniform mat3 pinH;
uniform float fbk,fbMode,fbTh,fbZoom,fbRot,fbHue,fbTint,fbWarp,fbPh;
uniform float keyOn,keyTol,keySoft,keySpill,keyErode,keyShow; uniform vec2 keyUV;
${LIB}
float backOf(vec2 q){ if(slit<=0.) return 0.; float f= slitMode<.5? 1.-q.y : slitMode<1.5? q.x : clamp(length((q-.5)*vec2(res.x/res.y,1.))*1.5,0.,1.); return floor(f*slit*${HL-1}.+.5); }
vec4 raw(vec2 q){ vec2 s=vec2(q.x,flipS>.5?1.-q.y:q.y); if(useHist>.5){ float l=mod(head-backOf(q)+${HL*4}.,${HL}.); return texture(hist,vec3(s,l)); } return texture(srcT,s); }
/* chroma key (as in OBS): distance in the colour plane of YUV, so shadows and folds of the screen still go */
float kd(vec4 c){ vec3 r=c.rgb/max(c.a,1e-4); return distance(vec2(-.169*r.r-.331*r.g+.5*r.b,.5*r.r-.419*r.g-.081*r.b),keyUV)-keyTol*.4; }
float ka(float d){ return pow(clamp(d/max(keySoft*.3,.002),0.,1.),1.5); }
vec4 src(vec2 q){ vec4 c=raw(q); if(keyOn<.5) return c;
  float d=kd(c),a=ka(d);
  if(keyErode>0.){ vec2 e=keyErode/res*(res.y/1920.)*2.; a=min(a,min(min(ka(kd(raw(q+vec2(e.x,0.)))),ka(kd(raw(q-vec2(e.x,0.))))),min(ka(kd(raw(q+vec2(0.,e.y)))),ka(kd(raw(q-vec2(0.,e.y))))))); }
  vec3 r=c.rgb/max(c.a,1e-4); if(keySpill>0.){ float sp=pow(clamp(d/(keySpill*.3),0.,1.),1.5); r=mix(vec3(lum(r)),r,sp); }
  float A=c.a*a; if(keyShow>.5) return vec4(vec3(A),1.); return vec4(r*A,A); }
vec4 rgbs(vec2 q,vec2 d){ vec4 r=src(q+d),g=src(q),b=src(q-d); return vec4(r.r,g.g,b.b,max(g.a,max(r.a,b.a))); }
void main(){
  float a=res.x/res.y; vec2 q=uv;
  if(pinOn>.5){ vec3 r=pinH*vec3(uv.x,1.-uv.y,1.); if(r.z<=0.){o=vec4(0.);return;} vec2 s=r.xy/r.z; if(any(lessThan(s,vec2(0.)))||any(greaterThan(s,vec2(1.)))){o=vec4(0.);return;} q=vec2(s.x,1.-s.y); }
  vec2 p=q-.5; p.x*=a; float cs=cos(camRot),sn=sin(camRot); p=mat2(cs,-sn,sn,cs)*p; p/=camZoom; p.x/=a; q=p+.5+camOff;
  if(length(camOff)>0.) q=fract(q);
  if(fish!=0.){ vec2 d=q-.5; d.x*=a; float r2=dot(d,d); d*=1.+fish*r2*1.6; d.x/=a; q=d+.5; }
  if(turb>0.){ vec2 ph=vec2(cos(turbPh),sin(turbPh))*1.7; vec2 sp=q*vec2(a,1.)*turbScale; q+=(vec2(fbm(sp+ph),fbm(sp+ph+vec2(5.2,1.3)))-.5)*turb*.14; }
  q.x+=sin(q.y*waveFreq*6.2832+wavePh*6.2832)*wave*.035;
  if(boil>0.){ vec2 bq=q*vec2(9.,16.)*1.3+seed*7.13; q+=(vec2(n(bq),n(bq+17.3))-.5)*boil*.014; }
  vec2 d=mix(vec2(cos(rgbAng),sin(rgbAng))*.012,(q-.5)*.022,rgbRad)*rgb;
  vec4 c; vec2 bdir=(blurRad>.5?(q-.5)*blurAmt*.22:vec2(cos(blurAng),sin(blurAng))*blurAmt*.05)+blurVec;
  if(length(bdir)>.0004){ vec4 acc=vec4(0.); for(int i=0;i<14;i++){ float f=float(i)/13.-.5; acc+=rgbs(q+bdir*f,d);} c=acc/14.; } else c=rgbs(q,d);
  if(sortAmt>0.){ vec2 sd=vec2(cos(sortAng),sin(sortAng))*sortLen/res; float lc=lum(c.rgb);
    if(lc>sortTh){ vec4 best=c; float bl=lc; for(int i=1;i<=18;i++){ vec4 s=src(q-sd*float(i)/18.); float ls=lum(s.rgb); if(ls<sortTh) break; if(ls>bl){bl=ls;best=s;} } c=mix(c,best,sortAmt); } }
  if(pers>0.){ vec2 pp=uv-.5; pp.x*=a; float s2=sin(ecoRot),c2=cos(ecoRot); pp=mat2(c2,-s2,s2,c2)*pp; pp/=ecoZoom; pp.x/=a; c=max(c,texture(prev,pp+.5)*pers); }
  if(fbk>0.){ vec3 r=c.rgb/max(c.a,1e-4); float k,hi=max(r.r,max(r.g,r.b)),lo=min(r.r,min(r.g,r.b));
    if(fbMode<.5) k=smoothstep(fbTh-.12,fbTh+.12,lum(r)); else if(fbMode<1.5) k=1.-smoothstep(fbTh-.12,fbTh+.12,lum(r)); else if(fbMode<2.5) k=max(smoothstep(fbTh*.8-.1,fbTh*.8+.1,hi-lo),smoothstep(.85,.97,lum(r)));
    else { vec2 e=vec2(1.5*res.y/1080.)/res; k=smoothstep(fbTh*.35,fbTh*.35+.1,length(vec2(lum(src(q+vec2(e.x,0.)).rgb)-lum(src(q-vec2(e.x,0.)).rgb),lum(src(q+vec2(0.,e.y)).rgb)-lum(src(q-vec2(0.,e.y)).rgb)))); }
    vec2 pp=uv-.5; pp.x*=a; float s2=sin(fbRot),c2=cos(fbRot); pp=mat2(c2,-s2,s2,c2)*pp/fbZoom; pp.x/=a; pp+=.5;
    if(fbWarp>0.){ vec2 w=vec2(cos(fbPh),sin(fbPh))*1.5,sp=pp*vec2(a,1.)*4.; pp+=(vec2(n(sp+w),n(sp+9.3-w))-.5)*fbWarp*.03; }
    vec4 f=texture(prev,pp); vec3 ax=vec3(.57735); float ch=cos(fbHue),sh=sin(fbHue); f.rgb=f.rgb*ch+cross(ax,f.rgb)*sh+ax*dot(ax,f.rgb)*(1.-ch);
    f=max(f*fbk-1./255.,0.); f.rgb=min(f.rgb,vec3(f.a));
    c.rgb=mix(c.rgb,min(c.rgb*(.5+.5*cos(fbPh+6.2832*vec3(0.,.33,.67)))*1.8,vec3(c.a)),fbTint);
    c=c*k+f*(1.-c.a*k); }
  if(mosh>0.){ vec2 blk=floor(uv*res/moshBlock); float r=h(blk+seed6*13.1); if(r<mosh){ vec2 mv=(vec2(h(blk+3.1+seed6),h(blk+7.7+seed6))-.5)*moshBlock*1.6/res; c=mix(c,texture(prev,uv+mv),.93);} }
  o=c;
}`;
const FSB=`#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D tex; uniform vec2 res; uniform float kres,t,isLayer;
uniform float pix,post,glow,glowTh,glowRad,halo,thr,thrTh,thrSoft,gmap,gbal; uniform vec3 g0,g1,g2;
uniform float dith,dithLv,dithSc,half_,halfSz,halfAng,ana,anaType,anaLines,anaCurve,anaPh,leak,leakWarm,leakPh,burn,grain,grainSz,gseed,vig;
${LIB}
const float BY[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
vec3 un(vec4 c){ return c.rgb/max(c.a,1e-4); }
void main(){
  float a=res.x/res.y; vec2 q=uv; bool oob=false;
  if(ana>0.){
    if(anaType>.5){ vec2 d=q-.5; d*=1.+anaCurve*ana*.45*dot(d,d)*4.; q=d+.5; oob=any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))); }
    else { float band=smoothstep(.06,0.,abs(q.y-fract(anaPh))); q.x+=(sin(q.y*90.+t*14.)*.0015+band*(h(vec2(floor(q.y*240.),floor(t*30.)))-.5)*.05)*ana; }
  }
  if(pix>1.5) q=(floor(q*res/pix)+.5)*pix/res;
  vec4 c4=texture(tex,q); float A=c4.a; vec3 c=un(c4);
  if(ana>0.&&anaType<.5){ c.r=mix(c.r,un(texture(tex,q+vec2(.005*ana,0.))).r,.85); c.b=mix(c.b,un(texture(tex,q-vec2(.005*ana,0.))).b,.85); }
  vec3 gadd=vec3(0.);
  if(glow>0.||halo>0.){ vec3 acc=vec3(0.); for(int i=0;i<20;i++){ float ang=float(i)*2.39996; float r=sqrt((float(i)+.5)/20.)*(.01+glowRad*.07); vec2 o2=vec2(cos(ang)/a,sin(ang))*r; vec4 s=texture(tex,q+o2); acc+=max(s.rgb-glowTh*s.a,0.); }
    acc/=20.; gadd=acc*glow*3.2+vec3(1.,.28,.12)*lum(acc)*halo*5.; }
  if(thr>0.){ c=mix(c,vec3(smoothstep(thrTh-thrSoft,thrTh+thrSoft,lum(c))),thr); }
  if(gmap>0.){ float l=clamp(lum(c)+gbal-.5,0.,1.); vec3 m=l<.5?mix(g0,g1,l*2.):mix(g1,g2,(l-.5)*2.); c=mix(c,m,gmap); }
  if(post>1.5) c=floor(c*(post-1.)+.5)/(post-1.);
  if(dith>0.){ vec2 pp=floor(gl_FragCoord.xy/(dithSc*kres)); int ix=int(mod(pp.x,4.)),iy=int(mod(pp.y,4.)); float b=(BY[iy*4+ix]+.5)/16.; float nl=dithLv-1.; c=mix(c,floor(c*nl+b)/nl,dith); }
  if(half_>0.){ float ca=cos(halfAng),sa=sin(halfAng),sz=halfSz*kres; vec2 r=mat2(ca,-sa,sa,ca)*gl_FragCoord.xy; vec2 ctr=(floor(r/sz)+.5)*sz; vec2 bk=mat2(ca,sa,-sa,ca)*ctr;
    float l=lum(un(texture(tex,bk/res))); float rad=sqrt(l)*.62*sz; float ink=smoothstep(rad+.8,rad-.8,length(r-ctr));
    if(isLayer>.5) A=mix(A,A*ink,half_); else c=mix(c,c*ink,half_); }
  if(ana>0.){ float sl=.5+.5*sin(gl_FragCoord.y/kres*3.14159*(anaType>.5?.5:.33)); c*=mix(1.,.7+.3*sl,anaLines*ana);
    if(anaType>.5){ float m=mod(floor(gl_FragCoord.x/max(1.,kres*1.5)),3.); vec3 mask=m<1.?vec3(1.,.72,.72):m<2.?vec3(.72,1.,.72):vec3(.72,.72,1.); c*=mix(vec3(1.),mask*1.18,ana*.75); }
    else { c=mix(c,vec3(lum(c))*vec3(1.05,.98,.9)+c*.35,ana*.25); } }
  if(leak>0.){ vec3 L1=mix(vec3(1.,.42,.12),vec3(1.,.22,.5),leakWarm),L2=mix(vec3(1.,.76,.3),vec3(.62,.32,1.),leakWarm);
    float b1=exp(-pow(length((q-vec2(.12+.12*cos(leakPh),.3+.25*sin(leakPh)))*vec2(a,1.))/.5,2.));
    float b2=exp(-pow(length((q-vec2(.92+.08*sin(leakPh*2.),.72+.2*cos(leakPh)))*vec2(a,1.))/.38,2.));
    float e=min(min(q.x,1.-q.x)*a,min(q.y,1.-q.y)); float bn=burn*smoothstep(.22,0.,e-(n(q*7.+vec2(cos(leakPh),sin(leakPh))*2.)-.5)*.12);
    vec3 lk=clamp((L1*b1+L2*b2*.85)*leak+vec3(1.,.55,.18)*bn,0.,1.); c=1.-(1.-c)*(1.-lk); }
  vec2 gp=floor(gl_FragCoord.xy/(grainSz*kres)); c+=(h(gp+gseed)-.5)*grain*.32;
  float v=smoothstep(.85,.25,length((uv-.5)*vec2(.9,1.))); c*=mix(1.,v,vig*.85);
  c=clamp(c,0.,1.);
  if(oob){ A=isLayer>.5?0.:1.; c=vec3(0.); gadd=vec3(0.); }
  float oa=clamp(A+lum(gadd),0.,1.); o=vec4(min(c*A+gadd,vec3(oa)),oa);
}`;
const FSC=`#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D base,lay,mat; uniform float op,mode,flipL,mMode,flipM;
vec3 B(vec3 b,vec3 s){ if(mode<.5) return s; if(mode<1.5) return 1.-(1.-b)*(1.-s); if(mode<2.5) return b*s;
  if(mode<3.5) return mix(2.*b*s,1.-2.*(1.-b)*(1.-s),step(.5,b)); if(mode<4.5) return min(b+s,1.); return abs(b-s); }
void main(){ vec4 bb=texture(base,uv); vec4 L=texture(lay,vec2(uv.x,flipL>.5?1.-uv.y:uv.y)); float a=L.a*op;
  if(mMode>.5){ vec4 m=texture(mat,vec2(uv.x,flipM>.5?1.-uv.y:uv.y)); a*= mMode<1.5? m.a : clamp(dot(m.rgb,vec3(.299,.587,.114)),0.,1.); }
  vec3 s=L.rgb/max(L.a,1e-4); o=vec4(mix(bb.rgb,B(bb.rgb,s),a),1.); }`;
const FSD=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D tex; void main(){o=vec4(texture(tex,uv).rgb,1.);}`;
/* geometry pass, before the main chain: deform with another layer, kaleidoscope, tunnel, block glitch and scanner */
const FSX=`#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D srcT,modT; uniform vec2 res; uniform float flipS,flipM;
uniform float dfOn,dfAmt,dfMode,dfAng,dfScale,dfPh,dfNoise,kOn,kN,kPh,kZoom,kRot,tOn,tPh,tTw,tN,tDepth,tDark,gOn,gAmt,gShift,gRows,gBlk,gRgb,gCol,gStep,sOn,sDir,sPos,sWave,sLine,sPh,plOn,plSize,plCurve,plRot,mlAmt,mlN,mlRnd,mlUp; uniform vec2 kC,tC,plC;
${LIB}
vec4 S(vec2 q){ return texture(srcT,vec2(q.x,flipS>.5?1.-q.y:q.y)); }
float M(vec2 q){ vec4 c=texture(modT,vec2(q.x,flipM>.5?1.-q.y:q.y)); return lum(c.rgb); }
mat2 R(float x){ float c=cos(x),s=sin(x); return mat2(c,-s,s,c); }
vec4 D(vec2 q){
  if(dfOn>.5){ float a=res.x/res.y; vec2 dir=vec2(cos(dfAng)/a,sin(dfAng));
    if(dfNoise>.5){ vec2 ph=vec2(cos(dfPh),sin(dfPh))*1.2,sp=q*vec2(a,1.)*dfScale; vec2 f=vec2(fbm(sp+ph),fbm(sp+7.3-ph))-.47; q+=dfMode<.5?f*vec2(1./a,1.)*dfAmt*.7:dir*f.x*dfAmt*.9; }
    else if(dfMode<.5){ vec2 g=vec2(0.); for(int i=1;i<=3;i++){ float e=.006*float(i*i); g+=vec2(M(q+vec2(e/a,0.))-M(q-vec2(e/a,0.)),M(q+vec2(0.,e))-M(q-vec2(0.,e))); } q-=g/3.*vec2(1./a,1.)*dfAmt*.4; }
    else q+=dir*(M(q)-.5)*dfAmt*.6; }
  return S(q); }
void main(){
  float a=res.x/res.y; vec2 q=uv; float line=0.,dark=1.; vec2 rgbOff=vec2(0.); vec3 blockC=vec3(-1.); float inv=0.;
  if(sOn>.5){ vec2 z=sDir<.5?q:vec2(1.-q.y,q.x); float d=z.x-sPos; if(d>0.) z=vec2(sPos,z.y+sWave*.12*sin(d*13.-sPh)*d); line=sLine*exp(-abs(d)*150.)*step(.001,sPos)*step(sPos,.999); q=sDir<.5?z:vec2(z.y,1.-z.x); }
  if(gOn>.5){ float row=floor(q.y*gRows); vec2 bg=floor(q*vec2(6.*a,18.)); bool hit=h(vec2(gStep,3.7))<.35+gAmt;
    if(hit){ if(h(vec2(row,gStep))<gAmt*.75) q.x+=(h(vec2(row,gStep+5.3))-.5)*gShift;
      float b=h(bg+gStep*1.31); if(b<gBlk*.3){ q+=(vec2(h(bg+gStep+1.7),h(bg+gStep+4.1))-.5)*vec2(1.2,.6)*gShift; if(b<gBlk*gCol*.08) inv=1.; else if(b<gBlk*gCol*.16) blockC=.5+.5*cos(6.2832*(h(bg+gStep+8.)+vec3(0.,.33,.67))); }
      rgbOff.x=gRgb*(.01+.04*h(vec2(gStep,9.1))); } }
  if(tOn>.5){ vec2 c=(q-.5-tC)*vec2(a,1.); float r=max(length(c),1e-3),an=atan(c.y,c.x)/6.2832,d=tDepth/r; float tw=an*tN+(d-tDepth*2.)*tTw*.5; q=vec2(abs(fract(tw)*2.-1.)*.9+.05,abs(fract(d*.5+tPh)*2.-1.)*.9+.05); dark=smoothstep(tDark*.06,tDark*.5+.002,r); }
  if(plOn>.5){ vec2 c=(q-.5-plC)*vec2(a,1.); float r=length(c)*1.35/plSize,an=abs(fract((atan(c.x,c.y)+plRot)/6.2832+.5)-.5); float v=pow(max(r,1e-4),plCurve); q=vec2(an*1.6+.1,plOn>1.5?1.-v:v); }
  if(mlAmt>0.){ float y=mlUp>.5?1.-q.y:q.y,col=floor(q.x*mlN),z=col/mlN; float sp=mix(n(vec2(z*9.,2.)),.45*n(vec2(z*9.,2.))+.75*h(vec2(col,1.)),mlRnd),k=1.-clamp(y,0.,1.); y+=mlAmt*sp*k*k*(3.-2.*k)*.95; q.y=mlUp>.5?1.-y:y; }
  if(kOn>.5){ vec2 c=(q-.5)*vec2(a,1.);
    if(kOn<1.5){ float r=length(c),w=6.2832/max(2.,kN),an=atan(c.y,c.x)+kRot; an=abs(mod(an,w)-w*.5); c=R(kPh)*(r*vec2(cos(an),sin(an))); }
    else { c=R(-kRot)*c; if(kOn<2.5) c.x=-abs(c.x); else if(kOn<3.5) c=-abs(c); else { vec2 g=c*kN*.5; c=(abs(fract(g*.5)*2.-1.)-.5); } c=R(kPh)*c; }
    q=c/kZoom*vec2(1./a,1.)+.5+kC; }
  vec4 c=D(q); if(rgbOff.x>0.){ vec4 l=D(q+rgbOff),r=D(q-rgbOff); c=vec4(l.r,c.g,r.b,max(c.a,max(l.a,r.a))); }
  if(inv>.5) c.rgb=c.a-c.rgb; if(blockC.r>=0.) c.rgb=blockC*c.a;
  c*=dark; c=clamp(c+vec4(.85,1.,.95,1.)*line,0.,1.); o=c;
}`;
/* look pass, after the main chain: acid colours, image written with letters and beat hits */
const FSY=`#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D tex,atlas; uniform vec2 res; uniform float kres;
uniform float acMix,acN,acPh,acLv,acEdge,ltMix,ltSize,ltMode,ltCount,ltOwn,ltBg,ltCon,hit,hitMode,hitTh,ryAmt,ryTh,ryLen,ryDark; uniform vec2 ryC; uniform vec3 ryCol,p0,p1,p2,p3,ltCol,hitCol;
${LIB}
vec3 un(vec4 c){ return c.rgb/max(c.a,1e-4); }
vec3 pal(float x){ x=fract(x)*4.; return x<1.?mix(p0,p1,x):x<2.?mix(p1,p2,x-1.):x<3.?mix(p2,p3,x-2.):mix(p3,p0,x-3.); }
float L(vec2 q){ return lum(un(texture(tex,q))); }
vec4 base(vec2 q){ vec4 t=texture(tex,q); vec3 c=un(t);
  if(acMix>0.){ float l=lum(c); vec3 k=pal(floor(fract(l*acN*.5-acPh)*acLv)/acLv);
    if(acEdge>0.){ vec2 e=vec2(1.6*kres)/res; float g=length(vec2(L(q+vec2(e.x,0.))-L(q-vec2(e.x,0.)),L(q+vec2(0.,e.y))-L(q-vec2(0.,e.y)))); k*=1.-acEdge*smoothstep(.08,.35,g); }
    c=mix(c,k,acMix); }
  return vec4(c,t.a); }
void main(){
  vec4 b=base(uv); vec3 c=b.rgb; float A=b.a;
  if(ltMix>0.){ vec2 cs=vec2(ltSize*.6,ltSize)*kres,px=vec2(uv.x*res.x,(1.-uv.y)*res.y),ce=floor(px/cs),f=fract(px/cs),ctr=(ce+.5)*cs/res; vec4 m=base(vec2(ctr.x,1.-ctr.y)); m.a=texture(tex,vec2(ctr.x,1.-ctr.y)).a;
    float l=lum(m.rgb); l=mix(l,smoothstep(.15,.85,l),ltCon); float id,cols=ceil(res.x/cs.x);
    if(ltMode<.5) id=floor(clamp(l,0.,.999)*ltCount); else { id=ltMode<1.5?mod(ce.x+ce.y*cols,ltCount):floor(h(ce)*ltCount); f=(f-.5)/mix(.4,1.12,l)+.5; }
    float g=any(lessThan(f,vec2(0.)))||any(greaterThan(f,vec2(1.)))?0.:texture(atlas,vec2((id+clamp(f.x,.01,.99))/ltCount,f.y)).a;
    vec3 ink=ltOwn>.5?ltCol*(ltMode<.5?1.:mix(.25,1.,l)):m.rgb*mix(1.,1.35,ltCon);
    float ga=g*m.a,ba=ltBg*A,ta=max(ga,ba); vec3 k=min(ink,1.)*ga/max(ta,1e-4); float A2=mix(A,ta,ltMix); c=(c*A*(1.-ltMix)+k*ta*ltMix)/max(A2,1e-4); A=A2; }
  if(ryAmt>0.){ vec2 st=(uv-ryC)*ryLen/36.,q=uv-st*h(gl_FragCoord.xy); vec3 acc=vec3(0.); float w=1.; for(int i=0;i<36;i++){ vec4 t=texture(tex,q); acc+=t.rgb*smoothstep(ryTh-.12,ryTh+.15,lum(t.rgb))*w; q-=st; w*=.95; }
    vec3 ry=1.-exp(-acc*ryAmt*.3*ryCol*ryCol); c*=1.-ryDark*min(1.,ryAmt*1.6); vec3 pm=c*A; pm=pm+ry*(1.-pm); float A2=max(A,max(ry.r,max(ry.g,ry.b))); c=pm/max(A2,1e-4); A=A2; }
  if(hit>0.){ float bw=smoothstep(hitTh-.08,hitTh+.08,lum(c)); vec3 k=hitMode<.5?1.-c:hitMode<1.5?vec3(bw):hitMode<2.5?mix(vec3(.02),hitCol,bw):hitMode<3.5?vec3(1.):vec3(0.); c=mix(c,k,hit); }
  o=vec4(clamp(c,0.,1.)*A,A);
}`;
/* a video straight from the decoder to the graphics card, placed like DRAW.media does (canvas pixels, y down) */
const FSV=`#version 300 es
precision highp float; uniform sampler2D vid; uniform vec2 ctr,size,px; uniform float ang; out vec4 o;
void main(){ vec2 p=gl_FragCoord.xy-ctr; float c=cos(ang),s=sin(ang); vec2 q=vec2(p.x*c+p.y*s,p.y*c-p.x*s),d=clamp(size*.5-abs(q)+.5,0.,1.);
  o=texture(vid,clamp(q/size+.5,.5/px,1.-.5/px),-.5)*d.x*d.y; }`;
let PV,PX,PY,PA,PB,PC,PD,LOC=new Map(),dummy2,dummyA;
function compile(fs){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x;};
  const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));p._id=Math.random();return p;}
function loc(p,n){const key=p._id+n;if(!LOC.has(key))LOC.set(key,gl.getUniformLocation(p,n));return LOC.get(key);}
const f1=(p,n,v)=>gl.uniform1f(loc(p,n),v),f2=(p,n,x,y)=>gl.uniform2f(loc(p,n),x,y),f3=(p,n,v)=>gl.uniform3fv(loc(p,n),v),i1=(p,n,v)=>gl.uniform1i(loc(p,n),v);
function tp(target){gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);}
if(gl){
  PA=compile(FSA);PB=compile(FSB);PV=compile(FSV);PX=compile(FSX);PY=compile(FSY);PC=compile(FSC);PD=compile(FSD);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  dummy2=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,dummy2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));tp(gl.TEXTURE_2D);
  dummyA=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,dummyA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA,1,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);tp(gl.TEXTURE_2D_ARRAY);
}
const RES={w:0,h:0,ver:0};let ALLOC=[];
function mkTarget(){const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,RES.w,RES.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);tp(gl.TEXTURE_2D);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);const t={tex,fb};ALLOC.push(t);return t;}
function freeTarget(t){if(t.tex)gl.deleteTexture(t.tex);if(t.fb)gl.deleteFramebuffer(t.fb);}
function inst(obj){if(!gl)return null;if(!obj._g||obj._g.ver!==RES.ver)obj._g={ver:RES.ver,fb:[mkTarget(),mkTarget()],outB:mkTarget(),src:mkTarget(),hist:null,head:0,fillAll:true,cur:0};return obj._g;}
function freeInst(obj){const g=obj&&obj._g;if(!g||!gl)return;gTargets(g).forEach(freeTarget);if(g.hist)gl.deleteTexture(g.hist);ALLOC=ALLOC.filter(t=>!gTargets(g).includes(t));obj._g=null;}
let ACC=null,acur=0;
function freeAll(){if(!gl)return;for(const L of S.layers)freeInst(L);if(S.master)freeInst(S.master);}
let PREVIEW=.5,scaleNow=.5;
function setRes(scale){scaleNow=scale;[W,H]=FORMATS[S.fmt];const w=Math.round(W*scale),h=Math.round(H*scale);
  if(comp.width!==w||comp.height!==h)comp.width=w,comp.height=h;
  if(out.width!==w||out.height!==h||RES.w!==w||RES.h!==h){out.width=w;out.height=h;
    if(gl){for(const t of ALLOC)freeTarget(t);ALLOC=[];for(const L of [...S.layers,S.master])if(L&&L._g){if(L._g.hist)gl.deleteTexture(L._g.hist);L._g=null;}
      RES.w=w;RES.h=h;RES.ver++;ACC=[mkTarget(),mkTarget()];}}
  if(!OUT)$('#resLbl').textContent=`${W} × ${H}`;}
function resetAllFB(){if(!gl)return;for(const L of [...S.layers,S.master]){const g=L&&L._g;if(!g)continue;for(const f of g.fb){gl.bindFramebuffer(gl.FRAMEBUFFER,f.fb);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);}g.fillAll=true;}gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
const anyFx=fx=>FXU.some(u=>fx[u.id].on&&u.id!=='tiempo');
const needsHistory=()=>[...S.layers,S.master].some(L=>L&&(L.fx.eco.on||L.fx.datamosh.on||L.fx.desfase.on||L.fx.feed.on));

/* camera per chain */
function camera(F,t){
  if(!F.camara.on)return {off:[0,0],zoom:1,rot:0,vel:[0,0]};const P=F.camara.p;
  const bps=S.bpm/60,b=t*bps,f=b-Math.floor(b);
  const zoom=1+(pv(P,'punch',t)+BOOST*.5)*.22*Math.exp(-f*6)+pv(P,'sac',t)*.03;
  const every=Math.round(pv(P,'barrido',t)/4)*4;let off=0,vel=0;
  if(every>0){const k=Math.floor(b/every),local=b-k*every,dur=.5,p=clamp(local/dur),dir=k%2?-1:1;off=dir*easeIO(p);const p2=clamp((local+.02)/dur);vel=dir*(easeIO(p2)-easeIO(p))/(.02/bps);}
  const sh=pv(P,'sac',t),st=Math.floor(t*12),sx=(hash(st,1)-.5)*sh*.03,sy=(hash(st,2)-.5)*sh*.03;
  const vertical=P.dir.v==='Vertical',est=pv(P,'estela',t)/FPS*.9;
  return {off:vertical?[sx,off+sy]:[off+sx,sy],zoom,rot:pv(P,'giro',t)*Math.PI/180,vel:vertical?[0,vel*est]:[vel*est,0]};
}
/* letters for "Imagen en letras": one strip per set of characters, drawn once */
const ATLAS=new Map();
function letterAtlas(chars){const cs=[...chars].slice(0,64);if(!cs.some(c=>c.trim()))cs.push('x');const key=cs.join('');let a=ATLAS.get(key);if(a)return a;
  const cw=48,ch=80,cv=document.createElement('canvas');cv.width=cw*cs.length;cv.height=ch;const g=cv.getContext('2d'),font=`500 ${ch*.92}px "JetBrains Mono", monospace`;g.fillStyle='#fff';g.font=font;g.textAlign='center';g.textBaseline='middle';
  cs.forEach((c,i)=>{g.save();g.beginPath();g.rect(i*cw,0,cw,ch);g.clip();g.fillText(c,(i+.5)*cw,ch*.5,cw);g.restore();});
  if(ATLAS.size>=12){const k=ATLAS.keys().next().value;gl.deleteTexture(ATLAS.get(k).tex);ATLAS.delete(k);}
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);tp(gl.TEXTURE_2D);
  a={tex,n:cs.length};ATLAS.set(key,a);
  if(!letterAtlas.f&&!document.fonts.check(font)){letterAtlas.f=true;document.fonts.load(font).then(()=>{for(const x of ATLAS.values())gl.deleteTexture(x.tex);ATLAS.clear();refresh();}).catch(()=>{});}
  return a;}
/* beat hits: never more than three flashes per second, whatever the tempo (photosensitive epilepsy guidance) */
const HITCYCLE=[0,1,2,4];
function beatHit(P,t){const bps=S.bpm/60;let every=parseInt(P.cada.v)||1;while(bps/every>3)every*=2;const b=t*bps/every+1e-6,n=Math.floor(b),f=b-n,dur=pv(P,'dur',t);
  const amt=dur>=1?1:1-clamp((f-dur*.7)/(dur*.3));let m=GOLPES.indexOf(P.modo.v);if(m===6)m=HITCYCLE[((n%4)+4)%4];return {amt,m,n};}
const PREFX=['deforma','caleido','tunel','glitch','escaner','planeta','derretir'],POSTFX=['acido','letras','golpe','rayos'];
/* run an effect chain; input={kind:'canvas'} or {kind:'tex',tex,fb}; returns output texture (y-up, premultiplied) */
const BOOSTK={onda:'onda',turbulencia:'cant',ojo:'cant',datamosh:'cant',sort:'cant',rgb:'ab',glow:'cant',grano:'cant',desenfoque:'cant',luz:'cant',analogico:'cant',eco:'pers',desfase:'cant',semitono:'mix',dither:'mix',umbral:'mix',tunel:'tors',escaner:'onda',deforma:'cant',glitch:'cant',feed:'onda',derretir:'cant',rayos:'cant'};
let BOOST=0,BOOST_T=0;
/* what a media layer would draw now: with the same key as the last frame, the texture on the graphics card is still good.
   Only trusted while the video runs on its own; paused, seeking or exporting, it always draws again */
function frameOf(el){if(SIMFIX||LOOP.pumped||el.seeking||el.readyState<2||!VFRAME.has(el)||el.paused&&!(S.playing||OUT))return '';return VFRAME.get(el)+(el.paused?'@'+el.currentTime:'');}
function mediaKey(L,t){const it=clipOf(L);if(!it||SIMFIX)return '';const el=it.el,P=L.p;let f=0;
  if(it.kind==='video'){f=frameOf(el);if(!f)return '';}else if(!el.complete||!el.naturalWidth)return '';
  return [it.id,it.url,f,W,H,P.ajuste.v,pv(P,'esc',t),pv(P,'x',t),pv(P,'y',t),pv(P,'rot',t)].join('|');}
/* one texture per video, shared by the layers that use it. Bigger than Full HD goes through the 2D canvas, which shrinks it first */
const VTEX=new Map(),VDIRECT=1920*1200;let vdirect=true;
function videoDirect(L,g,t){const it=vdirect?clipOf(L):null;if(!it||it.kind!=='video')return false;const el=it.el,w=el.videoWidth,h=el.videoHeight;if(!w||!h||w*h>VDIRECT||el.readyState<2)return false;
  const P=L.p,n=frameOf(el);let v=VTEX.get(el);
  gl.activeTexture(gl.TEXTURE0);
  if(!v){for(const [e,x] of VTEX)if(!BIN.some(b=>b.el===e)){gl.deleteTexture(x.tex);VTEX.delete(e);}
    v={tex:gl.createTexture(),n:'',mip:false};VTEX.set(el,v);gl.bindTexture(gl.TEXTURE_2D,v.tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);}
  else gl.bindTexture(gl.TEXTURE_2D,v.tex);
  if(!n||v.n!==n){try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,el);}catch(e){vdirect=false;return false;}v.n=n;v.mip=false;}
  const k=(P.ajuste.v==='Contener'?Math.min:Math.max)(W/w,H/h)*pv(P,'esc',t),q=RES.w/W,small=k*q<.7;
  if(small&&!v.mip){gl.generateMipmap(gl.TEXTURE_2D);v.mip=true;}
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,small?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER,g.src.fb);gl.viewport(0,0,RES.w,RES.h);gl.useProgram(PV);i1(PV,'vid',0);f2(PV,'px',w,h);
  f2(PV,'ctr',(W/2+pv(P,'x',t)*W/2)*q,(H/2+pv(P,'y',t)*H/2)*q);f2(PV,'size',Math.max(.01,Math.abs(w*k*q)),Math.max(.01,Math.abs(h*k*q)));f1(PV,'ang',pv(P,'rot',t)*Math.PI/180);
  gl.drawArrays(gl.TRIANGLES,0,3);return true;}
function runChain(obj,F,tq,t,step,input,seedOff){
  const g=inst(obj),w=RES.w,h=RES.h,k=w/W,u=clamp(tq/S.dur),on=id=>F[id].on,Pv=(id,kk)=>{if(!on(id))return 0;let v=pv(F[id].p,kk,tq);if(BOOST>.001&&BOOSTK[id]===kk){const c=ctrl(id,kk);v=Math.min(c[4],v+(c[4]-c[3])*BOOST*.4);}return v;};
  const srcCanvas=input.kind==='canvas',pre=PREFX.some(on),postOn=POSTFX.some(on);
  if(pre&&!g.pre)g.pre=mkTarget();if(postOn&&!g.post)g.post=mkTarget();
  let canvasIn=srcCanvas;
  if(canvasIn){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,g.src.tex);if(!input.keep)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,comp);}
  if(pre){
    const from=canvasIn?g.src.tex:input.tex,mod=input.mod;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,null);
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,mod?mod.tex:from);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,from);
    gl.bindFramebuffer(gl.FRAMEBUFFER,g.pre.fb);gl.viewport(0,0,w,h);gl.useProgram(PX);i1(PX,'srcT',3);i1(PX,'modT',2);f2(PX,'res',w,h);f1(PX,'flipS',canvasIn?1:0);f1(PX,'flipM',mod?mod.flip:canvasIn?1:0);
    const rad=Math.PI/180,D=F.deforma.p,C=F.caleido.p,T=F.tunel.p,G=F.glitch.p,E=F.escaner.p,turns=(id,k)=>Math.round(Pv(id,k))*u;
    f1(PX,'dfOn',on('deforma')?1:0);f1(PX,'dfAmt',Pv('deforma','cant'));f1(PX,'dfMode',D.modo.v==='Empuje'?1:0);f1(PX,'dfAng',Pv('deforma','ang')*rad);f1(PX,'dfScale',Pv('deforma','escala'));f1(PX,'dfPh',TAU*turns('deforma','vueltas'));f1(PX,'dfNoise',D.con.v===''||D.con.v==='ruido'?1:0);
    f1(PX,'kOn',on('caleido')?1+['Caleidoscopio','Espejo','Espejo doble','Mosaico'].indexOf(C.modo.v):0);f1(PX,'kN',Math.round(Pv('caleido','lados')));f1(PX,'kPh',TAU*turns('caleido','vueltas'));f1(PX,'kZoom',Math.max(.05,Pv('caleido','zoom')));f1(PX,'kRot',Pv('caleido','giro')*rad);f2(PX,'kC',Pv('caleido','x'),-Pv('caleido','y'));
    f1(PX,'tOn',on('tunel')?1:0);f1(PX,'tPh',turns('tunel','vueltas'));f1(PX,'tTw',Pv('tunel','tors'));f1(PX,'tN',Math.round(Pv('tunel','copias')));f1(PX,'tDepth',Pv('tunel','prof'));f1(PX,'tDark',Pv('tunel','centro'));f2(PX,'tC',Pv('tunel','x'),-Pv('tunel','y'));
    f1(PX,'gOn',on('glitch')?1:0);f1(PX,'gAmt',Pv('glitch','cant'));f1(PX,'gShift',Pv('glitch','corri'));f1(PX,'gRows',Math.round(Pv('glitch','franjas')));f1(PX,'gBlk',Pv('glitch','bloques'));f1(PX,'gRgb',Pv('glitch','rgb'));f1(PX,'gCol',Pv('glitch','colores'));
    f1(PX,'gStep',(Math.floor(tq*S.bpm/60*({'1 beat':1,'1/2 beat':2,'1/4 beat':4,'1/8 beat':8}[G.ritmo.v]||4)+1e-6)+seedOff)%251);
    {const r=u*Math.round(Pv('escaner','vueltas')),fr=r-Math.floor(r),pos=E.modo.v==='Quieto'?Pv('escaner','pos'):E.modo.v==='Ida y vuelta'?1-Math.abs(fr*2-1):fr;f1(PX,'sOn',on('escaner')?1:0);f1(PX,'sDir',E.dir.v==='Vertical'?1:0);f1(PX,'sPos',pos);f1(PX,'sPh',TAU*u*2);}
    {const N=F.planeta.p,Q=F.derretir.p;f1(PX,'plOn',on('planeta')?(N.modo.v==='Agujero'?2:1):0);f1(PX,'plSize',Math.max(.05,Pv('planeta','tam')));f1(PX,'plCurve',Pv('planeta','curva'));f1(PX,'plRot',TAU*turns('planeta','vueltas')+Pv('planeta','giro')*rad);f2(PX,'plC',Pv('planeta','x'),-Pv('planeta','y'));
      f1(PX,'mlAmt',Pv('derretir','cant')*(Q.modo.v==='Quieto'?1:.5-.5*Math.cos(TAU*turns('derretir','ciclos'))));f1(PX,'mlN',Math.max(1,Math.round(Pv('derretir','hilos'))));f1(PX,'mlRnd',Pv('derretir','azar'));f1(PX,'mlUp',Q.dir.v==='Arriba'?1:0);}
    f1(PX,'sWave',Pv('escaner','onda'));f1(PX,'sLine',Pv('escaner','linea'));
    gl.drawArrays(gl.TRIANGLES,0,3);canvasIn=false;input={kind:'tex',tex:g.pre.tex,fb:g.pre.fb};
  }
  const useHist=on('desfase');
  if(useHist){
    if(!g.hist){g.hist=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,g.hist);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RGBA8,w,h,HL);tp(gl.TEXTURE_2D_ARRAY);g.fillAll=true;}
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,g.hist);g.head=(g.head+1)%HL;
    const layersToFill=g.fillAll?[...Array(HL).keys()]:[g.head];g.fillAll=false;
    for(const li of layersToFill){/* 3D textures can't take premultiplied canvas uploads: copy from the layer's own 2D target instead */
      {gl.bindFramebuffer(gl.READ_FRAMEBUFFER,canvasIn?g.src.fb:input.fb);gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,li,0,0,w,h);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);}}
  }else{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,dummyA);}
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,canvasIn?g.src.tex:input.tex);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,g.fb[1-g.cur].tex);
  gl.bindFramebuffer(gl.FRAMEBUFFER,g.fb[g.cur].fb);gl.viewport(0,0,w,h);gl.useProgram(PA);
  i1(PA,'hist',0);i1(PA,'prev',1);i1(PA,'srcT',3);f2(PA,'res',w,h);f1(PA,'head',g.head);f1(PA,'useHist',useHist?1:0);f1(PA,'flipS',canvasIn?1:0);
  f1(PA,'seed',(Math.floor(t*(step||12))+seedOff)%97);f1(PA,'seed6',(Math.floor(t*8)+seedOff)%113);
  const cam=camera(F,tq);f2(PA,'camOff',cam.off[0],cam.off[1]);f1(PA,'camZoom',cam.zoom);f1(PA,'camRot',cam.rot);f2(PA,'blurVec',cam.vel[0],cam.vel[1]);
  f1(PA,'blurAmt',Pv('desenfoque','cant'));f1(PA,'blurAng',Pv('desenfoque','ang')*Math.PI/180);f1(PA,'blurRad',on('desenfoque')&&F.desenfoque.p.modo.v==='Radial'?1:0);
  f1(PA,'fish',Pv('ojo','cant'));f1(PA,'turb',Pv('turbulencia','cant'));f1(PA,'turbScale',on('turbulencia')?pv(F.turbulencia.p,'escala',tq):1);f1(PA,'turbPh',TAU*Math.round(Pv('turbulencia','vueltas'))*u);
  f1(PA,'wave',Pv('onda','onda'));f1(PA,'waveFreq',Pv('onda','frec'));f1(PA,'wavePh',Math.round(Pv('onda','vel'))*u);f1(PA,'boil',Pv('grano','boil'));
  f1(PA,'slit',Pv('desfase','cant'));f1(PA,'slitMode',['Vertical','Horizontal','Radial'].indexOf(F.desfase.p.modo.v));
  f1(PA,'rgb',Pv('rgb','ab'));f1(PA,'rgbAng',Pv('rgb','ang')*Math.PI/180);f1(PA,'rgbRad',Pv('rgb','radial'));
  f1(PA,'sortAmt',Pv('sort','cant'));f1(PA,'sortTh',on('sort')?pv(F.sort.p,'umbral',tq):1);f1(PA,'sortLen',Pv('sort','largo')*k);f1(PA,'sortAng',Pv('sort','ang')*Math.PI/180);
  f1(PA,'pers',Pv('eco','pers'));f1(PA,'ecoZoom',on('eco')?pv(F.eco.p,'zoom',tq):1);f1(PA,'ecoRot',Pv('eco','giro')*Math.PI/180);
  {const pin=on('esquinas')&&(OUT||F.esquinas.p.donde.v!=='Solo en la salida en vivo')?pinInverse(F.esquinas.p.pin.v):null;f1(PA,'pinOn',pin?1:0);gl.uniformMatrix3fv(loc(PA,'pinH'),false,pin||new Float32Array(9));}
  {const kon=on('croma'),K=F.croma.p,[kr,kg,kb]=kon?hexRgb(K.color.v).map(x=>x/255):[0,0,0];f1(PA,'keyOn',kon?1:0);f2(PA,'keyUV',-.169*kr-.331*kg+.5*kb,.5*kr-.419*kg-.081*kb);
    f1(PA,'keyTol',Pv('croma','tol'));f1(PA,'keySoft',Pv('croma','suave'));f1(PA,'keySpill',Pv('croma','reflejo'));f1(PA,'keyErode',Pv('croma','borde'));f1(PA,'keyShow',kon&&K.ver.v==='Máscara'?1:0);}
  f1(PA,'fbk',on('feed')?.75+.25*Pv('feed','pers'):0);f1(PA,'fbMode',['Luces','Sombras','Colores','Bordes'].indexOf(F.feed.p.entra.v));f1(PA,'fbTh',Pv('feed','umbral'));f1(PA,'fbZoom',on('feed')?pv(F.feed.p,'zoom',tq):1);f1(PA,'fbRot',Pv('feed','giro')*Math.PI/180);
  f1(PA,'fbHue',Pv('feed','color')*.6);f1(PA,'fbTint',Pv('feed','tinte'));f1(PA,'fbWarp',Pv('feed','onda'));f1(PA,'fbPh',TAU*u);
  f1(PA,'mosh',Pv('datamosh','cant'));f1(PA,'moshBlock',Math.max(2,(on('datamosh')?pv(F.datamosh.p,'bloque',tq):16)*k));
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,g.outB.fb);gl.useProgram(PB);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,g.fb[g.cur].tex);
  i1(PB,'tex',2);f2(PB,'res',w,h);f1(PB,'kres',k);f1(PB,'t',t);f1(PB,'isLayer',obj.type==='master'?0:1);
  f1(PB,'pix',on('pixel')?Math.max(1,pv(F.pixel.p,'tam',tq)*k):1);f1(PB,'post',on('pixel')?Math.round(pv(F.pixel.p,'niveles',tq)):0);
  f1(PB,'glow',Pv('glow','cant'));f1(PB,'glowTh',on('glow')?pv(F.glow.p,'umbral',tq):1);f1(PB,'glowRad',Pv('glow','radio'));f1(PB,'halo',Pv('glow','halo'));
  f1(PB,'thr',Pv('umbral','mix'));f1(PB,'thrTh',Pv('umbral','nivel'));f1(PB,'thrSoft',Math.max(.002,Pv('umbral','suave')));
  const M=F.mapa.p;f1(PB,'gmap',Pv('mapa','mix'));f1(PB,'gbal',on('mapa')?pv(M,'bal',tq):.5);f3(PB,'g0',hex3(M.g0.v));f3(PB,'g1',hex3(M.g1.v));f3(PB,'g2',hex3(M.g2.v));
  f1(PB,'dith',Pv('dither','mix'));f1(PB,'dithLv',on('dither')?Math.round(pv(F.dither.p,'niveles',tq)):2);f1(PB,'dithSc',on('dither')?Math.max(1,pv(F.dither.p,'escala',tq)):1);
  f1(PB,'half_',Pv('semitono','mix'));f1(PB,'halfSz',on('semitono')?Math.max(2,pv(F.semitono.p,'tam',tq)):8);f1(PB,'halfAng',Pv('semitono','ang')*Math.PI/180);
  f1(PB,'ana',Pv('analogico','cant'));f1(PB,'anaType',F.analogico.p.tipo.v==='CRT'?1:0);f1(PB,'anaLines',Pv('analogico','lineas'));f1(PB,'anaCurve',Pv('analogico','curva'));f1(PB,'anaPh',u*2);
  f1(PB,'leak',Pv('luz','cant'));f1(PB,'leakWarm',Pv('luz','calidez'));f1(PB,'leakPh',TAU*Math.max(1,Math.round(Pv('luz','vueltas')))*u);f1(PB,'burn',Pv('luz','quemado'));
  f1(PB,'grain',Pv('grano','cant'));f1(PB,'grainSz',{'35 mm':1,'16 mm':2,'Super 8':3}[F.grano.p.formato.v]||1);f1(PB,'gseed',(Math.floor(t*30)+seedOff*7)%251);f1(PB,'vig',Pv('grano','vin'));
  gl.drawArrays(gl.TRIANGLES,0,3);
  g.cur=1-g.cur;
  if(!postOn)return {tex:g.outB.tex,fb:g.outB.fb,flip:0};
  let from=g.outB;const hit=on('golpe')?beatHit(F.golpe.p,tq):null,force=hit?Pv('golpe','cant')*hit.amt:0;
  if(hit&&hit.m===5){const fresh=!g.frz;if(fresh)g.frz=mkTarget();/* freeze: keep the frame from the start of the hit */
    if(fresh||g.frzN!==hit.n){g.frzN=hit.n;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,g.outB.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,g.frz.fb);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);}
    if(force>.5)from=g.frz;}
  const LT=F.letras.p,set=LT.juego.v,at=on('letras')?letterAtlas(set==='Texto propio'?String(LT.txt.v).replace(/\s+/g,' ').slice(0,63).trim()+' ':LET_JUEGOS[set]):null;
  gl.bindFramebuffer(gl.FRAMEBUFFER,g.post.fb);gl.viewport(0,0,w,h);gl.useProgram(PY);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,at?at.tex:dummy2);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,from.tex);
  i1(PY,'tex',2);i1(PY,'atlas',1);f2(PY,'res',w,h);f1(PY,'kres',k);
  f1(PY,'acMix',Pv('acido','mix'));f1(PY,'acN',Pv('acido','bandas'));f1(PY,'acPh',Math.round(Pv('acido','vueltas'))*u);f1(PY,'acLv',Math.max(2,Math.round(Pv('acido','niveles'))));f1(PY,'acEdge',Pv('acido','borde'));(ACID[F.acido.p.paleta.v]||ACID['Arcoíris']).forEach((c,i)=>f3(PY,'p'+i,hex3(c)));
  f1(PY,'ltMix',Pv('letras','mix'));f1(PY,'ltSize',Math.max(4,Pv('letras','tam')));f1(PY,'ltMode',set==='Signos'?0:set==='Ceros y unos'?2:1);f1(PY,'ltCount',at?at.n:1);f1(PY,'ltOwn',LT.tinta.v==='Un color'?1:0);f3(PY,'ltCol',hex3(LT.color.v));f1(PY,'ltBg',Pv('letras','fondo'));f1(PY,'ltCon',Pv('letras','contraste'));
  {const m=Pv('rayos','mov');f1(PY,'ryAmt',Pv('rayos','cant'));f1(PY,'ryTh',Pv('rayos','umbral'));f1(PY,'ryLen',Pv('rayos','largo'));f1(PY,'ryDark',Pv('rayos','oscuro'));f3(PY,'ryCol',hex3(F.rayos.p.color.v));f2(PY,'ryC',.5+Pv('rayos','x')+.3*m*Math.sin(TAU*u),.5-Pv('rayos','y')+.08*m*Math.cos(TAU*u));}
  f1(PY,'hit',hit&&hit.m!==5?force:0);f1(PY,'hitMode',hit?hit.m:0);f1(PY,'hitTh',Pv('golpe','nivel'));f3(PY,'hitCol',hex3(F.golpe.p.color.v));
  gl.drawArrays(gl.TRIANGLES,0,3);
  return {tex:g.post.tex,fb:g.post.fb,flip:0};
}
function composite(o,op,mode,matte,mMode){
  gl.bindFramebuffer(gl.FRAMEBUFFER,ACC[1-acur].fb);gl.viewport(0,0,RES.w,RES.h);gl.useProgram(PC);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ACC[acur].tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,o.tex);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,matte?matte.tex:dummy2);
  i1(PC,'base',0);i1(PC,'lay',1);i1(PC,'mat',2);f1(PC,'op',op);f1(PC,'mode',mode);f1(PC,'flipL',o.flip);f1(PC,'mMode',matte?mMode:0);f1(PC,'flipM',matte?matte.flip:0);
  gl.drawArrays(gl.TRIANGLES,0,3);acur=1-acur;
}
/* scene crossfade: the last finished frame fades out over the new scene */
let LASTFIN=null;const XF={tex:null,t0:0,dur:0,on:false};
function xfCapture(sec){if(!gl||!LASTFIN||!(sec>0)||LASTFIN.ver!==RES.ver)return;gl.activeTexture(gl.TEXTURE0);
  if(!XF.tex){XF.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,XF.tex);tp(gl.TEXTURE_2D);}else gl.bindTexture(gl.TEXTURE_2D,XF.tex);
  gl.bindFramebuffer(gl.FRAMEBUFFER,LASTFIN.fb);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,RES.w,RES.h,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  XF.t0=performance.now();XF.dur=sec*1000;XF.on=true;}
function render(t){
  if(!gl)return;
  const M=timeAt(S.master.fx,t),k=comp.width/W;
  gl.bindFramebuffer(gl.FRAMEBUFFER,ACC[acur].fb);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
  let prevOut=null;const Ls=S.layers,OUTS=new Map();
  /* each layer is drawn at most once per frame; one that deforms another is drawn first. A loop between layers falls back to the image itself */
  const modFor=X=>{if(!X.fx.deforma.on)return null;const i=Ls.findIndex(l=>l.id===X.fx.deforma.p.con.v);return i<0||Ls[i]===X?null:layerOut(i);};
  const layerOut=i=>{if(OUTS.has(i))return OUTS.get(i);OUTS.set(i,null);const L=Ls[i],mod=modFor(L),{tq,step}=timeAt(L.fx,M.tq);
    const g=inst(L),key=mediaKey(L,tq),keep=(!!key&&g.key===key)||videoDirect(L,g,tq);g.key=key;
    if(!keep){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,comp.width,comp.height);ctx.setTransform(k,0,0,k,0,0);
      DRAW[L.type](ctx,L.p,tq,L);}
    let o;
    if(anyFx(L.fx))o=runChain(L,L.fx,tq,t,step,{kind:'canvas',mod,keep},i*17+3);
    else{gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,g.src.tex);if(!keep)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,comp);o={tex:g.src.tex,fb:g.src.fb,flip:1};}
    OUTS.set(i,o);return o;};
  for(let i=0;i<Ls.length;i++){
    const L=Ls[i],next=Ls[i+1],asMatte=!!(next&&next.vis&&next.p.mascara.v!=='Ninguna');
    if(!L.vis&&!asMatte){prevOut=null;continue;}
    const o=layerOut(i);
    if(L.vis&&!asMatte){const mm=MATTES.indexOf(L.p.mascara.v),{tq}=timeAt(L.fx,M.tq);composite(o,clamp(pv(L.p,'opac',tq)),BLENDS.indexOf(L.p.blend.v),mm>0&&i>0?prevOut:null,mm);}
    prevOut=o;
  }
  let fin={tex:ACC[acur].tex,fb:ACC[acur].fb,flip:0};
  if(anyFx(S.master.fx))fin=runChain(S.master,S.master.fx,M.tq,t,M.step,{kind:'tex',tex:fin.tex,fb:fin.fb,mod:modFor(S.master)},1);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,RES.w,RES.h);gl.useProgram(PD);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,fin.tex);i1(PD,'tex',0);gl.drawArrays(gl.TRIANGLES,0,3);
  LASTFIN={fb:fin.fb,ver:RES.ver};
  if(XF.on){const u=(performance.now()-XF.t0)/XF.dur;if(u>=1)XF.on=false;else{const a=1-u*u*(3-2*u);gl.enable(gl.BLEND);gl.blendColor(0,0,0,a);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.bindTexture(gl.TEXTURE_2D,XF.tex);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);}}
}
let refreshQ=0;
function refresh(){if(S.playing||OUT||refreshQ)return;refreshQ=requestAnimationFrame(()=>{refreshQ=0;refreshNow();});}
function refreshNow(){
  if(S.playing||OUT)return;
  if(AUD.mode==='live'&&AUD.an){syncTime();return;}
  if(needsHistory()){resetAllFB();for(let i=HL+6;i>0;i--){const tt=S.t-i/FPS;render(((tt%S.dur)+S.dur)%S.dur);}}
  render(S.t);syncTime();updateLive();ambient();postAudio(S.t);meters();
}
const amb=document.createElement('canvas');amb.width=2;amb.height=1;const actx2=amb.getContext('2d',{willReadFrequently:true});
function ambient(){if(OUT)return;try{actx2.drawImage(out,0,0,2,1);const d=actx2.getImageData(0,0,2,1).data;const c=i=>'#'+[d[i],d[i+1],d[i+2]].map(x=>x.toString(16).padStart(2,'0')).join('');
  document.documentElement.style.setProperty('--a1',c(0));document.documentElement.style.setProperty('--a2',c(4));}catch(e){}}

/* ================= layers panel ================= */
const fxCount=L=>FXU.filter(u=>L.fx[u.id].on).length;
function layerRow(L){
  const n=fxCount(L),sub=L.type==='master'?`${n?n+' efecto'+(n>1?'s':''):'Sin efectos'} sobre todo`:(n?`${n} efecto${n>1?'s':''}`:'Sin efectos')+(L.type!=='master'&&L.p.mascara.v!=='Ninguna'?', con máscara':'');
  const hue=HUE.fuentes;
  if(L.type==='master')return `<li class="lrow master${S.selL==='master'?' sel':''}" data-lid="master" style="--hue:#fff"><button class="lname"><span class="lic">${IC.master}</span><span class="lt"><b>Salida general</b><small>${esc(sub)}</small></span></button></li>`;
  return `<li class="lrow${S.selL===L.id?' sel':''}${L.vis?'':' hid'}${JUST.has(L.id)?' nueva':''}" data-lid="${L.id}" style="--hue:${hue}">
   <button class="grip" aria-label="Mover ${esc(L.name)} (o Alt + flechas)">${IC.grip}</button>
   <button class="eye" aria-pressed="${L.vis}" aria-label="${L.vis?'Ocultar':'Mostrar'} ${esc(L.name)}" data-learn="vis">${L.vis?IC.eye:IC.eyeoff}</button>
   <button class="lname"><span class="lic">${IC[L.type]}</span><span class="lt"><b>${esc(L.name)}</b><small>${esc(sub)}</small></span>${keyBadge(L)}</button>
   <button class="ib ld" aria-label="Duplicar ${esc(L.name)}" title="Duplicar (Ctrl+D)">${IC.dup}</button>
   <button class="ib lx" aria-label="Eliminar ${esc(L.name)}">${IC.x}</button></li>`;
}
/* los Fondos son la base: no tienen tecla y nunca se apagan al tocar, así la pantalla no queda en negro */
const keyLayers=()=>[...S.layers].reverse().filter(l=>l.type!=='fondo');
/* the inspector switch of the open layer follows the eye, the keys and the pads */
function inspVis(){const L=selLayer(),b=$('#uSwitch');if(b&&S.tab==='fuente'&&L&&L.type!=='master'&&b.getAttribute('aria-checked')!==String(L.vis))buildInsp();}
function keyBadge(L){if(!KEYS.on)return '';const i=keyLayers().indexOf(L);if(i<0||i>11)return '';return `<span class="keys" title="Tecla para mostrar solo esta capa">${i<9?`<kbd>${i+1}</kbd>`:''}<kbd>${KEYLBL[i]}</kbd></span>`;}
function buildLayers(){if(OUT)return;$('#llist').innerHTML=layerRow(S.master)+[...S.layers].reverse().map(layerRow).join('');updateDrawMode();}
const addRow=$('#addRow');
if(!OUT){
addRow.innerHTML=SRC.map(t=>`<button data-add="${t}" style="--hue:${HUE.fuentes}">${IC[t]}${U[t].name}</button>`).join('');
$('#addBtn').addEventListener('click',()=>{addRow.hidden=!addRow.hidden;$('#addBtn').setAttribute('aria-expanded',!addRow.hidden);});
addRow.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const type=b.dataset.add;
  const vis=BIN.filter(b=>b.kind!=='model'),ms=BIN.filter(b=>b.kind==='model');
  if(type==='modelo'&&!ms.length){$('#modelIn').click();addRow.hidden=true;return;}
  const L=newLayer(type,type==='media'?{clip:0}:type==='modelo'?{clip:ms[ms.length-1].id}:type==='fondo'?FONDO_BASE:{});if(type==='modelo')rigFresh(L);placeNew([L]);
  S.tab='fuente';S.selU=type;addRow.hidden=true;layerAdded(L);syncVideos();buildLayers();buildCats();buildBrowser();buildInsp();buildBin();custom();refresh();newToast([L],type==='fondo'?'Fondo nuevo abajo de todo, en negro con el logo. Elegí Sólido para dejarlo solo negro.':type==='media'?'Capa de media nueva, transparente. Elegí qué mostrar en la galería.':'');if(type==='media')setTimeout(mediaGalFocus,60);});
}
function selectLayer(id){const L=layerById(id);if(!L)return;S.selL=id;if(L.type==='master'){if(S.tab==='fuente')S.tab='tiempo';if(SRC.includes(S.selU))S.selU=firstFx(L)||'grano';}
  else if(S.tab==='fuente')S.selU=L.type;else if(SRC.includes(S.selU))S.selU=firstFx(L)||'tiempo';
  buildLayers();buildCats();buildBrowser();buildInsp();buildBin();persist();}
const firstFx=L=>FXU.find(u=>L.fx[u.id].on)?.id;
function deleteLayer(id){const i=S.layers.findIndex(l=>l.id===id);if(i<0)return;const [L]=S.layers.splice(i,1);
  if(S.selL===id){const nx=S.layers[Math.min(i,S.layers.length-1)];S.selL=nx?nx.id:'master';if(!nx||S.tab==='fuente'){S.tab=nx?'fuente':'tiempo';S.selU=nx?nx.type:'grano';}}
  syncVideos();buildLayers();buildCats();buildBrowser();buildInsp();buildBin();custom();refresh();
  toast(`Capa eliminada: ${L.name}.`,{label:'Deshacer',fn:()=>{S.layers.splice(i,0,L);S.selL=L.id;syncVideos();buildLayers();buildCats();buildBrowser();buildInsp();custom();refresh();}});
  setTimeout(()=>{if(!S.layers.includes(L)){freeInst(L);auxSweep();}},6000);}
/* Duplicar capa: la copia entra justo arriba de la original, con los mismos efectos, animaciones y máscara.
   En una capa de media pregunta si la copia usa el mismo video o uno nuevo (que se elige en la galería). */
let DUPID=null;
function askDup(id){const L=layerById(id);if(!L||L.type==='master')return;
  if(L.type!=='media'||!clipOf(L)){dupLayer(id,false);return;}
  const v=clipOf(L).kind==='video';DUPID=id;
  $('#dupT').textContent=v?'¿Mismo video o uno nuevo?':'¿Misma imagen o una nueva?';
  $('#dupInfo').textContent=`La copia de “${L.name}” mantiene todos sus efectos. Podés dejarle el mismo ${v?'video':'archivo'} o cambiarlo por otro.`;
  $('#dupSame').textContent=v?'Mismo video':'Misma imagen';$('#dupNew').textContent=v?'Cargar otro video':'Cargar otra imagen';
  $('#dupAsk').classList.add('open');setTimeout(()=>$('#dupNew').focus(),50);}
function closeDup(){DUPID=null;$('#dupAsk').classList.remove('open');}
function dupLayer(id,swap){const src=layerById(id),i=S.layers.indexOf(src);if(!src||i<0)return;
  const c=JSON.parse(JSON.stringify({p:src.p,fx:src.fx},(k,v)=>k==='_g'?undefined:v));
  const L={id:'L'+(lidN++),type:src.type,vis:true,name:src.name,p:c.p,fx:c.fx};
  if(swap){L.p.clip.v=0;L.name=layerName('media',0);}else L.name=(src.name.replace(/ \(copia\)$/,'')+' (copia)').slice(0,60);
  S.layers.splice(i+1,0,L);S.selL=L.id;S.tab='fuente';S.selU=L.type;
  JUST=new Set([L.id]);clearTimeout(justT);justT=setTimeout(()=>{JUST=new Set();$('#llist')?.querySelectorAll('.lrow.nueva').forEach(r=>r.classList.remove('nueva'));},2400);
  layerAdded(L);syncVideos();buildLayers();buildCats();buildBrowser();buildInsp();buildBin();custom();refresh();
  requestAnimationFrame(()=>$('#llist .lrow.nueva')?.scrollIntoView({block:'nearest',behavior:'smooth'}));
  const undo={label:'Deshacer',fn:()=>{if(S.layers.includes(L))deleteLayerQuiet(L);}};
  if(swap){toast('Copia lista con los mismos efectos. Elegí el archivo nuevo (o uno de la galería).',undo);document.querySelector('#insp [data-upmedia]')?.click();setTimeout(mediaGalFocus,60);}
  else toast('Capa duplicada: '+src.name,undo);}
function deleteLayerQuiet(L){const i=S.layers.indexOf(L);if(i<0)return;S.layers.splice(i,1);if(S.selL===L.id){const nx=S.layers[Math.min(i,S.layers.length-1)]||S.layers[i-1];S.selL=nx?nx.id:'master';S.selU=nx?nx.type:'grano';S.tab=nx?'fuente':'tiempo';}
  syncVideos();buildLayers();buildCats();buildBrowser();buildInsp();buildBin();custom();refresh();setTimeout(()=>{if(!S.layers.includes(L)){freeInst(L);auxSweep();}},6000);}
if(!OUT){
$('#dupSame').addEventListener('click',()=>{const id=DUPID;closeDup();dupLayer(id,false);});
$('#dupNew').addEventListener('click',()=>{const id=DUPID;closeDup();dupLayer(id,true);});
$('#dupNo').addEventListener('click',closeDup);
$('#dupAsk').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeDup();}});
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey||e.key.toLowerCase()!=='d'||e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('.veil.open'))return;
  const L=layerById(S.selL);if(!L||L.type==='master')return;e.preventDefault();askDup(L.id);});
}
function moveLayer(id,to){const i=S.layers.findIndex(l=>l.id===id);if(i<0)return;to=clamp(to,0,S.layers.length-1);if(to===i)return;const [L]=S.layers.splice(i,1);S.layers.splice(to,0,L);buildLayers();custom();refresh();}
const llist=$('#llist');let ldrag=null;
if(!OUT){
llist.addEventListener('click',e=>{if(ldrag?.moved)return;const row=e.target.closest('.lrow');if(!row)return;const id=row.dataset.lid,L=layerById(id);
  if(e.target.closest('.eye')){L.vis=!L.vis;syncVideos();buildLayers();inspVis();custom();refresh();return;}
  if(e.target.closest('.lx')){deleteLayer(id);return;}
  if(e.target.closest('.ld')){askDup(id);return;}
  if(e.target.closest('.grip'))return;
  selectLayer(id);});
llist.addEventListener('keydown',e=>{const row=e.target.closest('.lrow');if(!row||row.dataset.lid==='master'||!e.altKey||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();
  const id=row.dataset.lid,i=S.layers.findIndex(l=>l.id===id);moveLayer(id,i+(e.key==='ArrowUp'?1:-1));llist.querySelector(`[data-lid="${id}"] .grip`)?.focus();});
llist.addEventListener('pointerdown',e=>{const grip=e.target.closest('.grip');if(!grip||e.button!==0)return;e.preventDefault();const row=grip.closest('.lrow');
  const rows=[...llist.querySelectorAll('.lrow:not(.master)')];const idx=rows.indexOf(row);const rh=row.getBoundingClientRect().height+3;
  grip.setPointerCapture(e.pointerId);ldrag={row,rows,idx,rh,y0:e.clientY,to:idx,moved:false};row.classList.add('dragging');rows.forEach(r=>{if(r!==row)r.classList.add('shift');});});
llist.addEventListener('pointermove',e=>{if(!ldrag)return;const d=ldrag,dy=e.clientY-d.y0;if(Math.abs(dy)>3)d.moved=true;
  const lo=-d.idx*d.rh,hi=(d.rows.length-1-d.idx)*d.rh;const rb=(x,lim)=>lim+(x-lim)*.25;const y=dy<lo?rb(dy,lo):dy>hi?rb(dy,hi):dy;
  d.row.style.transform=`translateY(${y}px)`;d.to=clamp(Math.round(d.idx+dy/d.rh),0,d.rows.length-1);
  d.rows.forEach((r,j)=>{if(r===d.row)return;let s=0;if(d.to>d.idx&&j>d.idx&&j<=d.to)s=-d.rh;if(d.to<d.idx&&j<d.idx&&j>=d.to)s=d.rh;r.style.transform=s?`translateY(${s}px)`:'';});});
const endL=()=>{if(!ldrag)return;const d=ldrag;const id=d.row.dataset.lid;
  if(d.to!==d.idx){const n=S.layers.length;moveLayer(id,n-1-d.to);}else{d.rows.forEach(r=>{r.style.transform='';r.classList.remove('dragging','shift');});}
  setTimeout(()=>{ldrag=null;},0);};
llist.addEventListener('pointerup',endL);llist.addEventListener('pointercancel',endL);
}

/* ================= tabs, tiles, inspector ================= */
/* tabs on the QWERTY row: Q source, W time, E motion, R distortion, T color, Y texture, U active, I automation.
   Pressing the key of the open tab again jumps to the next effect of that family (the ones turned on first). */
const TABKEYS=['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI'],TABLBL=['Q','W','E','R','T','Y','U','I'];
const tabIds=()=>['fuente',...CATS.map(c=>c[0]),'activos','auto'];
function tabKey(i){const id=tabIds()[i],L=selLayer();if(!id)return;if(id==='fuente'&&L.type==='master'){toast('Elegí una capa para ver su fuente.');return;}
  if(S.tab===id&&id!=='fuente'&&id!=='auto'){const pool=id==='activos'?FXU.filter(u=>L.fx[u.id].on):FXU.filter(u=>u.cat===id);
    const on=pool.filter(u=>L.fx[u.id].on),list=on.length>1||id==='activos'?on:pool;if(list.length<2&&!(list.length===1&&list[0].id!==S.selU))return;
    const k=list.findIndex(u=>u.id===S.selU);S.selU=list[(k+1)%list.length].id;buildBrowser();buildInsp();persist();return;}
  $(`#cats [data-cat="${id}"]`)?.click();}
function buildCats(){if(OUT)return;
  const L=selLayer();let autos=0;eachAuto(()=>autos++);
  const kb=i=>`<kbd class="tk" aria-hidden="true">${TABLBL[i]}</kbd>`,ks=i=>` aria-keyshortcuts="${TABLBL[i]}" title="Tecla ${TABLBL[i]}"`;
  $('#cats').innerHTML=(L.type!=='master'?`<button data-cat="fuente" style="--hue:${HUE.fuentes}" aria-pressed="${S.tab==='fuente'}"${ks(0)}><i></i>${esc(U[L.type].name)}${kb(0)}</button>`:'')
    +CATS.map(([id,name,hue],j)=>`<button data-cat="${id}" style="--hue:${hue}" aria-pressed="${S.tab===id}"${ks(j+1)}><i></i>${name}${kb(j+1)}</button>`).join('')
    +`<button data-cat="activos" aria-pressed="${S.tab==='activos'}"${ks(6)}>Activos <em>${fxCount(L)}</em>${kb(6)}</button><button data-cat="auto" aria-pressed="${S.tab==='auto'}"${ks(7)}>Automatización <em>${autos}</em>${kb(7)}</button>`;
  $('#panel').classList.toggle('srcmode',S.tab==='fuente');}
function tileHTML(L,u){const st=L.fx[u.id];return `<div class="tile${st.on?' on':''}${S.selU===u.id?' sel':''}" style="--hue:${HUE[u.cat]}" data-u="${u.id}">
  <button class="tsel" aria-label="${esc(u.name)}: ajustar">${IC[u.id]}<span>${esc(u.name)}</span></button>
  <button class="tpow" role="switch" aria-checked="${st.on}" aria-label="${st.on?'Apagar':'Encender'} ${esc(u.name)}" data-learn="fx"><i></i></button></div>`;}
function buildBrowser(){if(OUT)return;
  const b=$('#browser'),L=selLayer();
  if(S.tab==='auto'){b.innerHTML=autosHTML();return;}if(S.tab==='fuente'){b.innerHTML='';return;}
  const list=S.tab==='activos'?FXU.filter(u=>L.fx[u.id].on):FXU.filter(u=>u.cat===S.tab);
  b.innerHTML=list.length?`<div class="tiles">${list.map(u=>tileHTML(L,u)).join('')}</div>`:`<p class="empty">Esta capa no tiene efectos encendidos. Elegí una familia y prendé uno con el punto de su esquina.</p>`;}
function knobHTML(lid,u,c){const [k,,label,min,max]=c;return `<div class="kn${MIDIMAP[`param:${lid}:${u}:${k}`]?' mapped':''}" data-l="${lid}" data-u="${u}" data-k="${k}" data-lbl="${esc(label)}" data-learn="param">
  <div class="knob" role="slider" tabindex="0" aria-label="${esc(U[u].name+', '+label)}" aria-valuemin="${min}" aria-valuemax="${max}">
   <svg viewBox="0 0 72 72" aria-hidden="true"><circle class="r trk" cx="36" cy="36" r="32" pathLength="360"/><circle class="r mr" cx="36" cy="36" r="35" pathLength="360"/><circle class="r val" cx="36" cy="36" r="32" pathLength="360"/><circle class="live" cx="36" cy="4" r="3"/></svg>
   <span class="disc"><i></i></span></div><button class="kl" type="button" aria-label="Animar ${esc(label)}">${esc(label)}</button></div>`;}
function ctlHTML(P,u,c){
  const [k,type,label,opts]=c,v=P[k].v;
  if(type==='sel'&&u==='trama'&&k==='forma'){const grp=(t,list)=>`<div class="trg"><small>${t}</small><div class="opts trgal" data-k="forma">${list.map(o=>{const th=tramaThumb(o);return `<button data-v="${esc(o)}" aria-pressed="${o===v}" title="${esc(o)}">${th?`<img src="${th}" alt="">`:''}<span>${esc(o)}</span></button>`;}).join('')}</div></div>`;
    return `<div class="fld" style="flex-basis:100%"><span>${esc(label)}</span>${grp('Formas',TR_FORMAS)}${grp('Texturas',TR_TEX)}</div>`;}
  if(type==='sel')return `<div class="fld"${k==='fuente'?' style="flex-basis:100%"':''}><span>${esc(label)}</span><div class="opts" data-k="${k}">${opts.map(o=>`<button data-v="${esc(o)}" aria-pressed="${o===v}"${k==='fuente'?` style="font-family:'${esc(o)}'"`:''}>${esc(o)}</button>`).join('')}</div>${k==='fuente'?`<form class="link gfont" data-gfont="1"><input type="text" name="gf" placeholder="Nombre o enlace de Google Fonts" aria-label="Fuente de Google Fonts" autocomplete="off" spellcheck="false"><button class="btn" type="submit">Agregar fuente</button></form>`:''}</div>`;
  if(type==='col')return `<label class="sw" data-k="${k}" style="--c:${esc(v)}"><input type="color" value="${esc(v)}"><i></i>${esc(label)}</label>`;
  if(type==='txt')return `<div class="fld" style="flex-basis:100%"><span>${esc(label)}</span><textarea class="ta" data-k="${k}" rows="2">${esc(v)}</textarea></div>`;
  if(type==='imgsel'){const P2=P;return `<div class="fld" style="flex-basis:100%"><span>${esc(label)}</span><div class="clips">${BIN.filter(b=>b.kind!=='model').map(b=>`<button data-img="${b.id}" aria-pressed="${b.id===v}" aria-label="${esc(b.name)}">${b.thumb?`<img src="${b.thumb}" alt="">`:''}</button>`).join('')}<label class="addimg">+ Subir imagen<input type="file" accept="image/*" data-upimg="1"></label></div>${!P2.forma||P2.forma.v==='Imagen'||P2.mapa.v!=='No'?(BIN.some(b=>b.id===v)?'':'<p class="note" style="margin:8px 0 0">Elegí o subí una imagen. Un logo en PNG con fondo transparente funciona muy bien.</p>'):''}</div>`;}
  if(type==='lsel'){const me=selLayer(),ls=S.layers.filter(l=>l!==me).reverse(),cur=v||'ruido',ok=cur==='ruido'||cur==='propia'||ls.some(l=>l.id===cur);
    return `<div class="fld" style="flex-basis:100%"><span>${esc(label)}</span><div class="opts" data-k="${k}">${[['ruido','Ruido'],['propia','La misma imagen']].map(([id,n])=>`<button data-v="${id}" aria-pressed="${id===cur||(!ok&&id==='propia')}">${n}</button>`).join('')}${ls.map(l=>`<button data-v="${esc(l.id)}" aria-pressed="${l.id===cur}">${esc(l.name)}</button>`).join('')}</div><p class="note" style="margin:8px 0 0">Podés ocultar la otra capa con el ojo: igual sigue deformando.</p></div>`;}
  if(type==='draw')return drawToolsHTML(selLayer());
  if(type==='nodes')return nodeToolsHTML(selLayer());
  if(type==='pin')return pinHTML();
  if(type==='model'){const ms=BIN.filter(b=>b.kind==='model');return `<div class="fld" style="flex-basis:100%"><span>${esc(label)}</span><div class="clips">${ms.map(b=>`<button data-model="${b.id}" aria-pressed="${b.id===v}" aria-label="${esc(b.name)}">${b.thumb?`<img src="${b.thumb}" alt="">`:''}</button>`).join('')}<label class="addimg">+ Subir modelo<input type="file" accept=".obj,.mtl,.glb,.gltf,.stl,.svg,image/*" multiple data-upmodel="1"></label></div>${u==='geo'?'<p class="note" style="margin:8px 0 0">Subí un objeto 3D (OBJ, GLB, STL o un logo SVG). Si tiene muchos polígonos, se simplifica solo.</p>':ms.length?'<p class="note" style="margin:8px 0 0">Arrastrá el objeto en el monitor para moverlo. Con <kbd>Shift</kbd> lo girás, con <kbd>Alt</kbd> lo rotás de costado y con la rueda del mouse lo acercás o alejás.</p>':'<p class="note" style="margin:8px 0 0">Subí un archivo OBJ, GLB, STL o un logo en SVG. Si el OBJ tiene materiales, subilo junto con su .mtl y sus texturas.</p>'}</div>`;}
  if(type==='clip'){const vis=BIN.filter(b=>b.kind!=='model').reverse(),none=!vis.some(b=>b.id===v);
    return `<div class="fld mgalf" style="flex-basis:100%"><span>${none?'Elegí qué mostrar':'Media'}</span>${none?`<p class="note">${vis.length?'La capa arranca transparente. Elegí algo de lo que ya cargaste o subí uno nuevo.':'La capa arranca transparente. Subí una imagen o un video.'}</p>`:''}<div class="mgal" role="group" aria-label="Media cargada">`
      +`<label class="mup"><input type="file" data-upmedia="1" multiple accept="image/*,video/*"><i>+</i><span>Subir nuevo</span></label>`
      +vis.map(b=>`<button data-clip="${b.id}" aria-pressed="${b.id===v}" title="${esc(b.name)}">${b.thumb?`<img src="${b.thumb}" alt="">`:'<em></em>'}<small>${b.kind==='video'?'Video':'Imagen'}</small><span>${esc(b.name.replace(/\.[^.]+$/,''))}</span></button>`).join('')
      +(none?'':`<button data-clip="0" aria-pressed="false" class="mnone"><em></em><span>Sin media</span></button>`)+`</div></div>`;}
  return '';}
/* the newer effects show only the controls their mode uses */
function fxHide(u,P,k){
  if(u==='orbe')return P.forma.v==='Bola'&&['rx','ry','giro'].includes(k);
  if(u==='letras')return (k==='txt'&&P.juego.v!=='Texto propio')||(k==='color'&&P.tinta.v!=='Un color');
  if(u==='golpe')return (k==='color'&&P.modo.v!=='Un color'&&P.modo.v!=='Variado')||(k==='nivel'&&!['Blanco y negro','Un color','Variado'].includes(P.modo.v));
  if(u==='deforma'){const n=P.con.v===''||P.con.v==='ruido';return ((k==='escala'||k==='vueltas')&&!n)||(k==='ang'&&P.modo.v!=='Empuje');}
  if(u==='escaner')return P.modo.v==='Quieto'?k==='vueltas':k==='pos';
  if(u==='derretir')return k==='ciclos'&&P.modo.v==='Quieto';
  if(u==='caleido')return k==='lados'&&P.modo.v.startsWith('Espejo');
  return false;}
const MODEFX=['letras','golpe','deforma','escaner','caleido','derretir'];
function buildInsp(){if(OUT)return;
  const L=selLayer(),uid=S.tab==='fuente'?L.type:S.selU,u=U[uid],box=$('#insp');
  if(!u||(S.tab!=='fuente'&&SRC.includes(uid))){box.innerHTML='';return;}
  const isSrc=SRC.includes(uid),P=isSrc?L.p:L.fx[uid].p,on=isSrc?L.vis:L.fx[uid].on;
  box.style.setProperty('--hue',HUE[u.cat]);box.classList.toggle('off',!on);
  const head=isSrc?`<div class="ihead"><div class="ico">${IC[uid]}</div><div><h2>${esc(L.name)}</h2><p>${esc(u.desc)}. Capa ${S.layers.length-S.layers.indexOf(L)} de ${S.layers.length}.</p></div>
      <button class="switch" id="uSwitch" role="switch" aria-checked="${L.vis}" aria-label="Mostrar capa"><i></i></button><button class="ib" id="uReset" aria-label="Restablecer ${esc(u.name)}">${IC.reset}</button></div>`
    :`<div class="ihead"><div class="ico">${IC[uid]}</div><div><h2>${esc(u.name)}</h2><p>${esc(u.desc)}. En ${esc(L.type==='master'?'la salida general':L.name)}.</p></div>
      <button class="switch" id="uSwitch" role="switch" aria-checked="${on}" aria-label="Encender ${esc(u.name)}"><i></i></button><button class="ib" id="uReset" aria-label="Restablecer ${esc(u.name)}">${IC.reset}</button></div>`;
  /* Fondo shows only what its style uses: Sólido is one color, Degradé three colors and the angle */
  const PTK=['marca','txt','img','pcol','popac','pesp','pgiro'],FHIDE={'Patrón':['c2','c3','c4','lob','ang'],'Sólido':['c2','c3','c4','tam','mov','lob','ang',...PTK],'Degradé':['c4','tam','mov','lob',...PTK],'Manchas':['lob','ang',...PTK],'Recortes':['ang',...PTK]};
  const fHide=k=>(FHIDE[P.estilo?.v]||[]).includes(k)||(k==='txt'&&P.marca?.v!=='Texto')||(k==='img'&&P.marca?.v!=='Imagen');
  /* Trama: textures do not use the tint option, and their knobs mean scale, thickness, motion and distortion */
  const trTex=uid==='trama'&&TR_TEX.includes(P.forma?.v),TRLBL={n:'Escala',tam:'Grosor',ola:'Movimiento',desf:'Distorsión'};
  const shown=c=>!(uid==='fondo'&&fHide(c[0]))&&!(uid==='trama'&&c[0]==='tenir'&&P.forma?.v!=='Imagen')&&!(uid==='geo'&&geoHide(P,c[0]))&&!(uid==='modelo'&&rigHide(P,c[0]))&&!fxHide(uid,P,c[0]);
  const others=u.c.filter(c=>c[1]!=='knob'&&shown(c)),knobs=u.c.filter(c=>c[1]==='knob'&&shown(c)).map(c=>trTex&&TRLBL[c[0]]?[c[0],c[1],TRLBL[c[0]],...c.slice(3)]:uid==='modelo'&&RIGK.includes(c[0])?[c[0],c[1],rigLabel(L,c),...c.slice(3)]:uid==='geo'&&/^cant\d$/.test(c[0])?[c[0],c[1],c[0].slice(4)+'. '+P['paso'+c[0].slice(4)].v,...c.slice(3)]:c);
  const note=isSrc&&L.p.mascara.v!=='Ninguna'?`<p class="note">Esta capa se ve solo donde la capa de abajo tiene ${L.p.mascara.v.startsWith('Alfa')?'forma':'luz'}; la de abajo deja de verse.</p>`:'';
  const fnote=uid==='fondo'&&P.estilo?.v==='Patrón'?'<p class="note">Fondo de base: queda siempre debajo y no se apaga con las teclas. Para dejar solo negro, elegí <b>Sólido</b>. Para sacarlo, tocá el ojo de la capa Fondo.</p>':'';
  box.innerHTML=`${head}<div class="icontent">${note}${fnote}
    ${u.presets?`<div class="presets">${Object.entries(GMAPS).map(([n,g])=>`<button data-preset="${esc(n)}" style="--g0:${g[0]};--g1:${g[1]};--g2:${g[2]}"><i></i>${esc(n)}</button>`).join('')}</div>`:''}
    ${uid==='media'&&clipOf(L)?`<div class="row"><div class="fld" style="flex-basis:100%"><span>Fondo</span><div class="opts"><button data-croma="on" aria-pressed="${L.fx.croma.on}">Quitar fondo (croma)</button>${L.fx.croma.on?'<button data-croma="go">Ajustar croma</button>':''}</div></div></div>`:''}
    ${uid==='croma'?`<div class="row"><div class="fld" style="flex-basis:100%"><span>Buscar el color</span><div class="opts"><button data-croma="pick" aria-pressed="${!!(KPICK&&KPICK.lid===L.id)}">Tomar del monitor</button><button data-croma="auto">Detectar el fondo</button></div></div></div>${L.type==='master'?'<p class="note">En la salida general el croma borra ese color de todo. Suele andar mejor prendido en la capa del video.</p>':''}`:''}
    ${uid==='golpe'?'<p class="note">Sigue el tempo y nunca pasa de tres destellos por segundo. Aun así, avisá al público que hay luces intermitentes.</p>':''}
    ${uid==='geo'?`<div class="row"><div class="fld" style="flex-basis:100%"><span>Recetas</span><div class="opts" data-receta-box="1">${Object.keys(GEO_RECETAS).map(n=>`<button data-receta="${esc(n)}">${esc(n)}</button>`).join('')}</div></div></div>`:''}
    ${rigOf(L)?`<div class="fld rigf" style="flex-basis:100%"><span>Partes de ${esc(rigOf(L).name)}</span><p class="note" style="margin:0">Con esta capa elegida, las 8 perillas del controlador MIDI mueven estas partes.</p></div><div class="knobs">${knobs.filter(c=>RIGK.includes(c[0])).map(c=>knobHTML(L.id,uid,c)).join('')}</div>`:''}
    ${others.length?`<div class="row">${others.map(c=>ctlHTML(P,uid,uid==='modelo'&&rigOf(L)&&P.material.v==='Realista'&&c[1]==='col'?[c[0],c[1],c[0]==='color'?'Color de luces':'Color de motores']:c)).join('')}</div>`:''}
    <div class="knobs">${knobs.filter(c=>!(uid==='modelo'&&RIGK.includes(c[0]))).map(c=>knobHTML(L.id,uid,c)).join('')}</div></div>`;
  box.querySelectorAll('.kn').forEach(paintKnob);collectLive();updateDrawMode();}
if(!OUT){
$('#cats').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;S.tab=b.dataset.cat;const L=selLayer();
  if(S.tab==='fuente')S.selU=L.type;else if(CATS.some(c=>c[0]===S.tab)&&(SRC.includes(S.selU)||U[S.selU].cat!==S.tab))S.selU=(FXU.find(u=>u.cat===S.tab&&L.fx[u.id].on)||FXU.find(u=>u.cat===S.tab)).id;
  else if(SRC.includes(S.selU))S.selU=firstFx(L)||'tiempo';
  buildCats();buildBrowser();buildInsp();persist();});
$('#browser').addEventListener('click',e=>{const L=selLayer();
  const tile=e.target.closest('.tile');if(tile){const id=tile.dataset.u;if(e.target.closest('.tpow')){toggleFx(L.id,id);if(L.fx[id].on&&S.tab!=='activos'){S.selU=id;buildBrowser();buildInsp();}}else{S.selU=id;buildBrowser();buildInsp();persist();}return;}
  const li=e.target.closest('li[data-k]');if(li){if(e.target.closest('.ib')){const p=getP(li.dataset.l,li.dataset.u)[li.dataset.k];delete p.a;delete p.rec;buildCats();buildBrowser();buildInsp();custom();refresh();}
    else{selectLayer(li.dataset.l);if(SRC.includes(li.dataset.u)){S.tab='fuente';}else{S.tab=U[li.dataset.u].cat;S.selU=li.dataset.u;}buildCats();buildBrowser();buildInsp();}}});
}
function toggleFx(lid,uid,v){const L=layerById(lid);if(!L)return;const f=L.fx[uid];f.on=v??!f.on;
  if(uid==='croma'&&f.on&&L.type==='media'&&f.p.color.v===DEF.croma.color){const c=keyDetect(L);if(c)f.p.color.v=c;}if(uid==='deforma'){if(f.on&&!f.p.con.v){const o=[...S.layers].reverse().find(l=>l!==L&&l.vis&&l.type!=='fondo');f.p.con.v=o?o.id:'ruido';}syncVideos();}if(['eco','datamosh','desfase','feed'].includes(uid))resetAllFB();
  buildLayers();buildCats();if(S.selL===lid){buildBrowser();if(S.selU===uid||S.tab==='activos')buildInsp();}custom();refresh();}

/* knobs */
function paintKnob(kn){
  const P=getP(kn.dataset.l,kn.dataset.u);if(!P)return;const k=kn.dataset.k,c=ctrl(kn.dataset.u,k),min=c[3],max=c[4],p=P[k],f=clamp((p.v-min)/(max-min));
  const knob=kn.firstElementChild;knob.setAttribute('aria-valuenow',p.v);knob.setAttribute('aria-valuetext',fmt(p.v,c[5]));
  kn.querySelector('.val').style.strokeDasharray=`${(270*f).toFixed(2)} 360`;kn.querySelector('.disc').style.transform=`rotate(${(-135+270*f).toFixed(2)}deg)`;
  const r=modRange(p),mr=kn.querySelector('.mr');
  if(r){const a=clamp((r[0]-min)/(max-min)),b=clamp((r[1]-min)/(max-min));mr.style.strokeDasharray=`${(270*(b-a)).toFixed(2)} 360`;mr.style.strokeDashoffset=`${(-270*a).toFixed(2)}`;}else mr.style.strokeDasharray='0 360';
  kn.classList.toggle('anim',!!r);}
let LIVE=[];
function collectLive(){LIVE=[...document.querySelectorAll('#insp .kn.anim')].map(kn=>({dot:kn.querySelector('.live'),l:kn.dataset.l,u:kn.dataset.u,k:kn.dataset.k,c:ctrl(kn.dataset.u,kn.dataset.k)}));}
function updateLive(){for(const Li of LIVE){const L=layerById(Li.l),P=getP(Li.l,Li.u);if(!L||!P)continue;const tq=layerTime(L,S.t).tq,v=pv(P,Li.k,tq),f=clamp((v-Li.c[3])/(Li.c[4]-Li.c[3])),ang=(135+270*f)*Math.PI/180;
  Li.dot.setAttribute('cx',(36+32*Math.cos(ang)).toFixed(2));Li.dot.setAttribute('cy',(36+32*Math.sin(ang)).toFixed(2));}}
function knobLabel(kn,show){const b=kn.querySelector('.kl'),c=ctrl(kn.dataset.u,kn.dataset.k);clearTimeout(kn._t);
  if(show){b.textContent=fmt(getP(kn.dataset.l,kn.dataset.u)[kn.dataset.k].v,c[5]);kn.classList.add('drag');}else kn._t=setTimeout(()=>{b.textContent=kn.dataset.lbl||c[2];kn.classList.remove('drag');},650);}
let lastRec={},autosDirty=false;
function setParam(lid,u,k,val,kn){
  const P=getP(lid,u);if(!P)return;const c=ctrl(u,k),min=c[3],max=c[4],step=c[5];val=+clamp(Math.round(val/step)*step,min,max).toFixed(4);
  const p=P[k];if(p.v===val&&!(S.rec&&S.playing))return;p.v=val;
  const L=layerById(lid),active=SRC.includes(u)?L.vis:L.fx[u].on;
  if(S.rec&&S.playing&&active){const n=N();if(!p.rec)p.rec=new Array(n).fill(null);if(!p.a||p.a.m!=='Grabado')p.a={m:'Grabado'};
    const i=Math.floor(layerTime(L,S.t).tq*FPS)%n,key=lid+u+k,last=lastRec[key];if(last!=null&&i>last&&i-last<FPS)for(let j=last+1;j<i;j++)p.rec[j]=val;p.rec[i]=val;lastRec[key]=i;autosDirty=true;}
  kn=kn||document.querySelector(`#insp .kn[data-l="${lid}"][data-u="${u}"][data-k="${k}"]`);
  if(kn){paintKnob(kn);knobLabel(kn,true);if(kn.classList.contains('anim')&&!LIVE.some(x=>x.l===lid&&x.u===u&&x.k===k))collectLive();}
  if(u==='media'&&k==='vel')syncVideos();
  custom();refresh();}
const insp=$('#insp');let drag=null;
if(!OUT){
insp.addEventListener('pointerdown',e=>{const knob=e.target.closest('.knob');if(!knob||e.button!==0||document.body.classList.contains('learning'))return;e.preventDefault();const kn=knob.parentElement;
  knob.setPointerCapture(e.pointerId);knob.focus({preventScroll:true});drag={kn,l:kn.dataset.l,u:kn.dataset.u,k:kn.dataset.k,y:e.clientY,v0:+getP(kn.dataset.l,kn.dataset.u)[kn.dataset.k].v};lastRec={};knobLabel(kn,true);});
insp.addEventListener('pointermove',e=>{if(!drag)return;const c=ctrl(drag.u,drag.k);setParam(drag.l,drag.u,drag.k,drag.v0+(drag.y-e.clientY)/(e.shiftKey?900:170)*(c[4]-c[3]),drag.kn);});
const endDrag=()=>{if(!drag)return;knobLabel(drag.kn,false);drag=null;if(autosDirty){autosDirty=false;buildCats();if(S.tab==='auto')buildBrowser();}};
insp.addEventListener('pointerup',endDrag);insp.addEventListener('pointercancel',endDrag);
insp.addEventListener('dblclick',e=>{const knob=e.target.closest('.knob');if(!knob)return;const kn=knob.parentElement;setParam(kn.dataset.l,kn.dataset.u,kn.dataset.k,DEF[kn.dataset.u][kn.dataset.k],kn);knobLabel(kn,false);});
insp.addEventListener('keydown',e=>{const knob=e.target.closest('.knob');if(!knob)return;const kn=knob.parentElement,c=ctrl(kn.dataset.u,kn.dataset.k),v=+getP(kn.dataset.l,kn.dataset.u)[kn.dataset.k].v,st=c[5]*(e.shiftKey?10:1);
  const map={ArrowUp:v+st,ArrowRight:v+st,ArrowDown:v-st,ArrowLeft:v-st,Home:c[3],End:c[4]};if(!(e.key in map))return;e.preventDefault();setParam(kn.dataset.l,kn.dataset.u,kn.dataset.k,map[e.key],kn);knobLabel(kn,false);});
insp.addEventListener('click',e=>{
  const L=selLayer(),uid=S.tab==='fuente'?L.type:S.selU,isSrc=SRC.includes(uid),P=isSrc?L.p:L.fx[uid].p;
  if(e.target.closest('#uSwitch')){if(isSrc){L.vis=!L.vis;syncVideos();buildLayers();buildInsp();custom();refresh();}else toggleFx(L.id,uid);return;}
  if(e.target.closest('#uReset')){for(const k in DEF[uid]){if(k==='clip'||k==='trazos'||k==='red'||k==='txt'||k==='img')continue;P[k]={v:DEF[uid][k]};}if(uid==='modelo')rigSetup(L);buildInsp();buildCats();buildLayers();custom();refresh();return;}
  const pre=e.target.closest('[data-preset]');if(pre){const g=GMAPS[pre.dataset.preset];['g0','g1','g2'].forEach((k,i)=>P[k].v=g[i]);if(!L.fx.mapa.on)L.fx.mapa.on=true;buildInsp();buildBrowser();buildLayers();custom();refresh();return;}
  const ib=e.target.closest('[data-img]');if(ib){P.img.v=+ib.dataset.img;if(P.forma&&P.forma.v!=='Imagen'&&P.mapa.v==='No')P.mapa.v='Forma de la imagen';buildInsp();custom();refresh();return;}
  const ck0=e.target.closest('[data-croma]');if(ck0&&uid==='media'){if(ck0.dataset.croma==='go')keyOpen(L);else toggleFx(L.id,'croma');buildInsp();return;}
  const ck=e.target.closest('[data-croma]');if(ck&&uid==='croma'){if(ck.dataset.croma==='auto'){const c=keyDetect(L);if(c){P.color.v=c;if(!L.fx.croma.on)toggleFx(L.id,'croma',true);buildInsp();custom();refresh();toast('Listo: el fondo es '+c+'.');}else toast('No encontré un color parejo en los bordes. Tocá «Tomar del monitor» y tocá el fondo.');}
    else{KPICK=KPICK&&KPICK.lid===L.id?null:{lid:L.id};document.body.classList.toggle('kpick',!!KPICK);buildInsp();if(KPICK)toast('Tocá el fondo en el monitor. Esc para cancelar.');}return;}
  const rc=e.target.closest('[data-receta]');if(rc&&uid==='geo'){const R=GEO_RECETAS[rc.dataset.receta];if(R){for(const k in R)if(P[k])P[k].v=R[k];buildInsp();custom();refresh();}return;}
  const mb=e.target.closest('[data-model]');if(mb){P.clip.v=+mb.dataset.model;if(L.type==='modelo'){L.name=layerName('modelo',P.clip.v);rigFresh(L);}buildInsp();buildLayers();buildBin();custom();refresh();return;}
  const cb=e.target.closest('[data-clip]');if(cb){P.clip.v=+cb.dataset.clip;L.name=layerName('media',P.clip.v);if(P.clip.v)keySuggest([L]);syncVideos();buildInsp();buildLayers();buildBin();custom();refresh();return;}
  const opt=e.target.closest('.opts button');if(opt){const box=opt.parentElement,k=box.dataset.k;P[k].v=opt.dataset.v;box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===opt));
    if(k==='fuente')ensureFont(opt.dataset.v).then(refresh);if(k==='mascara'||k==='forma'||k==='mapa'||(uid==='fondo'&&(k==='estilo'||k==='marca'))||uid==='geo'||MODEFX.includes(uid)){buildInsp();buildLayers();}if(k==='con')syncVideos();if(uid==='desfase')resetAllFB();custom();refresh();return;}
  const kl=e.target.closest('.kl');if(kl&&!document.body.classList.contains('learning'))openPop(kl.parentElement);});
insp.addEventListener('submit',async e=>{const f=e.target.closest('[data-gfont]');if(!f)return;e.preventDefault();const inp=f.querySelector('input'),btn=f.querySelector('button');
  btn.disabled=true;const name=await loadGFont(inp.value);btn.disabled=false;if(!name)return;
  const L=selLayer();if(L.type==='letra'){L.p.fuente.v=name;custom();}buildInsp();refresh();toast('Fuente agregada: '+name+'.');});
insp.addEventListener('change',e=>{if(e.target.matches('[data-upmedia]')&&e.target.files.length){const fs=[...e.target.files];e.target.value='';addFiles(fs,{intoLayer:selLayer()});return;}if(e.target.matches('[data-upmodel]')&&e.target.files.length){const fs=[...e.target.files];e.target.value='';addFiles(fs,{intoLayer:selLayer()});return;}if(!e.target.matches('[data-upimg]')||!e.target.files[0])return;const f=e.target.files[0],L=selLayer();
  const it=addClip(f,f.name,0,()=>{L.p.img.v=it.id;if(L.p.forma&&L.p.forma.v!=='Imagen'&&L.p.mapa.v==='No')L.p.mapa.v='Forma de la imagen';buildBin();buildInsp();custom();refresh();});sendClip(it);});
insp.addEventListener('input',e=>{const L=selLayer(),uid=S.tab==='fuente'?L.type:S.selU,P=SRC.includes(uid)?L.p:L.fx[uid].p;
  const sw=e.target.closest('.sw');if(sw){P[sw.dataset.k].v=e.target.value;sw.style.setProperty('--c',e.target.value);custom();refresh();return;}
  if(e.target.matches('.ta')){P[e.target.dataset.k].v=e.target.value;custom();refresh();}});
}
async function ensureFont(f){try{await document.fonts.load(`${FONTS[f]||400} 80px "${f}"`);}catch(e){}}
/* Google Fonts: by name or link; needs internet */
const OFFLINE_MSG='No hay conexión a internet. Conectate a una red wifi o de datos para traer fuentes de Google Fonts y GIFs de Giphy.';
function gfName(raw){raw=String(raw||'').trim();if(!raw)return '';
  try{const u=new URL(raw);if(/fonts\.google(apis)?\.com$/.test(u.hostname)){const fam=u.searchParams.get('family');if(fam)return fam.split(':')[0].replace(/\+/g,' ').trim();
    const m=u.pathname.match(/\/specimen\/([^/?#]+)/);if(m)return decodeURIComponent(m[1]).replace(/\+/g,' ').trim();}return '';}catch(e){}
  return raw.replace(/["';{}<>]/g,'').replace(/\s+/g,' ').trim();}
const gfTitle=n=>n.replace(/\b\p{L}/gu,c=>c.toUpperCase());
async function gfCss(name){const url='https://fonts.googleapis.com/css2?family='+encodeURIComponent(name).replace(/%20/g,'+')+'&display=swap';
  try{const r=await fetch(url);if(!r.ok)return {err:'notfound'};return {css:await r.text()};}
  catch(e){if(!navigator.onLine)return {err:'offline'};
    return await new Promise(res=>{const l=Object.assign(document.createElement('link'),{rel:'stylesheet',href:url});l.onload=()=>res({link:l});l.onerror=()=>{l.remove();res({err:'net'});};document.head.append(l);});}}
async function loadGFont(raw,o={}){
  const say=m=>{if(!o.quiet)toast(m);};
  const name0=gfName(raw);if(!name0){say('Escribí el nombre de una fuente, por ejemplo Space Grotesk, o pegá su enlace de Google Fonts.');return null;}
  const known=FONT_LIST.find(f=>f.toLowerCase()===name0.toLowerCase());if(known){if(!BUILTIN_FONTS.includes(known)&&!S.gfonts.includes(known))S.gfonts.push(known);return known;}
  if(!navigator.onLine){say(OFFLINE_MSG);return null;}
  let name=name0,r=await gfCss(name);
  if(r.err==='notfound'&&gfTitle(name0)!==name0){name=gfTitle(name0);r=await gfCss(name);}
  if(r.err){say(r.err==='notfound'?`No encontré "${name0}" en Google Fonts. Revisá cómo se escribe o pegá el enlace de la fuente.`:r.err==='offline'?OFFLINE_MSG:'No pude conectarme con Google Fonts. Revisá tu conexión a internet.');return null;}
  if(r.css){const st=document.createElement('style');st.dataset.gfont=name;st.textContent=r.css;document.head.append(st);}
  try{await document.fonts.load(`400 80px "${name}"`);}catch(e){}
  if(!document.fonts.check(`400 80px "${name}"`)){say('No pude descargar esa fuente. Revisá tu conexión a internet.');return null;}
  if(!FONTS[name])FONTS[name]='400';if(!FONT_LIST.includes(name))FONT_LIST.push(name);if(!S.gfonts.includes(name))S.gfonts.push(name);
  refresh();return name;}
if(!OUT){addEventListener('offline',()=>toast('Te quedaste sin conexión a internet. Giphy y Google Fonts no van a cargar hasta que vuelvas a conectarte.'));}

/* ================= modulation popover ================= */
const pop=$('#pop');let popKn=null;
function openPop(kn){popKn=kn;drawPop();const r=kn.getBoundingClientRect(),pw=276;let x=clamp(r.left+r.width/2-pw/2,8,innerWidth-pw-8);
  const below=r.bottom+6+pop.offsetHeight<innerHeight,y=below?r.bottom+6:Math.max(8,r.top-6-pop.offsetHeight);
  pop.style.left=x+'px';pop.style.top=y+'px';pop.style.setProperty('--o',`${r.left+r.width/2-x}px ${below?'0':'100%'}`);pop.classList.add('open');pop.querySelector('[aria-pressed=true]')?.focus();}
function closePop(){pop.classList.remove('open');if(popKn&&document.body.contains(popKn))popKn.querySelector('.kl').focus({preventScroll:true});popKn=null;}
function drawPop(){
  const P=getP(popKn.dataset.l,popKn.dataset.u),k=popKn.dataset.k,c=ctrl(popKn.dataset.u,k),label=rigLabel(layerById(popKn.dataset.l),c),min=c[3],max=c[4],step=c[5],p=P[k],a=p.a||{m:'Fijo'},span=max-min;
  let body='';
  if(a.m==='Rampa')body=`<div class="pr"><span>Hasta</span><input type="range" data-r="to" min="${min}" max="${max}" step="${step}" value="${a.to}"><output>${fmt(a.to,step)}</output></div><div class="pr"><span>Curva</span><select data-r="e">${Object.keys(EASE).map(n=>`<option${n===a.e?' selected':''}>${esc(n)}</option>`).join('')}</select></div>`;
  if(['Onda','Pulso','Audio'].includes(a.m))body=`<div class="pr"><span>Cantidad</span><input type="range" data-r="amt" min="${-span}" max="${span}" step="${step}" value="${a.amt}"><output>${fmt(a.amt,step)}</output></div>`;
  if(a.m==='Onda')body+=`<div class="pr"><span>Ciclos</span><input type="range" data-r="c" min="1" max="8" step="1" value="${a.c}"><output>${a.c}</output></div>`;
  if(a.m==='Audio')body+=`<div class="chips" style="margin-top:10px">${Object.entries(BANDS).map(([k,n])=>`<button data-band="${k}" aria-pressed="${(a.band||'all')===k}">${n}</button>`).join('')}</div>`;
  const notes={Fijo:'Queda donde está la perilla.',Rampa:'Va del valor de la perilla al valor final a lo largo del loop.',Onda:'Sube y baja en ciclos enteros: el loop no salta.',Pulso:'Golpea en cada beat del tempo.',
    Audio:audioActive()?'Sigue el sonido en la banda elegida.':'Elegí una fuente en Sonido: un track o la entrada en vivo.',Grabado:'Repite lo que moviste con la grabación activa.'};
  pop.innerHTML=`<h4>${esc(label)} <span>${esc(U[popKn.dataset.u].name)}</span></h4><div class="chips">${[...MODES,...(p.rec?['Grabado']:[])].map(m=>`<button data-mode="${m}" aria-pressed="${m===a.m}">${m}</button>`).join('')}</div>${body}<p>${notes[a.m]}</p>${p.rec?'<button class="btn" data-clear>Borrar grabación</button>':''}`;}
function popChanged(){paintKnob(popKn);collectLive();buildCats();if(S.tab==='auto')buildBrowser();custom();refresh();}
if(!OUT){
pop.addEventListener('click',e=>{if(!popKn)return;const u=popKn.dataset.u,k=popKn.dataset.k,p=getP(popKn.dataset.l,u)[k];
  const bb=e.target.closest('[data-band]');if(bb){p.a.band=bb.dataset.band;drawPop();popChanged();return;}
  const mb=e.target.closest('[data-mode]');if(mb){const m=mb.dataset.mode;if(m==='Fijo')delete p.a;else if(m==='Grabado')p.a={m:'Grabado'};else p.a=normA(u,k,{...(p.a||{}),m},p.v);}
  else if(e.target.closest('[data-clear]')){delete p.rec;if(p.a&&p.a.m==='Grabado')delete p.a;}else return;
  drawPop();popChanged();pop.querySelector('[aria-pressed=true]')?.focus();});
pop.addEventListener('input',e=>{if(!popKn)return;const r=e.target.dataset.r;if(!r||r==='e')return;const p=getP(popKn.dataset.l,popKn.dataset.u)[popKn.dataset.k],c=ctrl(popKn.dataset.u,popKn.dataset.k);
  p.a[r]=+e.target.value;e.target.nextElementSibling.textContent=r==='c'?e.target.value:fmt(e.target.value,c[5]);paintKnob(popKn);custom();refresh();});
pop.addEventListener('change',e=>{if(!popKn)return;if(e.target.dataset.r==='e')getP(popKn.dataset.l,popKn.dataset.u)[popKn.dataset.k].a.e=e.target.value;popChanged();});
document.addEventListener('pointerdown',e=>{if(pop.classList.contains('open')&&!pop.contains(e.target)&&!e.target.closest('.kl'))closePop();
  for(const sh of SHEETS())if(sh.classList.contains('open')&&!sh.contains(e.target)&&!e.target.closest('#outBtn,#midiBtn,#sndBtn,#projBtn'))closeSheet(sh);});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(pop.classList.contains('open'))closePop();for(const sh of SHEETS())if(sh.classList.contains('open'))closeSheet(sh);if(LEARN.on)setLearn(false);if(RELINK.open)closeRelink();if(GUARD)closeGuard();});
}

/* ================= automation list ================= */
function eachAuto(fn){for(const L of [...S.layers,S.master]){const unitsP=[];if(L.p)unitsP.push([L.type,L.p]);for(const u of FXU)unitsP.push([u.id,L.fx[u.id].p]);
  for(const [u,P] of unitsP)for(const c of U[u].c){if(c[1]!=='knob')continue;const p=P[c[0]];if(p.a&&p.a.m!=='Fijo')fn(L,u,c,p);}}}
function autosHTML(){const rows=[];
  eachAuto((L,u,c,p)=>{const pts=[];const P=getP(L.id,u);for(let i=0;i<=45;i++){const v=pv(P,c[0],i/45*S.dur);pts.push(`${(i*2).toFixed(1)},${(20-clamp((v-c[3])/(c[4]-c[3]))*18).toFixed(1)}`);}
    rows.push(`<li data-l="${L.id}" data-u="${u}" data-k="${c[0]}" style="--hue:${HUE[U[u].cat]}"><span><b>${esc(L.name)}</b> <span class="s">${esc(U[u].name)}, ${esc(rigLabel(L,c))}</span></span><svg class="sp" viewBox="0 0 90 22" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span class="m">${p.a.m}</span><button class="ib" aria-label="Quitar animación de ${esc(c[2])}">${IC.x}</button></li>`);});
  return rows.length?`<ul class="autolist">${rows.join('')}</ul>`:`<p class="empty">Todavía no hay nada animado. Tocá el nombre debajo de una perilla para darle Rampa, Onda, Pulso o Audio, o activá Grabar movimientos y girá perillas mientras corre el loop.</p>`;}

/* ================= top bar ================= */
const sceneSel=$('#scene'),fmtBox=$('#fmt'),FMTI={'9:16':['v','Vertical'],'16:9':['h','Horizontal'],'1:1':['s','Cuadrado']};
function syncTop(){if(OUT){document.body.dataset.layout='side';return;}$('#bpm').value=S.bpm;syncDur();sceneSel.value=SCENES[S.scene]?S.scene:'';fmtBox.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===S.fmt));
  document.body.dataset.layout='side';/* v3: the panel always goes to the side; it gives the monitor more area in every format, and it collapses with P */}
const recBtn=$('#recBtn');
function setRec(v){S.rec=v;recBtn.setAttribute('aria-pressed',v);if(v)toast(S.playing?'Grabando: girá perillas y quedan en el loop.':'Grabación lista: dale play y girá perillas.');}
if(!OUT){
/* the pill rests on "Elegir preset" (blank canvas or a changed template); "Ninguno" always starts from zero, in black */
sceneSel.innerHTML='<option value="" disabled hidden>Elegir preset</option>'+Object.keys(SCENES).map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('')+'<option value="__none">Fondo base (negro con logo)</option>';
sceneSel.addEventListener('change',()=>{if(sceneSel.value==='__none')blankScene();else if(SCENES[sceneSel.value])applyScene(sceneSel.value);});
fmtBox.innerHTML=Object.keys(FORMATS).map(f=>`<button data-f="${f}" aria-pressed="false" aria-label="${FMTI[f][1]} ${f}">${IC[FMTI[f][0]]}${f}</button>`).join('');
fmtBox.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b||b.dataset.f===S.fmt)return;S.fmt=b.dataset.f;syncTop();setRes(baseRes());persist();refresh();});
$('#bpm').addEventListener('change',e=>{S.bpm=clamp(+e.target.value||90,40,200);e.target.value=S.bpm;custom();refresh();});
function setDur(d){S.dur=Math.round(clamp(+d||8,1,MAXDUR)*10)/10;S.t=S.t%S.dur;resizeRec();syncDur();custom();refresh();}
function syncDur(){$('#dur').value=fmtDur(S.dur);$('#fitDur').hidden=!abuf;}
function parseDur(v){v=String(v).trim().replace(',','.');let m=/^(\d{1,2})\s*:\s*(\d{1,2}(?:\.\d+)?)$/.exec(v);if(m)return +m[1]*60+ +m[2];m=/^(\d+(?:\.\d+)?)\s*(m|min)$/i.exec(v);if(m)return +m[1]*60;m=/^(\d+(?:\.\d+)?)\s*s?$/i.exec(v);return m?+m[1]:NaN;}
const durIn=()=>{const d=parseDur($('#dur').value);if(isFinite(d)&&d>0)setDur(d);else syncDur();};
$('#dur').addEventListener('change',durIn);$('#dur').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur();}});
function fitToTrack(){if(!abuf)return;setDur(Math.min(MAXDUR,abuf.duration));toast(abuf.duration>MAXDUR?'El track dura más de 10 minutos: el loop quedó en 10:00.':'Loop ajustado al track: '+fmtDur(S.dur)+'.');}
$('#fitDur').addEventListener('click',fitToTrack);
/* a new track asks once whether the project should last as long as it; the music keeps playing while the question is open */
let FITASK=false;
function askFit(){if(!abuf||OUT)return;const d=abuf.duration,to=Math.min(MAXDUR,d);FITASK=true;
  $('#fitInfo').textContent=`El track dura ${fmtDur(d)} y el proyecto, ${fmtDur(S.dur)}.`+(d>MAXDUR?' El máximo es 10:00.':'');
  $('#fitNote').textContent='Si los igualás, el loop termina junto con la canción y no la corta a mitad de camino. Después lo podés cambiar con ♪ junto al loop.';
  $('#fitYes').textContent=`Ajustar a ${fmtDur(to)}`;$('#fitAsk').classList.add('open');setTimeout(()=>$('#fitYes').focus(),50);}
function closeFit(){FITASK=false;$('#fitAsk').classList.remove('open');}
$('#fitYes').addEventListener('click',()=>{closeFit();fitToTrack();});
$('#fitNo').addEventListener('click',()=>{closeFit();toast('Track cargado: '+aname+'. El proyecto sigue en '+fmtDur(S.dur)+'.');});
$('#fitAsk').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();$('#fitNo').click();}});
function fmtDur(d){const m=Math.floor(d/60+1e-6),s=d-m*60;return m+':'+(s<10?'0':'')+(Math.round(s*10)/10);}
recBtn.addEventListener('click',()=>{if(!LEARN.on)setRec(!S.rec);});
$('#fsBtn').addEventListener('click',goFull);
}
async function goFull(){try{if(document.fullscreenElement)await document.exitFullscreen();else await mon.requestFullscreen();}catch(e){toast('Esta vista no permite pantalla completa. Abrí el artefacto en su propia pestaña.');}}
document.addEventListener('fullscreenchange',()=>{setRes(baseRes());resetAllFB();refresh();if(!OUT)syncVideos();});

/* ================= transport ================= */
const playBtn=$('#play'),scrub=$('#scrub');let wall0=0,t0=0,raf=0,frameN=0;
function setPlayIcon(){if(OUT)return;playBtn.innerHTML=S.playing?IC.pause:IC.play;playBtn.setAttribute('aria-label',S.playing?'Pausar':'Reproducir');}
function seekVideos(t){for(const [el,w] of videosNow(t)){el.currentTime=w.at;const st=VST.get(el);if(st)st.off=0;}}
/* a video that is only a bit off is brought back by running slightly faster or slower. Jumping makes it stop to look for its frame, so live it never jumps */
function steerVideo(v,w,st){const d=v.duration;if(!(d>0)||!Number.isFinite(d))return;const to=(((w.at+st.off)%d)+d)%d;
  let e=to-v.currentTime;e-=Math.round(e/d)*d;if(Math.abs(e)<=.3){v.playbackRate=w.vel*(1+clamp(e/S.dur,-.06,.06));return;}
  v.playbackRate=w.vel;if(liveNow())st.off=v.currentTime-w.at;else v.currentTime=to;}
function play(){if(S.playing)return;S.playing=true;actx=actx||new AudioContext();actx.resume();wall0=performance.now();t0=S.t;if(AUD.mode!=='live')startAudio();seekVideos(S.t);syncVideos();setPlayIcon();raf=requestAnimationFrame(tick);sendClock();}
function pause(){S.playing=false;cancelAnimationFrame(raf);stopAudio();syncVideos();setPlayIcon();sendClock();if(AUD.mode==='live')liveLoop();}
function togglePlay(){S.playing?pause():play();}
/* a minimised window gets no frames from the system even when nothing else holds it back (the desktop app). The output, which is
   on screen, then keeps this one going: it calls pump on every frame of its own */
const LOOP={live:null,at:0,pumped:false};
function pump(){if(performance.now()-LOOP.at<120&&!LOOP.pumped)return;const f=S.playing?tick:AUD.mode==='live'?LOOP.live:null;if(!f)return;LOOP.pumped=true;f(performance.now(),true);}
function tick(now,pumped){if(!S.playing)return;LOOP.at=performance.now();if(!pumped)LOOP.pumped=false;let t=t0+(now-wall0)/1000;
  if(t>=S.dur){t%=S.dur;t0=t;wall0=now;if(AUD.mode!=='live')startAudio();runVideos(t,true,true);lastRec={};if(autosDirty){autosDirty=false;buildCats();if(S.tab==='auto')buildBrowser();}sendClock();}
  S.t=t;if(AUD.mode==='live')readLive();if(BOOST!==BOOST_T)stepBoost();render(t);postAudio(t);syncTime();updateLive();meters();if(++frameN%120===0)ambient();if(!pumped)raf=requestAnimationFrame(tick);}
const pad=n=>String(n).padStart(2,'0');
function syncTime(){if(OUT)return;const p=S.t/S.dur;scrub.value=Math.round(p*1000);scrub.style.setProperty('--p',(p*100).toFixed(2)+'%');
  $('#tNow').textContent=`${pad(Math.floor(S.t/60))}:${pad(Math.floor(S.t%60))}.${Math.floor(S.t*10)%10}`;$('#tBeat').textContent=`Beat ${Math.floor(S.t*S.bpm/60)+1} de ${Math.ceil(S.dur*S.bpm/60)}`;}
if(!OUT){
playBtn.addEventListener('click',()=>{if(!LEARN.on)togglePlay();});
scrub.addEventListener('input',()=>{S.t=scrub.value/1000*S.dur;seekVideos(S.t);if(S.playing){t0=S.t;wall0=performance.now();if(AUD.mode!=='live')startAudio();resetAllFB();}else refresh();sendClock();});
document.addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
  const onCtl=!!e.target.closest('button,.knob,[role=slider]');
  if(e.code==='Space'){if(onCtl)return;e.preventDefault();togglePlay();return;}
  if(e.repeat||e.shiftKey)return;
  const ti=TABKEYS.indexOf(e.code);if(ti>=0){e.preventDefault();if(!scMode())tabKey(ti);return;}
  if(e.code==='KeyG')setRec(!S.rec);else if(e.code==='KeyF')goFull();});
}

/* ================= export + capture ================= */
let dl=null,cancelled=false,lastBlob=null,resUrl='';
if(IN_ARTIFACT)window.claude.use('downloads').then(d=>{dl=d;}).catch(()=>{});
async function saveFile(name,data,say){
  if(dl){try{await dl.save({filename:name,data});say('Guardado como '+name+'.');}
    catch(e){say(e&&e.code==='declined'?'No se guardó. Podés volver a intentarlo.':e&&e.code==='rate_limited'?'Ya hay un aviso abierto; esperá un momento.':'No se pudo guardar en esta vista. Abrí el artefacto en claude.ai desde la compu.');}return;}
  if(!IN_ARTIFACT){const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));const a=Object.assign(document.createElement('a'),{href:url,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),6e5);say('Descargado: '+name+'.');return;}
  say('Esta vista no permite guardar archivos. Abrí el artefacto en claude.ai desde el navegador de la compu.');}
if(!OUT){
const veil=$('#veil'),st=$('#dlgSt'),barI=$('#barI'),saveBtn=$('#dlgSave'),closeBtn=$('#dlgClose'),resV=$('#result');
const closeDlg=()=>{cancelled=true;veil.classList.remove('open');resV.pause();$('#expBtn').focus();};
closeBtn.addEventListener('click',closeDlg);veil.addEventListener('keydown',e=>{if(e.key==='Escape')closeDlg();});
async function seekClips(t){const M=timeAt(S.master.fx,t).tq;const jobs=[];for(const L of S.layers){const c=inUse(L)&&clipOf(L);if(!c||c.kind!=='video')continue;const v=c.el,target=(timeAt(L.fx,M).tq*L.p.vel.v)%(v.duration||1);
  if(Math.abs(v.currentTime-target)<1e-3)continue;jobs.push(new Promise(res=>{const to=setTimeout(res,1500);v.addEventListener('seeked',()=>{clearTimeout(to);res();},{once:true});v.currentTime=target;}));}await Promise.all(jobs);}
function fitAudio(buf,dur){const len=Math.round(dur*buf.sampleRate),o=new AudioBuffer({length:len,numberOfChannels:buf.numberOfChannels,sampleRate:buf.sampleRate});
  for(let c=0;c<buf.numberOfChannels;c++){const s=buf.getChannelData(c),d=o.getChannelData(c);for(let i=0;i<len;i++)d[i]=s[i%s.length];}
  const fade=Math.min(len,Math.round(buf.sampleRate*.04));for(let c=0;c<o.numberOfChannels;c++){const d=o.getChannelData(c);for(let i=0;i<fade;i++)d[len-1-i]*=i/fade;}return o;}
const slug=()=>(S.scene||'reel').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
$('#expBtn').addEventListener('click',async()=>{if(REC.on){toast('Detené la grabación del show antes de exportar.');return;}
  pause();cancelled=false;saveBtn.hidden=true;resV.hidden=true;closeBtn.textContent='Cancelar';barI.style.transform='scaleX(0)';
  const [w,h]=FORMATS[S.fmt];$('#dlgInfo').textContent=`${w} × ${h}, 30 cuadros por segundo, ${S.dur>=60?fmtDur(S.dur)+' min':fmt(S.dur,.1)+' s'}, ${S.layers.length} capas${abuf?', con música':''}.`;
  st.textContent='Preparando el codificador…';veil.classList.add('open');closeBtn.focus();
  if(!('VideoEncoder' in window)){st.textContent='Este navegador no puede codificar video. Abrí la app en Chrome o Edge en la compu.';closeBtn.textContent='Cerrar';return;}
  const keep=S.t;
  try{
    const MB=await loadExporter();
    const vc=await MB.getFirstEncodableVideoCodec(['avc','hevc','vp9','av1'],{width:w,height:h});if(!vc)throw new Error('ningún códec de video disponible en este navegador');
    setRes(1);resetAllFB();
    const output=new MB.Output({format:new MB.Mp4OutputFormat({fastStart:'in-memory'}),target:new MB.BufferTarget()});
    const vs=new MB.CanvasSource(out,{codec:vc,bitrate:MB.QUALITY_HIGH,keyFrameInterval:2});output.addVideoTrack(vs,{frameRate:FPS});
    let as=null;if(abuf){const ac=await MB.getFirstEncodableAudioCodec(['aac','opus'],{numberOfChannels:abuf.numberOfChannels,sampleRate:abuf.sampleRate});if(ac){as=new MB.AudioBufferSource({codec:ac,quality:MB.QUALITY_HIGH});output.addAudioTrack(as);}}
    await output.start();
    if(needsHistory())for(let i=FPS;i>0;i--){const tt=S.dur-i/FPS;await seekClips(tt);render(tt);}
    const n=N();SIMFIX=true;
    for(let i=0;i<n;i++){if(cancelled){await output.cancel();throw new Error('cancel');}
      const t=i/FPS;await seekClips(t);render(t);await vs.add(t,1/FPS);
      if(i%6===0){barI.style.transform=`scaleX(${(i/n).toFixed(3)})`;st.textContent=`Cuadro ${i+1} de ${n}`;await new Promise(r=>setTimeout(r));}}
    if(as){st.textContent='Sumando la música…';await as.add(fitAudio(abuf,S.dur));}
    st.textContent='Cerrando el archivo…';await output.finalize();barI.style.transform='scaleX(1)';
    lastBlob=new Blob([output.target.buffer],{type:'video/mp4'});if(resUrl)URL.revokeObjectURL(resUrl);resUrl=URL.createObjectURL(lastBlob);
    resV.src=resUrl;resV.hidden=false;resV.play().catch(()=>{});
    st.textContent=`Listo: ${(lastBlob.size/1048576).toFixed(1).replace('.',',')} MB, ${vc.toUpperCase()}${as?' con audio':''}.`;closeBtn.textContent='Cerrar';saveBtn.hidden=false;saveBtn.focus();
  }catch(err){if(err.message!=='cancel'){st.textContent='No se pudo exportar: '+(err.message||err)+'.';closeBtn.textContent='Cerrar';}}
  finally{SIMFIX=false;setRes(baseRes());resetAllFB();S.t=keep;refresh();}
});
saveBtn.addEventListener('click',()=>{if(lastBlob)saveFile(`xekuoia-${slug()}-${S.fmt.replace(':','x')}.mp4`,lastBlob,m=>{st.textContent=m;});});
$('#capBtn').addEventListener('click',()=>{
  const name=()=>`xekuoia-cuadro-${S.fmt.replace(':','x')}-${new Date().toTimeString().slice(0,8).replace(/:/g,'')}.png`;
  /* during a show (playing, live sound or recording) grab the frame as it is: no pause, no resolution change, nothing glitches */
  if(S.playing||REC.on||(AUD.mode==='live'&&AUD.an)){render(S.t);out.toBlob(b=>{if(!b){toast('No se pudo capturar el cuadro.');return;}saveFile(name(),b,toast);},'image/png');return;}
  const keep=S.t;setRes(1);resetAllFB();
  if(needsHistory())for(let i=HL+6;i>0;i--){const tt=keep-i/FPS;render(((tt%S.dur)+S.dur)%S.dur);}render(keep);
  out.toBlob(b=>{setRes(baseRes());resetAllFB();S.t=keep;refresh();if(!b){toast('No se pudo capturar el cuadro.');return;}saveFile(name(),b,toast);},'image/png');
});
}

/* ================= sheets ================= */
const outSheet=$('#outSheet'),midiSheet=$('#midiSheet'),recSheet=$('#recSheet');
const SHEETS=()=>[outSheet,midiSheet,recSheet,$('#soundSheet'),$('#projSheet')];
function openSheet(sh,btn){for(const s of SHEETS())if(s!==sh)closeSheet(s);const r=btn.getBoundingClientRect();sh.style.bottom='';sh.style.top=(r.bottom+8)+'px';sh.style.right=Math.max(16,innerWidth-r.right)+'px';
  sh.classList.add('open');btn.setAttribute('aria-expanded','true');
  sh.style.maxHeight='';const hgt=sh.offsetHeight,below=innerHeight-r.bottom-16,above=r.top-16;if(hgt>below&&above>below){sh.style.top='auto';sh.style.bottom=(innerHeight-r.top+8)+'px';if(hgt>above)sh.style.maxHeight=above+'px';}else if(hgt>below)sh.style.maxHeight=below+'px';}
function closeSheet(sh){sh.classList.remove('open');$({outSheet:'#outBtn',midiSheet:'#midiBtn',recSheet:'#vidBtn',soundSheet:'#sndBtn',projSheet:'#projBtn'}[sh.id])?.setAttribute('aria-expanded','false');}
if(!OUT){
$('#outBtn').addEventListener('click',e=>{outSheet.classList.contains('open')?closeSheet(outSheet):(drawOutSheet(),openSheet(outSheet,e.currentTarget));});
$('#midiBtn').addEventListener('click',e=>{midiSheet.classList.contains('open')?closeSheet(midiSheet):(drawMidiSheet(),openSheet(midiSheet,e.currentTarget),initMIDI());});
}

/* ================= live output (second screen) ================= */
let bc=null;try{bc=new BroadcastChannel('bastidor-live');}catch(e){}
let childWin=null;const OUTS=new Map();
/* the mirror: an output opened with the button copies this canvas frame by frame (same image, no delay, one renderer
   instead of two) instead of drawing its own copy. Meanwhile the monitor draws at live quality. */
const MIRS=new Map();let MIRWAS=false;
function mirrorOn(){if(OUT)return false;for(const k of OUTS.keys())if(MIRS.get(k))return true;return false;}
function mirrorCheck(){const m=mirrorOn();if(m===MIRWAS)return;MIRWAS=m;setRes(baseRes());resetAllFB();refresh();}
/* messages go by BroadcastChannel and, to a window opened from here, by postMessage too: a number lets the output drop the copy */
const SID=Math.random().toString(36).slice(2,8);let SEQ=0;
function post(msg){if(!OUT)msg={...msg,s:SID,n:++SEQ};try{bc&&bc.postMessage(msg);}catch(e){}if(childWin&&!childWin.closed){try{childWin.postMessage({bastidor:1,...msg},'*');}catch(e){}}}
let stateQueued=false,XFPOST=0;
let lastStateAt=0;
function markState(){if(OUT)return;if(READY)RESCUE.due=true;if(stateQueued)return;stateQueued=true;const wait=XFPOST?0:Math.max(0,40-(performance.now()-lastStateAt));const go=()=>{stateQueued=false;lastStateAt=performance.now();if(OUTS.size||childWin)post({type:'state',state:serial(),xf:XFPOST});XFPOST=0;};wait?setTimeout(()=>requestAnimationFrame(go),wait):requestAnimationFrame(go);}
const sendClock=()=>{if(!OUT)post({type:'clock',playing:S.playing,t:S.t,at:Date.now()});};
const clipMsg=it=>it.remote?{type:'clip',k:it.url,id:it.id,name:it.name,url:it.url,kind:it.kind}:{type:'clip',k:it.url,id:it.id,name:it.name,blob:it.blob,kind:it.kind};
const sendClip=it=>{if(!OUT&&(OUTS.size||childWin))post(clipMsg(it));};

function sendAll(){post({type:'bank',ids:BIN.map(b=>b.id)});post({type:'state',state:serial()});for(const b of BIN)post(clipMsg(b));post({type:'boost',v:BOOST});sendClock();postAudio(S.t);}
const LIVEIN={s:'',n:0};
function onLive(m){
  if(!m||!m.type)return;
  if(!OUT){
    if(m.type==='hello'||m.type==='alive'){if(Number.isFinite(m.load)&&m.load>0&&m.load<1e4){const prev=LOAD.out;LOAD.out={ema:m.load,at:Date.now(),sc:+m.sc||1,vr:Number.isFinite(+m.vr)&&+m.vr>0&&+m.vr<1e12?+m.vr:0};if(prev&&LOAD.out.sc<prev.sc)toast('La salida venía exigida: bajó la resolución para que no se trabe.');}const isNew=!OUTS.has(m.from);OUTS.set(m.from,Date.now());if('mir' in m)MIRS.set(m.from,m.mir===1);if(m.type==='hello'||isNew)sendAll();updateOutStatus();}
    if(m.type==='bye'){OUTS.delete(m.from);MIRS.delete(m.from);updateOutStatus();}
    return;}
  // output side
  if(m.s){if(m.s!==LIVEIN.s){LIVEIN.s=m.s;LIVEIN.n=0;}if(m.n<=LIVEIN.n)return;LIVEIN.n=m.n;}
  if(m.type==='state'){const keepT=S.t;if(m.xf>0)xfCapture(m.xf);hydrate(m.state,true);S.t=keepT;setRes(baseRes());outSyncVideos(false);outConnected();}
  else if(m.type==='clip'){{const i=BIN.findIndex(b=>b.id===m.id);if(i>=0&&BIN[i].from!==m.k){dropMedia(BIN[i]);BIN.splice(i,1);}}if(!BIN.some(b=>b.id===m.id)){if(m.blob)(m.kind==='model'?addModel:addClip)(m.blob,m.name,m.id,()=>outSyncVideos());else if(m.url)addClipUrl(m.kind,m.url,m.name,m.id);const it=BIN.find(b=>b.id===m.id);if(it)it.from=m.k;}}
  else if(m.type==='bank'){if(Array.isArray(m.ids))for(const b of BIN.filter(b=>!m.ids.includes(b.id))){dropMedia(b);BIN.splice(BIN.indexOf(b),1);}}
  else if(m.type==='aud'){Object.assign(AF.lvl,m.lvl);AF.spec=m.spec;AF.wave=m.wave;}
  else if(m.type==='boost'){BOOST=BOOST_T=m.v;}
  else if(m.type==='clock'){OC.playing=m.playing;OC.t=m.t;OC.at=m.at;outSyncVideos();outConnected();}
}
bc&&bc.addEventListener('message',e=>onLive(e.data));
window.addEventListener('message',e=>{if(e.data&&e.data.bastidor)onLive(e.data);});
let OUTLIVE=false;
function updateOutStatus(){const now=Date.now();for(const [k,v] of OUTS)if(now-v>6000){OUTS.delete(k);MIRS.delete(k);}const n=OUTS.size;mirrorCheck();if(S.playing&&(n>0)!==OUTLIVE){OUTLIVE=n>0;syncVideos();}
  for(const id of ['#outLed','#outLed2']){const l=$(id);if(l)l.classList.toggle('ok',n>0);}
  const s=$('#outStat');if(s)s.innerHTML=n?`<span class="led ok"></span>${n===1?'Una salida conectada.':n+' salidas conectadas.'}${mirrorOn()?' <span class="dim">Copia el monitor cuadro por cuadro, sin demora.</span>':' <span class="dim">Procesa los videos por su cuenta y exige el doble. Para que copie el monitor, abrila con el botón desde xekuoia.com/app y dejá esta ventana a la vista.</span>'}`:'Ninguna salida conectada todavía.';}
if(!OUT)setInterval(updateOutStatus,3000);
/* opened from the computer (file://) the browser does not let two pages see each other, so the output can't copy the monitor.
   There, this window opens an empty one and draws in it: one page, one set of videos */
const LIGHT={win:null,run:0,box:'',pin:'',at:0};
function openLight(){const w=window.open('','xekuoia-salida','popup,width=720,height=1280');if(!w)return null;const d=w.document;d.title='xekuoia · salida';d.body.replaceChildren();
  d.documentElement.style.cssText=d.body.style.cssText='margin:0;width:100%;height:100%;background:#000;overflow:hidden;cursor:none';
  const c=d.createElement('canvas'),g=c.getContext('2d',{alpha:false});c.style.cssText='position:absolute;transform-origin:0 0';d.body.append(c);
  const full=()=>{(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen()).catch(()=>{});};
  d.onclick=full;d.onkeydown=e=>{if(e.key==='f'||e.key==='F')full();};
  LIGHT.win=w;LIGHT.box=LIGHT.pin='';LIGHT.at=0;const run=++LIGHT.run;
  const step=()=>{if(LIGHT.win!==w||LIGHT.run!==run||w.closed)return;const now=Date.now();if(now-LIGHT.at>1000){LIGHT.at=now;OUTS.set('light',now);MIRS.set('light',true);if(!OUTLIVE)updateOutStatus();}
    if(c.width!==out.width||c.height!==out.height){c.width=out.width;c.height=out.height;LIGHT.box='';}g.drawImage(out,0,0);mirPin(c,LIGHT);w.requestAnimationFrame(step);};
  w.requestAnimationFrame(step);
  w.addEventListener('pagehide',()=>{if(LIGHT.win===w)LIGHT.win=null;OUTS.delete('light');MIRS.delete('light');updateOutStatus();});return w;}
addEventListener('pagehide',()=>{if(LIGHT.win&&!LIGHT.win.closed)LIGHT.win.close();});
function drawOutSheet(){
  const url=IN_ARTIFACT?ARTIFACT_URL+'#salida':location.href.split('#')[0]+'#salida';
  $('#outActs').innerHTML=(IN_ARTIFACT?`<a class="btn solid" href="${esc(url)}" target="_blank" rel="noopener">Abrir salida en otra ventana</a>`:`<button class="btn solid" id="openOut">Abrir salida en otra ventana</button>`)
    +`<button class="btn" id="copyOut">Copiar enlace</button>`;
  $('#openOut')?.addEventListener('click',()=>{if(location.protocol==='file:'){if(!openLight())toast('El navegador bloqueó la ventana. Permití ventanas emergentes para esta página.');return;}childWin=window.open(url,'xekuoia-salida','popup,width=720,height=1280');if(!childWin)toast('El navegador bloqueó la ventana. Permití ventanas emergentes para esta página.');});
  $('#copyOut').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(url);toast('Enlace copiado. Pegalo en una ventana nueva.');}catch(e){toast('No se pudo copiar. El enlace es: '+url);}});
  updateOutStatus();}
/* ================= show recorder: records the monitor (and the sound) while you play ================= */
const RECQ={'Liviana':{bps:3e6,full:false,lbl:'mitad de resolución'},'Normal':{bps:6e6,full:true,lbl:'Full HD'},'Alta':{bps:12e6,full:true,lbl:'Full HD, más detalle'}};
const MEMCAP=2*1024**3,MEMWARN=1.5*1024**3;
try{const r=JSON.parse(localStorage.getItem('xekuoia-rec')||'{}');if(RECQ[r.q])REC.q=r.q;if(typeof r.audio==='boolean')REC.audio=r.audio;}catch(e){}
const saveRecPrefs=()=>{try{localStorage.setItem('xekuoia-rec',JSON.stringify({q:REC.q,audio:REC.audio}));}catch(e){}};
const canDisk=()=>!IN_ARTIFACT&&typeof window.showSaveFilePicker==='function';
const gbHour=q=>((RECQ[q].bps+128e3)*3600/8/1e9).toFixed(1).replace('.',',');
const fmtMB=n=>n>=1e9?(n/1e9).toFixed(2).replace('.',',')+' GB':Math.round(n/1e6)+' MB';
const fmtClock=s=>{s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60,ss=s%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(ss).padStart(2,'0');};
function recMime(){const c=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1,mp4a','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  return c.find(m=>{try{return MediaRecorder.isTypeSupported(m);}catch(e){return false;}})||'';}
async function startShowRec(){
  if(REC.on)return;if(typeof MediaRecorder!=='function'||!out.captureStream){toast('Este navegador no puede grabar video. Usá Chrome o Edge.');return;}
  const mime=recMime();if(!mime){toast('Este navegador no tiene un formato de video para grabar. Usá Chrome o Edge.');return;}
  const ext=mime.startsWith('video/mp4')?'mp4':'webm',name=`xekuoia-show-${new Date().toISOString().slice(0,16).replace(/[-:T]/g,'')}.${ext}`;
  let file=null;
  if(canDisk()){try{const h=await showSaveFilePicker({suggestedName:name,types:[{description:'Video',accept:{[mime.split(';')[0]]:['.'+ext]}}]});file=await h.createWritable();}
    catch(e){if(e&&e.name==='AbortError')return;file=null;toast('No se pudo abrir el archivo en el disco: se graba en la memoria del navegador.');}}
  const q=RECQ[REC.q];REC.full=q.full;setRes(baseRes());resetAllFB();if(!S.playing)render(S.t);
  const vs=out.captureStream(30),tracks=[...vs.getVideoTracks()];
  if(REC.audio){if(AUD.mode==='live'&&AUD.stream)for(const t of AUD.stream.getAudioTracks())tracks.push(t.clone());
    else if(abuf&&actx){REC.dest=actx.createMediaStreamDestination();if(asrc)try{asrc.connect(REC.dest);}catch(e){}tracks.push(...REC.dest.stream.getAudioTracks());}}
  const stream=new MediaStream(tracks);let mr;
  try{mr=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:q.bps,audioBitsPerSecond:128000});}catch(e){toast('No se pudo empezar a grabar.');stopTracks(stream);REC.full=false;setRes(baseRes());return;}
  Object.assign(REC,{on:true,mr,stream,file,chunks:[],bytes:0,t0:performance.now(),name,mime,ext,wq:Promise.resolve(),failed:false,warned:false});
  mr.ondataavailable=e=>{if(!e.data||!e.data.size)return;REC.bytes+=e.data.size;
    if(REC.file){const d=e.data;REC.wq=REC.wq.then(()=>REC.file&&!REC.failed?REC.file.write(d):null).catch(err=>{if(REC.failed)return;REC.failed=true;toast('No se pudo seguir escribiendo el archivo (¿disco lleno?). Lo grabado hasta acá quedó guardado.');stopShowRec();});}
    else{REC.chunks.push(e.data);if(REC.bytes>MEMCAP){toast('Se llegó al máximo de memoria para grabar (2 GB). Se detiene y se guarda.');stopShowRec();}
      else if(REC.bytes>MEMWARN&&!REC.warned){REC.warned=true;toast('La grabación ya ocupa 1,5 GB de memoria. A los 2 GB se detiene y se guarda sola.');}}};
  mr.onerror=()=>{toast('La grabación se cortó por un error del navegador. Se guarda lo que había.');stopShowRec();};
  mr.start(1000);
  try{REC.lock=await navigator.wakeLock?.request('screen');}catch(e){}
  REC.tick=setInterval(drawRecPill,500);drawRecPill();drawRecSheet();closeSheet(recSheet);
  toast(REC.file?'Grabando el show directo al disco.':'Grabando el show.');
  if(!S.playing&&!(AUD.mode==='live'&&AUD.an))toast('Grabando. Dale Play para que se mueva.');}
function stopTracks(st){try{for(const t of st.getTracks())t.stop();}catch(e){}}
async function stopShowRec(){if(!REC.on||REC.stopping)return;REC.stopping=true;const mr=REC.mr;
  await new Promise(res=>{if(mr.state==='inactive')return res();mr.addEventListener('stop',res,{once:true});try{mr.stop();}catch(e){res();}});
  clearInterval(REC.tick);stopTracks(REC.stream);try{REC.dest&&asrc&&asrc.disconnect(REC.dest);}catch(e){}REC.dest=null;try{REC.lock?.release();}catch(e){}
  const secs=(performance.now()-REC.t0)/1000;
  if(REC.file){try{await REC.wq;await REC.file.close();toast(REC.failed?'No se pudo seguir escribiendo el archivo (¿disco lleno?). Lo grabado hasta acá quedó guardado.':`Show guardado: ${fmtClock(secs)}, ${fmtMB(REC.bytes)}.`);}catch(e){toast('El archivo quedó guardado hasta donde se pudo escribir.');}}
  else if(REC.chunks.length){const blob=new Blob(REC.chunks,{type:REC.mime.split(';')[0]});REC.chunks=[];await saveFile(REC.name,blob,toast);}
  Object.assign(REC,{on:false,full:false,stopping:false,mr:null,stream:null,file:null,chunks:[]});
  setRes(baseRes());resetAllFB();refresh();drawRecPill();drawRecSheet();}
function drawRecPill(){const p=$('#recPill');if(!p)return;p.hidden=!REC.on;document.body.classList.toggle('recording',REC.on);if(!REC.on)return;
  $('#recTime').textContent=fmtClock((performance.now()-REC.t0)/1000);$('#recSize').textContent=fmtMB(REC.bytes);}
function recPart(){
  const mins=Math.floor(MEMCAP/((RECQ[REC.q].bps+128e3)/8)/60);
  if(REC.on)return `<div class="recbox on"><div class="stat"><span class="led rec"></span>Grabando: <b id="recTime2">${fmtClock((performance.now()-REC.t0)/1000)}</b>, ${fmtMB(REC.bytes)}${REC.file?', directo al disco':', en memoria'}</div><button class="btn solid" id="recGo">Detener y guardar</button></div>`;
  return `<div class="recbox"><h4>Grabar video</h4><p>Graba lo que se ve en el monitor, con el sonido, mientras tocás. Sirve para registrar el show entero.</p>
    <div class="tgl role"><span>Calidad</span><div class="opts" id="recQ">${Object.keys(RECQ).map(k=>`<button data-v="${k}" aria-pressed="${REC.q===k}">${k}</button>`).join('')}</div>
    <small class="fine">${RECQ[REC.q].lbl}, unos ${gbHour(REC.q)} GB por hora.</small></div>
    <div class="tgl"><span>Grabar también el sonido<small>${AUD.mode==='live'&&AUD.an?'El de la entrada en vivo.':abuf?'El del track cargado.':'Todavía no hay sonido cargado.'}</small></span><button class="switch" id="recA" role="switch" aria-checked="${REC.audio}" aria-label="Grabar también el sonido"><i></i></button></div>
    <p class="fine">${canDisk()?'Antes de empezar elegís dónde guardarlo, y el video se va escribiendo directo en el disco: no ocupa memoria y, si algo se corta, lo grabado hasta ese momento queda en el archivo. Si el disco se llena, la grabación se detiene sola y guarda lo que tenía.':
      `En esta vista el video se guarda en la memoria del navegador y se descarga al detener: hasta 2 GB, unos ${mins} minutos en esta calidad. Si algo se corta antes de detener, se pierde. Para shows largos usá xekuoia.com/app en Chrome o Edge: ahí se graba directo al disco.`}
    No cambies de pestaña ni minimices esta ventana mientras grabás.</p>
    <button class="btn solid" id="recGo">Empezar a grabar</button></div>`;}
function bindRec(){$('#recGo').onclick=()=>REC.on?stopShowRec():startShowRec();
  $('#recQ')?.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;REC.q=b.dataset.v;saveRecPrefs();drawRecSheet();});
  if($('#recA'))$('#recA').onclick=()=>{REC.audio=!REC.audio;saveRecPrefs();drawRecSheet();};}
function drawRecSheet(){if(OUT)return;$('#recArea').innerHTML=recPart();bindRec();}
if(!OUT){$('#recStop')?.addEventListener('click',stopShowRec);
  $('#vidBtn').addEventListener('click',e=>{recSheet.classList.contains('open')?closeSheet(recSheet):(drawRecSheet(),openSheet(recSheet,e.currentTarget));});
  addEventListener('beforeunload',e=>{if(REC.on){e.preventDefault();e.returnValue='';}});
  setInterval(()=>{if(REC.on&&recSheet.classList.contains('open')){const t=$('#recTime2');if(t)t.textContent=fmtClock((performance.now()-REC.t0)/1000);}},1000);}
/* output mode runtime */
const OC={playing:false,t:0,at:Date.now()};const ME='o'+Math.random().toString(36).slice(2,8);let gotState=false;
function outConnected(){if(!gotState){gotState=true;$('#outMsgT').textContent='Conectada. Clic o F para pantalla completa.';setTimeout(()=>$('#outMsg').classList.add('hide'),2500);}}
function outT(){return OC.playing?((OC.t+(Date.now()-OC.at)/1000)%S.dur+S.dur)%S.dur:OC.t;}
/* while it copies the monitor, the output keeps no videos open: the main window already has them */
function outSyncVideos(phase=true){if(MIR.on){for(const b of BIN)if(b.kind==='video'&&b.el.hasAttribute('src')){b.el.onerror=null;b.el.pause();b.el.removeAttribute('src');b.el.load();}return;}
  const ids=new Set(clipIds(S.layers));for(const b of BIN)if(b.kind==='video'&&b.url&&ids.has(b.id)&&!b.el.hasAttribute('src')){b.el.addEventListener('loadeddata',()=>outSyncVideos(),{once:true});b.el.src=b.url;}
  const t=outT();runVideos(t,OC.playing,phase);if(!OC.playing)for(const [el,w] of videosNow(t))if(Math.abs(el.currentTime-w.at)>.05)el.currentTime=w.at;}
/* mirror: opened from the main window (same browser, same origin), the output copies the monitor's canvas every frame.
   It falls back to drawing its own copy when it has no opener (copied link), when the main window is hidden (it stops
   drawing) or when a layer has a corner map only for the live output (the monitor doesn't draw that one). */
const MIR={on:false,cv:null,ctx:null,pin:'',box:''};
const OUTONLY='Solo en la salida en vivo';
function mirSrc(){try{const o=window.opener;if(!o||o.closed||o.document.visibilityState!=='visible'||o.location.hash==='#salida')return null;const c=o.document.getElementById('out');return c instanceof o.HTMLCanvasElement?c:null;}catch(e){return null;}}
function mirOK(){return !S.layers.some(L=>L.fx?.esquinas?.on&&L.fx.esquinas.p.donde.v===OUTONLY);}
function mirSay(){post({type:'alive',from:ME,load:Math.round(LOAD.ema),sc:liveScale(),vr:MIR.on?0:Math.round(vramNow()),mir:MIR.on?1:0});}
function mirSet(on){if(on===MIR.on)return;MIR.on=on;
  if(on&&!MIR.cv){MIR.cv=document.createElement('canvas');MIR.cv.id='mirror';MIR.cv.setAttribute('aria-hidden','true');out.after(MIR.cv);MIR.ctx=MIR.cv.getContext('2d',{alpha:false});}
  if(on){MIR.hold=0;MIR.cv.hidden=false;out.style.visibility='hidden';}else{MIR.hold=performance.now()+2500;resetAllFB();}outSyncVideos();mirSay();}
/* corner map of the whole output, only for the live output: the monitor sends it straight, so the warp goes on here as a CSS homography */
function mirPin(c=MIR.cv,MIR_=MIR){const E=S.master.fx.esquinas,r=c.parentElement.getBoundingClientRect(),k=c.width/c.height;
  let w=r.width,h=w/k;if(h>r.height){h=r.height;w=h*k;}const box=`${w}x${h}`;
  if(box!==MIR_.box){MIR_.box=box;Object.assign(c.style,{width:w+'px',height:h+'px',left:(r.width-w)/2+'px',top:(r.height-h)/2+'px'});}
  const m=E&&E.on&&E.p.donde.v===OUTONLY?pinForward(E.p.pin.v):null;
  const css=m?`matrix3d(${[m[0],m[3]*h/w,0,m[6]/w, m[1]*w/h,m[4],0,m[7]/h, 0,0,1,0, m[2]*w,m[5]*h,0,1].map(x=>+x.toFixed(6)).join(',')})`:'';
  if(css!==MIR_.pin){MIR_.pin=css;c.style.transform=css;}}
function outLoop(){const t=outT();S.t=t;const src=mirSrc();mirSet(!!src&&mirOK());
  if(MIR.on){try{window.opener.__bastidor?.pump?.();}catch(e){}const c=MIR.cv;if(c.width!==src.width||c.height!==src.height){c.width=src.width;c.height=src.height;MIR.box='';}try{MIR.ctx.drawImage(src,0,0);}catch(e){mirSet(false);}mirPin();}
  else if(S.layers.length)render(t);
  /* leaving the mirror: its last image stays until the videos are open again */
  if(MIR.hold&&(performance.now()>MIR.hold||[...videosNow(t).keys()].every(el=>el.readyState>1))){MIR.hold=0;if(MIR.cv)MIR.cv.hidden=true;out.style.visibility='';}
  requestAnimationFrame(outLoop);}
if(OUT){
  $('#outMsg').hidden=false;
  S.master=newMaster();setRes(baseRes());
  const hello=()=>{post({type:'hello',from:ME});if(window.opener)try{window.opener.postMessage({bastidor:1,type:'hello',from:ME},'*');}catch(e){}};
  hello();setInterval(()=>{mirSay();if(window.opener)try{window.opener.postMessage({bastidor:1,type:'alive',from:ME},'*');}catch(e){}},2000);
  setTimeout(()=>{if(!gotState)$('#outMsgT').textContent='No encuentro la ventana principal. Dejá xekuoia abierto en otra pestaña de este mismo navegador y recargá esta.';},4000);
  addEventListener('pagehide',()=>post({type:'bye',from:ME}));
  document.addEventListener('click',goFull);document.addEventListener('keydown',e=>{if(e.key==='f'||e.key==='F')goFull();});
  let curT;document.addEventListener('pointermove',()=>{document.body.classList.add('showcur');clearTimeout(curT);curT=setTimeout(()=>document.body.classList.remove('showcur'),1800);});
  requestAnimationFrame(outLoop);
}
if(!OUT&&window.opener===null){}/* main window: answers via onLive */

/* ================= MIDI ================= */
let MIDIMAP={};try{MIDIMAP=JSON.parse(localStorage.getItem('bastidor-midi')||'{}');}catch(e){}
/* hand mappings from an earlier version (hands as knobs) are dropped */
for(const k in MIDIMAP)if(!MIDIMAP[k]||typeof MIDIMAP[k].key!=='string'||MIDIMAP[k].key.startsWith('mano:'))delete MIDIMAP[k];
const PROF_DEF=()=>({configured:false,knobs:[21,22,23,24,25,26,27,28],pads:null,wheel:true,roles:{knobs:'perillas',pads:'efectos',keys:'capas',wheel:'perillas'}});
let PROF=PROF_DEF();try{const pr=JSON.parse(localStorage.getItem('bastidor-prof')||'null');if(pr&&Array.isArray(pr.knobs))PROF={...PROF_DEF(),...pr,roles:{...PROF_DEF().roles,...(pr.roles||{})}};}catch(e){}
const saveMidi=()=>{try{localStorage.setItem('bastidor-midi',JSON.stringify(MIDIMAP));localStorage.setItem('bastidor-prof',JSON.stringify(PROF));}catch(e){}};
const ROLES={knobs:['Perillas y faders',[['perillas','Mueven las perillas en pantalla'],['nada','Nada']]],
  pads:['Pads',[['efectos','1 a 8 eligen la familia, 9 a 16 prenden sus efectos'],['escenas','Disparan las escenas 1 a 16'],['fuerza','Mueven perillas según la fuerza'],['capas','Muestran capas y acordes'],['nada','Nada']]],
  keys:['Teclas',[['capas','Muestran capas y acordes'],['fuerza','Mueven perillas según la fuerza'],['nada','Nada']]],
  wheel:['Rueda de modulación y pitch bend',[['perillas','Mueven las perillas 1 y 2'],['intensidad','Intensifican los efectos'],['nada','Nada']]]};
const SEEN=new Set();let WIZ=null,WHEEL=0;
let midi=null,midiState='idle',midiErr='';const LEARN={on:false,target:null,el:null};
async function initMIDI(){
  if(midi||midiState==='asking'||midiState==='off')return;
  if(!navigator.requestMIDIAccess){midiState='unsupported';drawMidiSheet();return;}
  midiState='asking';drawMidiSheet();
  try{midi=await navigator.requestMIDIAccess({sysex:false});midiState='ok';
    const attach=ev=>{for(const inp of midi.inputs.values())inp.onmidimessage=onMidi;if(ev&&ev.port&&ev.port.state==='disconnected')releaseMidiNotes();drawMidiSheet();};attach();midi.onstatechange=attach;}
  catch(e){midiState='blocked';midiErr=e&&e.name||'';}
  drawMidiSheet();
}
function midiDevices(){return midi?[...midi.inputs.values()].filter(i=>i.state!=='disconnected').map(i=>i.name):[];}
function blinkLed(){for(const id of ['#midiLed','#midiLed2']){const l=$(id);if(!l)continue;l.classList.add('hit');clearTimeout(l._t);l._t=setTimeout(()=>l.classList.remove('hit'),70);}}
function describeKey(key){const [t,a,b]=key.split(':');return t==='cc'?`CC ${a}`:`Nota ${b} (canal ${+a+1})`;}
function targetLabel(tg){
  if(tg.kind==='param'){const L=layerById(tg.l);return L?`${L.name}: ${U[tg.u].name}, ${rigLabel(L,ctrl(tg.u,tg.k))}`:'(capa borrada)';}
  if(tg.kind==='fx'){const L=layerById(tg.l);return L?`${L.name}: prender ${U[tg.u].name}`:'(capa borrada)';}
  if(tg.kind==='vis'){const L=layerById(tg.l);return L?`Ver u ocultar ${L.name}`:'(capa borrada)';}
  if(tg.kind==='scene')return `Ir a la escena ${(+tg.n||0)+1}`;
  return tg.kind==='play'?'Reproducir o pausar':'Grabar movimientos';}
function keysPart(){return `<div class="tgl"><span>Las teclas muestran una sola capa<small>Do, Re, Mi… eligen la capa 1, 2, 3 de la lista (también las teclas 1 a 9 de la compu), sin contar el Fondo. Un acorde muestra varias capas juntas.</small></span><button class="switch" id="keySw" role="switch" aria-checked="${KEYS.on}" aria-label="Las teclas muestran una sola capa"><i></i></button></div>
    <div class="tgl"><span>Al soltar la tecla<small>${KEYS.mode==='Mantener'?'La capa queda sola hasta la próxima tecla.':'Vuelven a verse las capas que estaban.'}</small></span><div class="opts" id="keyMode">${['Mantener','Mientras se aprieta'].map(m=>`<button data-v="${m}" aria-pressed="${KEYS.mode===m}">${m}</button>`).join('')}</div></div>
    <div class="tgl" style="display:block"><span>Los acordes intensifican los efectos<small>Con 2 o más teclas, todos los efectos encendidos suben de intensidad según cuántas teclas y qué tan fuerte.</small></span>
      <div class="pr" style="grid-template-columns:70px minmax(0,1fr) 40px"><span>Cuánto</span><input type="range" id="chordAmt" min="0" max="1" step=".05" value="${KEYS.chord}"><output>${Math.round(KEYS.chord*100)}%</output></div></div>`;}
function bindKeys(){
  $('#keySw').onclick=()=>{KEYS.on=!KEYS.on;saveKeys();drawMidiSheet();buildLayers();};
  $('#keyMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;KEYS.mode=b.dataset.v;saveKeys();drawMidiSheet();};
  $('#chordAmt').oninput=e=>{KEYS.chord=+e.target.value;e.target.nextElementSibling.textContent=Math.round(KEYS.chord*100)+'%';saveKeys();};}
function drawMidiSheet(){
  if(OUT)return;const devs=midiDevices();
  const stat=$('#midiStat'),acts=$('#midiActs'),body=$('#midiBody');
  for(const id of ['#midiLed','#midiLed2'])$(id)?.classList.toggle('ok',midiState==='ok'&&devs.length>0);
  if(midiState==='off'){stat.textContent='MIDI apagado.';acts.innerHTML=`<button class="btn solid" id="midiOn">Encender MIDI</button>`;body.innerHTML=`<p class="note" style="margin:0">Mientras está apagado, el controlador no mueve nada. El teclado de la compu sigue funcionando.</p>`;$('#midiOn').onclick=()=>{midiState='idle';midiRestart();};return;}
  if(midiState==='idle'||midiState==='asking'){stat.textContent='Pidiendo acceso a tus dispositivos MIDI…';acts.innerHTML='';body.innerHTML='';return;}
  if(midiState==='unsupported'||midiState==='blocked'){
    stat.textContent=midiState==='unsupported'?'Este navegador no tiene MIDI. Usá Chrome o Edge en la compu.':IN_ARTIFACT?'Dentro de Claude el navegador bloquea el acceso a MIDI: la app corre en un marco protegido.':'Chrome no dio permiso para MIDI. Tocá el ícono a la izquierda de la dirección, permití dispositivos MIDI y recargá.';
    acts.innerHTML=midiState==='blocked'&&IN_ARTIFACT?`<button class="btn solid" id="dlApp">Descargar xekuoia para la compu</button>`:'';
    body.innerHTML=midiState==='blocked'&&IN_ARTIFACT?`<p>La versión descargada es esta misma app en un archivo. Abrila con Chrome desde tu compu, aceptá el permiso de MIDI y tu controlador funciona directo. Ahí también podés abrir la salida para el proyector.</p>`:'';
    body.innerHTML+=`<p style="margin:14px 0 0;color:var(--ink)">Igual podés tocar con el teclado de la compu: las teclas 1 a 9 muestran cada capa y apretar varias juntas funciona como acorde.</p>`+keysPart();bindKeys();
    $('#dlApp')?.addEventListener('click',()=>saveFile('xekuoia.html',new Blob([PRISTINE],{type:'text/html'}),toast));return;}
  stat.innerHTML=devs.length?`<span class="led ok"></span>${devs.map(esc).join(', ')}`:'MIDI habilitado. Conectá el controlador por USB.';
  if(WIZ){acts.innerHTML='';body.innerHTML=wizHTML();bindWiz();return;}
  acts.innerHTML=`<button class="btn solid" id="wizBtn">Configurar mi controlador</button><button class="btn${LEARN.on?' solid':''}" id="learnBtn">${LEARN.on?'Terminar de aprender':'Aprender un control'}</button>`
    +`<button class="btn" id="midiRe" title="Si el controlador dejó de responder, lo desconecta y lo vuelve a conectar">Reconectar</button><button class="btn" id="midiOffB">Apagar MIDI</button>`;
  $('#midiRe').onclick=midiRestart;$('#midiOffB').onclick=midiOff;
  const maps=Object.entries(MIDIMAP);
  const summary=PROF.configured?`${PROF.knobs.length?(PROF.knobs.length===1?'1 perilla':PROF.knobs.length+' perillas'):'Sin perillas'}, ${PROF.pads&&PROF.pads.length?(PROF.pads.length===1?'1 pad':PROF.pads.length+' pads'):'sin pads'}`:'Preparado para Launchkey Mini. Cualquier otra perilla que muevas se suma sola.';
  body.innerHTML=`<div class="tgl" style="display:block"><span>Tu controlador<small>${esc(summary)}</small></span></div>
    <div class="tgl" style="display:block"><span>Lo que llega del controlador<small id="midiMon" class="mono" aria-live="polite">Tocá un pad o mové una perilla.</small></span></div>
    ${Object.entries(ROLES).map(([g,[name,opts]])=>`<div class="tgl role"><span>${name}</span><div class="opts" data-role="${g}">${opts.map(([v,l])=>`<button data-v="${v}" aria-pressed="${PROF.roles[g]===v}">${l}</button>`).join('')}</div></div>`).join('')}
    <p class="note" style="margin:8px 0 0">Las perillas siempre controlan las primeras perillas del efecto que tengas abierto. Si tu controlador no tiene perillas, poné pads o teclas en "según la fuerza": cuanto más fuerte tocás, más alto el valor.</p>
    ${keysPart()}
    <div class="tgl" style="display:block"><span>Mapeos aprendidos</span>${maps.length?`<ul class="maps">${maps.map(([k,tg])=>`<li><code>${esc(describeKey(tg.key))}</code><span>${esc(targetLabel(tg))}</span><button class="ib" data-unmap="${esc(k)}" aria-label="Quitar mapeo">${IC.x}</button></li>`).join('')}</ul>`:'<small style="display:block;color:var(--ink2)">Ninguno. Tocá "Aprender un control", hacé clic en una perilla, una placa, un ojo de capa o el play, y después mové el control de tu controlador.</small>'}</div>`;
  $('#learnBtn').onclick=()=>setLearn(!LEARN.on);
  $('#wizBtn').onclick=()=>{WIZ={step:'knobs',knobs:[],pads:[],wheel:false};drawMidiSheet();};
  body.querySelectorAll('[data-role]').forEach(box=>box.onclick=e=>{const b=e.target.closest('button');if(!b)return;PROF.roles[box.dataset.role]=b.dataset.v;saveMidi();drawMidiSheet();});
  bindKeys();
  body.querySelectorAll('[data-unmap]').forEach(b=>b.onclick=()=>{delete MIDIMAP[b.dataset.unmap];saveMidi();drawMidiSheet();buildInsp();});
}
function wizHTML(){
  const k=WIZ.step==='knobs';
  return `<div class="wiz"><b>${k?'Paso 1 de 2: perillas y faders':'Paso 2 de 2: pads'}</b>
    <p>${k?'Mové cada perilla o fader de tu controlador, de a uno y en orden. Hasta 8. La rueda de modulación y el pitch bend también se detectan.':'Tocá cada pad de a uno y en orden. Hasta 16. No toques las teclas del piano.'}</p>
    <div class="found">${(k?WIZ.knobs.map((c,i)=>`<span>${i+1}: CC ${c}</span>`):WIZ.pads.map((p,i)=>`<span>${i+1}: ${esc(p.split(':')[1])}</span>`)).join('')||'<em>Esperando…</em>'}${k&&WIZ.wheel?'<span>Rueda o pitch bend</span>':''}</div>
    <div class="acts2" style="margin:12px 0 0">${k?`<button class="btn solid" id="wizNext">Siguiente</button><button class="btn" id="wizNone">No tengo perillas</button>`:`<button class="btn solid" id="wizDone">Terminar</button><button class="btn" id="wizNone">No tengo pads</button>`}<button class="btn" id="wizCancel">Cancelar</button></div></div>`;}
function bindWiz(){
  $('#wizCancel').onclick=()=>{WIZ=null;drawMidiSheet();};
  $('#wizNext')&&($('#wizNext').onclick=()=>{WIZ.step='pads';drawMidiSheet();});
  $('#wizNone').onclick=()=>{if(WIZ.step==='knobs'){WIZ.knobs=[];WIZ.step='pads';drawMidiSheet();}else finishWiz(true);};
  $('#wizDone')&&($('#wizDone').onclick=()=>finishWiz(false));}
function finishWiz(noPads){
  if(noPads)WIZ.pads=[];const hasK=WIZ.knobs.length>0,hasP=WIZ.pads.length>0;
  PROF={configured:true,knobs:WIZ.knobs,pads:WIZ.pads,wheel:WIZ.wheel,roles:{knobs:'perillas',pads:hasP?'efectos':'fuerza',keys:(!hasK&&!hasP&&!WIZ.wheel)?'fuerza':'capas',wheel:hasK?'intensidad':'perillas'}};
  WIZ=null;saveMidi();drawMidiSheet();toast('Controlador configurado. Podés cambiar qué hace cada parte abajo.');}
function wizInput(type,ch,d1,d2){
  if(WIZ.step==='knobs'){if(type===0xE0||(type===0xB0&&d1===1)){WIZ.wheel=true;drawMidiSheet();return;}
    if(type===0xB0&&d1!==64&&!WIZ.knobs.includes(d1)&&WIZ.knobs.length<8){WIZ.knobs.push(d1);drawMidiSheet();}return;}
  if(type===0x90&&d2>0){const k=ch+':'+d1;if(!WIZ.pads.includes(k)&&WIZ.pads.length<16){WIZ.pads.push(k);drawMidiSheet();}}}
function setLearn(v){LEARN.on=v;LEARN.target=null;LEARN.el?.classList.remove('wait');LEARN.el=null;document.body.classList.toggle('learning',v);drawMidiSheet();if(v){closeSheet(midiSheet);toast('Hacé clic en lo que quieras controlar. Escape para terminar.');}}
document.addEventListener('click',e=>{if(!LEARN.on)return;const el=e.target.closest('[data-learn]');if(!el||el.closest('.sheet'))return;e.preventDefault();e.stopPropagation();
  const kind=el.dataset.learn;let tg;
  if(kind==='param')tg={kind,l:el.dataset.l,u:el.dataset.u,k:el.dataset.k};
  else if(kind==='fx')tg={kind,l:S.selL,u:el.closest('.tile').dataset.u};
  else if(kind==='vis')tg={kind,l:el.closest('.lrow').dataset.lid};
  else if(kind==='scene')tg={kind,n:+el.dataset.n};
  else tg={kind};
  LEARN.el?.classList.remove('wait');LEARN.el=el;el.classList.add('wait');LEARN.target=tg;toast('Ahora mové un control o tocá un pad del controlador.');},true);
function idOf(tg){return tg.kind==='scene'?`scene:${tg.n}`:tg.kind==='param'?`param:${tg.l}:${tg.u}:${tg.k}`:tg.kind==='fx'?`fx:${tg.l}:${tg.u}`:tg.kind==='vis'?`vis:${tg.l}`:tg.kind;}
function applyTarget(tg,val,isNote){
  if(tg.kind==='param'){const c=ctrl(tg.u,tg.k);if(isNote)return;setParam(tg.l,tg.u,tg.k,c[3]+val/127*(c[4]-c[3]));}
  else if(tg.kind==='fx'){if(isNote||val>=64)toggleFx(tg.l,tg.u);}
  else if(tg.kind==='vis'){if(isNote||val>=64){const L=layerById(tg.l);if(L){L.vis=!L.vis;syncVideos();buildLayers();inspVis();custom();refresh();}}}
  else if(tg.kind==='scene'){if(isNote||val>=64)recallScene(+tg.n,{fromCtl:true});}
  else if(tg.kind==='play'){if(isNote||val>=64)togglePlay();}
  else if(tg.kind==='rec'){if(isNote||val>=64)setRec(!S.rec);}
}
const lastCC={};
function knobAt(i,norm){const kn=[...document.querySelectorAll('#insp .kn')][i];if(!kn)return;const c=ctrl(kn.dataset.u,kn.dataset.k);
  setParam(kn.dataset.l,kn.dataset.u,kn.dataset.k,c[3]+clamp(norm)*(c[4]-c[3]),kn);clearTimeout(kn._m);kn._m=setTimeout(()=>knobLabel(kn,false),450);}
const isPad=(ch,n)=>PROF.pads?PROF.pads.includes(ch+':'+n):ch===9;
/* without setup, pads follow the Launchkey Mini drum layout (channel 10): the top row, left to right, is pads 1 to 8
   (notes 40-43 and 48-51) and the bottom row is 9 to 16 (36-39 and 44-47) */
const LKPADS=[40,41,42,43,48,49,50,51,36,37,38,39,44,45,46,47];
const padIndex=(ch,n)=>PROF.pads?PROF.pads.indexOf(ch+':'+n):LKPADS.includes(n)?LKPADS.indexOf(n):(((n-36)%16)+16)%16;
/* "efectos" role: pads 1-8 open the 8 tabs of the effects bar (layer source, the 5 families, Active, Automation), in the order
   they are shown; pads 9-16 toggle the effects of the open tab, in the order of its pads on screen */
function padTabFx(){const L=selLayer();return S.tab==='activos'?FXU.filter(u=>L.fx[u.id].on):CATS.some(c=>c[0]===S.tab)?FXU.filter(u=>u.cat===S.tab):null;}
function padFlash(sel){const el=document.querySelector(sel);if(!el)return;el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit');}
function padOn(i,vel){const r=PROF.roles.pads,n=i+1;
  if(scMode()){const m=scenePadOn(i);padFlash(`#scGrid .slot[data-n="${i}"]`);return m;}
  if(r==='efectos'){
    if(i<8){const b=[...document.querySelectorAll('#cats [data-cat]')][i];if(!b)return padMiss(`Pad ${n}: no hay pestaña ${n}`);
      b.click();padFlash(`#cats [data-cat="${b.dataset.cat}"]`);const name=b.dataset.cat==='fuente'?U[selLayer().type].name:b.dataset.cat==='activos'?'Activos':b.dataset.cat==='auto'?'Automatización':CATS.find(c=>c[0]===b.dataset.cat)[1];
      return `Pad ${n}: abre ${name}`;}
    const list=padTabFx(),j=i-8;if(!list)return padMiss(`Pad ${n}: elegí una familia con los pads 1 a 8`);
    const u=list[j],tab=S.tab==='activos'?'Activos':CATS.find(c=>c[0]===S.tab)[1];if(!u)return `Pad ${n}: ${tab} tiene ${list.length} efectos`;
    const L=selLayer();toggleFx(S.selL,u.id);if(S.tab!=='activos'||L.fx[u.id].on)S.selU=u.id;
    buildCats();buildBrowser();buildInsp();padFlash(`#browser .tile[data-u="${u.id}"]`);return `Pad ${n}: ${L.fx[u.id].on?'prende':'apaga'} ${u.name}`;}
  if(r==='escenas')return scenePadOn(i);
  if(r==='fuerza'){knobAt(i%8,vel/127);return `Pad ${n}: perilla ${i%8+1}`;}
  if(r==='capas'){if(!KEYS.on)return padMiss('Los pads muestran capas, pero las teclas están desactivadas en MIDI.');const nl=keyLayers().length;
    keyDown('p'+i,i,vel);return i<nl?`Pad ${n}: muestra la capa ${n}`:padMiss(`Pad ${n}: no hay capa ${n} (hay ${nl}).`);}
  return `Pad ${n}: sin acción`;}
let padMissT=0;function padMiss(m){const t=performance.now();if(t-padMissT>1500){padMissT=t;toast(m);}return m;}
function midiMon(m){const el=$('#midiMon');if(el&&midiSheet.classList.contains('open'))el.textContent=m;}
function noteOnKey(ch,n,vel){const r=PROF.roles.keys,i=KEYORDER[n%12];
  if(r==='capas'&&KEYS.on)keyDown('m'+ch+':'+n,i,vel);else if(r==='fuerza'&&i<8)knobAt(i,vel/127);}
function wheel(kind,v){const r=PROF.roles.wheel;
  if(r==='perillas')knobAt(kind==='mod'?0:1,v);
  else if(r==='intensidad'){WHEEL=kind==='pb'?Math.abs(v-.5)*2:v;BOOST_T=Math.max(CHORDB,WHEEL*1.6);if(S.playing){}else kickBoost();post({type:'boost',v:BOOST});}}
const CCQ=new Map();let ccRaf=0;
function onMidi(e){const d=e.data;if(!d||d.length<2)return;const type=d[0]&0xf0;
  if(!WIZ&&!(LEARN.on&&LEARN.target)&&((type===0xB0&&d[2]>0&&d[2]<127)||type===0xE0)){CCQ.set(d[0]+':'+(type===0xE0?'pb':d[1]),d);
    if(!ccRaf)ccRaf=requestAnimationFrame(()=>{ccRaf=0;const q=[...CCQ.values()];CCQ.clear();for(const m of q)safeMidi(m);});return;}
  safeMidi(d);}
function safeMidi(d){try{handleMidi({data:d});}catch(err){console.warn('MIDI',err);}}
function midiDetach(){if(midi){midi.onstatechange=null;for(const i of midi.inputs.values()){i.onmidimessage=null;try{i.close();}catch(e){}}}midi=null;CCQ.clear();releaseMidiNotes();}
function releaseMidiNotes(){let any=false;for(const k of [...HELD.keys()])if(k[0]==='m'||k[0]==='p'){HELD.delete(k);any=true;}if(any)applyKeys();if(WHEEL){WHEEL=0;BOOST_T=CHORDB;kickBoost();}}
function midiOff(){midiDetach();midiState='off';drawMidiSheet();toast('MIDI apagado. El controlador ya no mueve nada.');}
function midiRestart(){midiDetach();midiState='idle';drawMidiSheet();setTimeout(()=>{initMIDI().then(()=>{if(midiState==='ok')toast(midiDevices().length?'MIDI reconectado.':'MIDI encendido. Conectá el controlador por USB.');});},150);}
function handleMidi(e){
  const [st,d1,d2=0]=e.data,type=st&0xf0,ch=st&0x0f;if(type!==0xB0&&type!==0x90&&type!==0x80&&type!==0xE0)return;blinkLed();
  if(WIZ){wizInput(type,ch,d1,d2);return;}
  if(type===0xE0){if(PROF.roles.wheel!=='nada')wheel('pb',(d1|(d2<<7))/16383);return;}
  if(type===0x80||(type===0x90&&d2===0)){if(isPad(ch,d1)){const pi=padIndex(ch,d1);if(pi>=0)scenePadOff(pi);keyUp('p'+pi);}else keyUp('m'+ch+':'+d1);return;}
  const isNote=type===0x90,key=isNote?`note:${ch}:${d1}`:`cc:${d1}`;
  if(LEARN.on&&LEARN.target){const tg={...LEARN.target,key};if(tg.kind==='param'&&isNote){toast('Para una perilla usá una perilla del controlador, no un pad.');return;}
    for(const k in MIDIMAP)if(MIDIMAP[k].key===key)delete MIDIMAP[k];MIDIMAP[idOf(tg)]=tg;saveMidi();LEARN.el?.classList.remove('wait');LEARN.el?.closest('.kn')?.classList.add('mapped');LEARN.el=null;LEARN.target=null;
    if(tg.kind==='scene')drawScenes();toast(`${describeKey(key)} controla: ${targetLabel(tg)}.`);return;}
  for(const tg of Object.values(MIDIMAP))if(tg.key===key){applyTarget(tg,d2,isNote);midiMon(`${describeKey(key)} → ${targetLabel(tg)}`);return;}
  if(!isNote){midiMon(`CC ${d1} = ${d2}, canal ${ch+1}`);
    let mi=PROF.knobs.indexOf(d1);
    if(mi<0){if(d1===115){if(d2>=64)togglePlay();return;}if(d1===117){if(d2>=64)setRec(!S.rec);return;}
      if(d1===1){if(PROF.roles.wheel!=='nada')wheel('mod',d2/127);return;}if(d1===64||d1>=120)return;}
    SEEN.add(d1);
    if(mi<0&&!PROF.configured){const slot=PROF.knobs.findIndex(c=>!SEEN.has(c));if(slot>=0){PROF.knobs[slot]=d1;mi=slot;saveMidi();toast(`Perilla nueva: CC ${d1} ahora es la perilla ${slot+1}.`);}}
    if(mi>=0&&PROF.roles.knobs==='perillas')knobAt(mi,d2/127);
    return;}
  const what=`Nota ${d1}, canal ${ch+1}`;
  if(isPad(ch,d1)){const i=padIndex(ch,d1);if(i>=0)midiMon(`${what} → ${padOn(i,d2)}`);return;}
  midiMon(`${what} → la lee como tecla del piano${PROF.configured?'':'. Si es un pad, tocá Configurar mi controlador'}`);
  noteOnKey(ch,d1,d2);
}

/* ================= keys: solo layers, chords intensify ================= */
const KEYORDER=[0,7,1,8,2,3,9,4,10,5,11,6],KEYLBL=['Do','Re','Mi','Fa','Sol','La','Si','Do#','Re#','Fa#','Sol#','La#'];
const KEYS={on:true,mode:'Mantener',chord:.6};try{Object.assign(KEYS,JSON.parse(localStorage.getItem('bastidor-keys')||'{}'));}catch(e){}
const saveKeys=()=>{try{localStorage.setItem('bastidor-keys',JSON.stringify(KEYS));}catch(e){}};
const HELD=new Map();let KEYSAVE=null,boostRaf=0,CHORDB=0;
function keyDown(id,idx,vel){if(HELD.has(id))return;HELD.set(id,{idx,vel});applyKeys();}
function keyUp(id){if(!HELD.delete(id))return;applyKeys(true);}
function applyKeys(release){
  const top=keyLayers(),idxs=new Set([...HELD.values()].map(h=>h.idx).filter(i=>i<top.length));
  if(release&&KEYS.mode==='Mantener'){if(!HELD.size)KEYSAVE=null;}
  else if(idxs.size){if(!KEYSAVE)KEYSAVE=new Map(S.layers.map(l=>[l.id,l.vis]));const on=new Set(top.filter((L,i)=>idxs.has(i)));for(const L of S.layers)if(L.type!=='fondo')L.vis=on.has(L);}
  else if(KEYSAVE){if(KEYS.mode==='Mientras se aprieta')for(const L of S.layers)if(KEYSAVE.has(L.id))L.vis=KEYSAVE.get(L.id);KEYSAVE=null;}
  const n=HELD.size,vel=n?[...HELD.values()].reduce((a,h)=>a+h.vel,0)/n/127:0;
  CHORDB=n>=2?Math.min(2,KEYS.chord*(n-1)*(.5+.5*vel)):0;BOOST_T=Math.max(CHORDB,WHEEL*1.6);
  syncVideos();buildLayers();inspVis();persist();if(!S.playing){render(S.t);}kickBoost();}
function stepBoost(){const d=BOOST_T-BOOST;BOOST+=d*(d>0?.45:.07);if(Math.abs(d)<.002)BOOST=BOOST_T;post({type:'boost',v:BOOST});}
function kickBoost(){if(S.playing)return;cancelAnimationFrame(boostRaf);const step=()=>{stepBoost();if(!(AUD.mode==='live'&&AUD.an))render(S.t);if(BOOST!==BOOST_T)boostRaf=requestAnimationFrame(step);};boostRaf=requestAnimationFrame(step);}
if(!OUT){
  document.addEventListener('keydown',e=>{if(scMode()||!KEYS.on||e.repeat||e.shiftKey||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,select'))return;const m=/^Digit([1-9])$/.exec(e.code);if(!m)return;e.preventDefault();keyDown('k'+m[1],+m[1]-1,100);});
  document.addEventListener('keyup',e=>{const m=/^Digit([1-9])$/.exec(e.code);if(m)keyUp('k'+m[1]);});
  addEventListener('blur',()=>{if(HELD.size){HELD.clear();applyKeys();}});
}

/* ================= scenes: 16 snapshots inside the project, fired live ================= */
const NSC=16;
const SCN={slots:Array(NSC).fill(null),cur:-1,xf:'1 beat',ref:'',mod:false};
const XFOPTS={'Corte':0,'1 beat':1,'2 beats':2,'4 beats':4,'8 beats':8};
const THUMBRE=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]{1,400000}$/;
const snapState=()=>{const d=serial();return JSON.parse(JSON.stringify({layers:d.layers,master:d.master},(k,v)=>k==='_g'?undefined:v));};
/* "modificada": after a scene is loaded or saved, any change to the look marks it, so it can be updated on purpose */
function scnRef(){SCN.ref=JSON.stringify(snapState());SCN.mod=false;}
let scnChkT=0;function scnCheck(){if(OUT||SCN.cur<0||scnChkT)return;scnChkT=setTimeout(()=>{scnChkT=0;if(SCN.cur<0)return;const m=JSON.stringify(snapState())!==SCN.ref;if(m!==SCN.mod){SCN.mod=m;drawScenes();}},250);}
/* the thumbnail never blocks the show: the canvas keeps its last frame (preserveDrawingBuffer), so it is copied off the
   critical path with createImageBitmap and encoded once the browser is idle. The music keeps sounding without a hiccup. */
const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:600}):setTimeout(f,60);
function sceneThumb(slot){idle(async()=>{try{if(SCN.slots.indexOf(slot)<0)return;
  const o=$('#out'),r=o.width/o.height;let w=96,h=Math.round(96/r);if(h>96){h=96;w=Math.round(96*r);}
  const bm=await createImageBitmap(o);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(bm,0,0,w,h);bm.close?.();
  await new Promise(res=>idle(res));if(SCN.slots.indexOf(slot)<0)return;slot.thumb=c.toDataURL('image/jpeg',.7);drawScenes();}catch(e){}});}
function saveScene(i,o={}){if(OUT||i<0||i>=NSC)return;const upd=!!SCN.slots[i];const slot={state:snapState(),thumb:''};SCN.slots[i]=slot;SCN.cur=i;scnRef();markDirty();drawScenes();sceneThumb(slot);
  scFlash(i);if(!o.quiet)toast(upd?`Escena ${i+1} actualizada.`:`Escena ${i+1} guardada.`);}
function saveNext(){const i=SCN.slots.findIndex(s=>!s);if(i<0){toast('Las 16 escenas están llenas. Actualizá o borrá una.');return;}saveScene(i);}
function clearScene(i){const prev=SCN.slots[i];if(!prev)return;const wasCur=SCN.cur===i;SCN.slots[i]=null;if(wasCur)SCN.cur=-1;markDirty();drawScenes();
  toast(`Escena ${i+1} borrada.`,{label:'Deshacer',fn:()=>{SCN.slots[i]=prev;if(wasCur&&SCN.cur<0){SCN.cur=i;scnCheck();}markDirty();drawScenes();}});}
function clearScenes(){SCN.slots=Array(NSC).fill(null);SCN.cur=-1;SCN.mod=false;drawScenes();}
function sceneData(){return {xf:SCN.xf,slots:SCN.slots.map(s=>s?{state:s.state,thumb:s.thumb}:null)};}
function loadScenes(d,xf){clearScenes();if(!d||typeof d!=='object')return;if(Object.hasOwn(XFOPTS,d.xf))SCN.xf=d.xf;else if(Object.hasOwn(XFOPTS,xf))SCN.xf=xf;
  const sl=Array.isArray(d.slots)?d.slots.slice(0,NSC):[];sl.forEach((s,i)=>{if(s&&typeof s==='object'&&s.state&&typeof s.state==='object'&&Array.isArray(s.state.layers))
    SCN.slots[i]={state:{layers:s.state.layers.slice(0,64),master:s.state.master&&typeof s.state.master==='object'?s.state.master:{}},thumb:typeof s.thumb==='string'&&THUMBRE.test(s.thumb)?s.thumb:''};});drawScenes();}
let xfRaf=0;
function xfKick(){if(S.playing||OUT||(AUD.mode==='live'&&AUD.an)||xfRaf)return;const step=()=>{xfRaf=0;if(S.playing||(AUD.mode==='live'&&AUD.an))return;render(S.t);if(XF.on)xfRaf=requestAnimationFrame(step);};xfRaf=requestAnimationFrame(step);}
let sceneTurn=0;
function recallScene(i,o={}){if(OUT)return;const s=SCN.slots[i];if(!s){if(!o.fromCtl)saveScene(i);else toast(`La escena ${i+1} está vacía.`);return;}
  /* its videos are opened first, while the current scene stays on screen, so it never starts in black */
  const turn=++sceneTurn;if(!o.ready){const ids=new Set(clipIds(s.state.layers)),cold=BIN.filter(b=>b.kind==='video'&&ids.has(b.id)&&(b.parked||b.el.readyState<1));
    if(cold.length){const all=cold.map(b=>new Promise(ok=>{b.el.addEventListener('loadeddata',ok,{once:true});wakeVideo(b);}));
      Promise.race([Promise.all(all),new Promise(ok=>setTimeout(ok,900))]).then(()=>{if(turn===sceneTurn)recallScene(i,{...o,ready:true});});return;}}
  const sec=(XFOPTS[SCN.xf]||0)*60/S.bpm;if(sec>0)xfCapture(sec);
  const keepT=S.t;KEYSAVE=null;HELD.clear();
  hydrate({...serial(),layers:s.state.layers,master:s.state.master,scene:''},true);S.t=keepT;
  if(!layerById(S.selL)){S.selL=S.layers[S.layers.length-1]?.id||'master';}const L=selLayer();if(S.tab==='fuente'){if(L.type==='master')S.tab='tiempo';else S.selU=L.type;}
  SCN.cur=i;resizeRec();syncTop();buildLayers();buildCats();buildBrowser();buildInsp();syncVideos();if(S.playing&&!liveNow())seekVideos(S.t);
  XFPOST=sec;markDirty();markState();scnRef();
  if(!S.playing){if(!(AUD.mode==='live'&&AUD.an))render(S.t);xfKick();}drawScenes();scFlash(i);}
const IC_UPD='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v3h-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const IC_DEL='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
/* computer keyboard in Escenas mode, laid out like the pads: 1-8 is the top row, Q-I the bottom row; the numeric keypad goes 1-9 and 0 = 10 */
const SCKEYS=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8',...TABKEYS],SCKLBL=['1','2','3','4','5','6','7','8',...TABLBL];
const keyScene=code=>{const k=SCKEYS.indexOf(code);if(k>=0)return k;const m=/^Numpad([0-9])$/.exec(code);return m?(m[1]==='0'?9:+m[1]-1):-1;};
function slotHTML(s,i){const mk=MIDIMAP[`scene:${i}`],cur=SCN.cur===i,mod=cur&&SCN.mod;
  return `<div class="slot${s?' full':''}${cur?' cur':''}${mod?' mod':''}" data-n="${i}">`+
    `<button class="sgo" data-n="${i}" data-learn="scene" aria-pressed="${cur}" aria-label="${s?`Escena ${i+1}${mod?', modificada':''}`:`Escena ${i+1}, vacía: tocá para guardar lo que se ve`}" `+
    `title="${s?(mod?`Escena ${i+1}, con cambios sin guardar. Clic: volver a como estaba.`:`Escena ${i+1}. Clic: ir.`):`Escena ${i+1} vacía. Clic: guardar lo que se ve ahora.`}">`+
    `${s&&s.thumb?`<img src="${esc(s.thumb)}" alt="">`:''}<span class="sn mono">${i+1}</span><kbd class="skey" aria-hidden="true">${SCKLBL[i]}</kbd>${!s?'<span class="splus" aria-hidden="true">+</span>':''}${mk?'<span class="smidi" aria-hidden="true"></span>':''}${mod?'<span class="smod" aria-hidden="true"></span>':''}</button>`+
    `${s?`<span class="sacts"><button class="sact${mod?' hot':''}" data-act="upd" aria-label="Actualizar la escena ${i+1} con lo que se ve" title="Actualizar con lo que se ve ahora">${IC_UPD}</button><button class="sact" data-act="del" aria-label="Borrar la escena ${i+1}" title="Borrar">${IC_DEL}</button></span>`:''}</div>`;}
function drawScenes(){if(OUT)return;const html=SCN.slots.map(slotHTML).join('');
  for(const id of ['#slots','#scGrid']){const box=$(id);if(box)box.innerHTML=html;}
  for(const id of ['#scXf','#scXf2']){const x=$(id);if(x)x.value=SCN.xf;}
  const st=$('#scState');if(st){const n=SCN.slots.filter(Boolean).length;st.textContent=SCN.cur<0?`${n} de ${NSC} guardadas`:SCN.mod?`Escena ${SCN.cur+1}, con cambios`:`Sonando: escena ${SCN.cur+1}`;st.classList.toggle('hot',SCN.cur>=0&&SCN.mod);}}
function scFlash(i){requestAnimationFrame(()=>document.querySelectorAll(`.slot[data-n="${i}"]`).forEach(el=>{el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit');}));}
/* pads in Escenas mode: an empty pad saves what is on screen, a full pad goes to its scene. Holding the pad of the
   scene that is playing for 1 second updates it with the changes; a short tap brings it back as it was saved. */
const PADHOLD=new Map();
function scenePadOn(i){const n=i+1;if(i>=NSC)return `Pad ${n}: sin acción`;const s=SCN.slots[i];
  if(!s){saveScene(i);return `Pad ${n}: guarda la escena ${n}`;}
  if(SCN.cur===i&&SCN.mod){clearTimeout(PADHOLD.get(i));PADHOLD.set(i,setTimeout(()=>{PADHOLD.delete(i);saveScene(i);},1000));document.querySelectorAll(`.slot[data-n="${i}"]`).forEach(el=>el.classList.add('hold'));return `Pad ${n}: mantenelo 1 segundo para actualizar la escena ${n}`;}
  recallScene(i,{fromCtl:true});return `Pad ${n}: escena ${n}`;}
function scenePadOff(i){const t=PADHOLD.get(i);document.querySelectorAll(`.slot[data-n="${i}"].hold`).forEach(el=>el.classList.remove('hold'));if(t==null)return;clearTimeout(t);PADHOLD.delete(i);recallScene(i,{fromCtl:true});}
/* Editar / Escenas: what the pads (and the bar under the monitor) do. Only on screens wide enough to show that bar. */
const WIDE=matchMedia('(min-width:921px)');
let PMODE='editar';try{if(localStorage.getItem('xekuoia-modo')==='escenas')PMODE='escenas';}catch(e){}
const scMode=()=>PMODE==='escenas'&&WIDE.matches;
function setPMode(m,o={}){if(OUT)return;PMODE=m==='escenas'?'escenas':'editar';try{localStorage.setItem('xekuoia-modo',PMODE);}catch(e){}
  for(const id of PADHOLD.keys())scenePadOff(id);
  document.body.dataset.pmode=PMODE;$('#modeEd').setAttribute('aria-checked',PMODE==='editar');$('#modeSc').setAttribute('aria-checked',PMODE==='escenas');
  $('#fxSc').hidden=PMODE!=='escenas';
  if(!o.quiet)toast(PMODE==='escenas'?'Modo Escenas: los pads 1 a 16 van a las escenas.':'Modo Editar: los pads eligen familias y prenden efectos.');}
if(!OUT){
  const onSlots=e=>{if(LEARN.on)return;const act=e.target.closest('.sact'),b=e.target.closest('.slot');if(!b)return;const i=+b.dataset.n;
    if(act){if(act.dataset.act==='del')clearScene(i);else saveScene(i);return;}
    if(!e.target.closest('.sgo'))return;
    if(e.altKey){clearScene(i);return;}if(e.shiftKey){saveScene(i);return;}recallScene(i);};
  const onCtx=e=>{const b=e.target.closest('.slot');if(!b||!SCN.slots[+b.dataset.n])return;e.preventDefault();clearScene(+b.dataset.n);};
  for(const id of ['#slots','#scGrid']){const box=$(id);if(!box)continue;box.addEventListener('click',onSlots);box.addEventListener('contextmenu',onCtx);}
  for(const id of ['#scSave','#scSave2'])$(id)?.addEventListener('click',saveNext);
  for(const id of ['#scXf','#scXf2'])$(id)?.addEventListener('change',e=>{if(Object.hasOwn(XFOPTS,e.target.value)){SCN.xf=e.target.value;markDirty();drawScenes();}});
  $('#modeEd').addEventListener('click',()=>{if(PMODE!=='editar')setPMode('editar');});
  $('#modeSc').addEventListener('click',()=>{if(PMODE!=='escenas')setPMode('escenas');});
  $('.fxmode').addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();setPMode(PMODE==='escenas'?'editar':'escenas');(PMODE==='escenas'?$('#modeSc'):$('#modeEd')).focus();});
  document.addEventListener('keydown',e=>{if(!e.shiftKey||e.repeat||e.metaKey||e.ctrlKey||e.target.closest('input,textarea,select'))return;const m=/^Digit([1-8])$/.exec(e.code);if(!m)return;e.preventDefault();
    const i=+m[1]-1;if(e.altKey)saveScene(i);else recallScene(i,{fromCtl:true});});
  document.addEventListener('keydown',e=>{if(!scMode()||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('.veil.open,.sheet.open'))return;
    const i=keyScene(e.code);if(i<0)return;e.preventDefault();e.stopPropagation();scenePadOn(i);},true);
  document.addEventListener('keyup',e=>{const i=keyScene(e.code);if(i>=0)scenePadOff(i);});
  setPMode(PMODE,{quiet:true});
  drawScenes();
}
/* ================= sound source sheet ================= */
const soundSheet=$('#soundSheet');
function drawSound(){if(OUT||!soundSheet)return;
  const live=AUD.mode==='live'&&AUD.an,sys=live&&AUD.sys,srcName=live?AUD.label:(abuf?aname:'');
  $('#sndLed')?.classList.toggle('ok',audioActive());$('#sndLed2')?.classList.toggle('ok',audioActive());
  const errMsg=AUD.err==='NotAllowedError'||AUD.err==='SecurityError'?(IN_ARTIFACT?'Dentro de Claude el navegador no da acceso al micrófono ni a la placa de audio. Usá xekuoia.html abierto con Chrome desde tu compu.':'El navegador no dio permiso. Tocá el ícono a la izquierda de la dirección, permití el micrófono y probá de nuevo.')
    :AUD.err==='NotFoundError'?'No encuentro ninguna entrada de audio conectada.':AUD.err==='unsupported'?'Este navegador no permite entradas de audio.':AUD.err?'No se pudo abrir la entrada ('+AUD.err+').':'';
  const sysErr=AUD.serr==='NotAllowedError'||AUD.serr==='SecurityError'?(IN_ARTIFACT?'Dentro de Claude el navegador no deja capturar el audio de la compu. Usá xekuoia.html abierto con Chrome.':'Se canceló o Chrome no dio permiso para compartir.')
    :AUD.serr==='noaudio'?'No llegó sonido. Al compartir, activá Compartir audio del sistema; en Windows aparece al elegir Pantalla completa. En Mac, Chrome solo comparte el audio de una pestaña: elegí la pestaña donde suena la música.'
    :AUD.serr==='unsupported'?'Este navegador no puede capturar el audio de la compu. Usá Chrome o Edge.':AUD.serr?'No se pudo capturar el audio ('+AUD.serr+').':'';
  const cab=findCable(),onCab=live&&!sys&&isCable({label:AUD.label}),cabOpen=AUD.cableOpen??!!AUD.cerr;
  $('#sndBody').innerHTML=`
   <div class="stat">${audioActive()?`<span class="led ok"></span>${sys?'Sonando':live?'Entrada en vivo':'Track'}: ${esc(srcName)}`:'Sin sonido todavía. Lo audio-reactivo queda en reposo.'}</div>
   <div class="bands">${Object.entries(BANDS).map(([k,n])=>`<div><span>${n}</span><div class="meter"><i id="bm-${k}"></i></div></div>`).join('')}</div>
   <div class="srcs">
    <section class="src${!live&&abuf?' cur':''}"><b>Track de audio</b><p>Subí una canción: suena por los parlantes, mueve todo lo audio-reactivo y se incluye al exportar.</p>
      <label class="btn${!live&&abuf?'':' solid'}" style="position:relative;cursor:pointer">${abuf?'Cambiar track':'Subir track'}<input type="file" id="trackIn" accept="audio/*" style="position:absolute;opacity:0;width:1px;height:1px"></label>${live&&abuf?` <button class="btn" id="useTrack">Volver al track</button>`:''}</section>
    <section class="src${live&&!sys?' cur':''}"><b>Entrada en vivo</b><p>El micrófono de la compu o tu placa de audio (Focusrite y similares). Ideal para tocar en vivo.</p>
      ${AUD.devices.length?`<select class="pillsel" id="devSel" aria-label="Entrada de audio">${AUD.devices.map((d,i)=>`<option value="${esc(d.deviceId)}"${d.deviceId===AUD.devId?' selected':''}>${esc(d.label||'Entrada '+(i+1))}${isCable(d)?' · cable virtual':''}</option>`).join('')}</select>`:''}
      ${cab&&!onCab?`<div class="cabhit"><span>Encontré tu cable virtual.</span><button class="btn" data-cable>Usar ${esc(cableName(cab))}</button></div>`:''}
      <div class="acts2" style="margin:10px 0 0"><button class="btn${live&&!sys?'':' solid'}" id="liveBtn">${live&&!sys?'Cambiar entrada':'Usar entrada en vivo'}</button>${live&&!sys?`<button class="btn" id="liveOff">Desconectar</button>`:''}</div>
      ${errMsg?`<p class="err">${esc(errMsg)}</p>`:''}
      <div class="tgl"><span>Escuchar por los parlantes<small>Apagado evita acoples si usás micrófono.</small></span><button class="switch" id="monSw" role="switch" aria-checked="${AUD.monitor}" aria-label="Escuchar por los parlantes" style="--hue:#7ee06a"><i></i></button></div>
      ${live&&!sys?'<p class="note" style="margin-top:8px">Con entrada en vivo, la exportación sale sin audio y sin reacción al sonido: para un video de tu canción, subí el track.</p>':''}</section>
    <section class="src${sys?' cur':''}"><b>Audio de la compu</b><p>Lo que esté sonando en tu compu: Spotify, YouTube o cualquier programa. Chrome te va a pedir compartir la pantalla: elegí <strong>Pantalla completa</strong> y activá <strong>Compartir audio del sistema</strong>. Después tocá <strong>Ocultar</strong> en la ventanita de Chrome. Solo se usa el sonido.</p>
      <div class="acts2" style="margin:10px 0 0">${sys?'<button class="btn" id="sysOff">Desconectar</button>':'<button class="btn solid" id="sysBtn">Usar audio de la compu</button>'}</div>
      ${sys&&AUD.surf==='monitor'?'<div class="cabhit"><span>Tocá Ocultar en la ventanita de Chrome que avisa que compartís la pantalla. Se va y la música sigue.</span></div>':''}
      ${sys&&AUD.surf==='browser'?'<div class="cabhit warn"><span>Compartiste una pestaña y por eso Chrome muestra la barra. Para sacarla, compartí de nuevo y elegí Pantalla completa.</span><button class="btn" id="sysAgain">Compartir de nuevo</button></div>':''}
      ${sysErr?`<p class="err">${esc(sysErr)}</p>`:''}
      ${sys?'<p class="note" style="margin-top:8px">La exportación sale sin audio y sin reacción al sonido: para un video con esa música, subí el track.</p>':''}
      <details class="cab" id="cabHelp"${cabOpen?' open':''}><summary>Avanzado: usar un cable virtual</summary>
        <p>Si no querés compartir la pantalla cada vez, en Windows podés instalar un cable de audio virtual, gratis:</p>
        <ol>
          <li><span>Instalá VB-Cable como administrador y reiniciá la compu:</span> <a href="https://vb-audio.com/Cable/" target="_blank" rel="noopener noreferrer">vb-audio.com/Cable</a></li>
          <li>Poné la música en otro navegador (Edge, por ejemplo) o en Spotify, y dale play.</li>
          <li>En Windows, abrí Sonido, Mezclador de volumen, y en esa app elegí la salida CABLE Input.</li>
          <li>Volvé acá y tocá el botón. Para escucharla, prendé Escuchar por los parlantes.</li>
        </ol>
        ${onCab?'<p class="cabok">Listo: estás usando el cable virtual.</p>':`<button class="btn" data-cable>${cab?'Usar '+esc(cableName(cab)):'Buscar el cable'}</button>`}
        ${AUD.cerr==='nocable'?'<p class="err">No encuentro CABLE Output. Revisá que VB-Cable esté instalado, reiniciá la compu y probá de nuevo.</p>':''}
      </details></section>
   </div>`;
  $('#trackIn').onchange=e=>{const f=e.target.files[0];if(f)loadAudio(f);};
  $('#useTrack')&&($('#useTrack').onclick=()=>{stopLive();AUD.mode='file';buildBin();drawSound();refresh();});
  $('#liveBtn').onclick=()=>startLive($('#devSel')?.value||AUD.devId);
  $('#liveOff')&&($('#liveOff').onclick=()=>{stopLive();buildBin();drawSound();refresh();});
  document.querySelectorAll('#sndBody [data-cable]').forEach(b=>b.onclick=useCable);
  $('#cabHelp summary').onclick=()=>{AUD.cableOpen=!$('#cabHelp').open;};
  $('#sysAgain')&&($('#sysAgain').onclick=startSystem);
  $('#sysBtn')&&($('#sysBtn').onclick=startSystem);
  $('#sysOff')&&($('#sysOff').onclick=()=>{stopLive();buildBin();drawSound();refresh();});
  $('#devSel')&&($('#devSel').onchange=e=>{if(live)startLive(e.target.value);else AUD.devId=e.target.value;});
  $('#monSw').onclick=()=>{setMonitor(!AUD.monitor);drawSound();};
  meters();}
if(!OUT)navigator.mediaDevices?.addEventListener?.('devicechange',()=>{if(soundSheet?.classList.contains('open'))listDevices().then(()=>{if(findCable())AUD.cerr='';drawSound();});});
if(!OUT){$('#sndBtn').addEventListener('click',e=>{soundSheet.classList.contains('open')?closeSheet(soundSheet):(listDevices().then(drawSound),drawSound(),openSheet(soundSheet,e.currentTarget));});}


/* ================= resizable panel and layer column ================= */
const UI=(()=>{try{return JSON.parse(localStorage.getItem('xekuoia-ui')||'{}')||{};}catch(e){return {};}})();
function applyUI(){const st=document.body.style;for(const [k,v] of [['panelW','--panelW'],['panelH','--panelH'],['layersW','--layersW']])if(UI[k])st.setProperty(v,UI[k]+'px');else st.removeProperty(v);}
function saveUI(){try{localStorage.setItem('xekuoia-ui',JSON.stringify(UI));}catch(e){}}
function grip(el,get){let st=null;
  const apply=(key,val)=>{const [min,max]=get().lim();UI[key]=Math.round(clamp(val,min,max));applyUI();};
  el.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();el.setPointerCapture(e.pointerId);const g=get();st={x:e.clientX,y:e.clientY,v:g.cur(),key:g.key,dir:g.dir};document.body.classList.add('resizing');});
  el.addEventListener('pointermove',e=>{if(!st)return;const d=st.dir==='x+'?e.clientX-st.x:st.dir==='x-'?st.x-e.clientX:st.y-e.clientY;apply(st.key,st.v+d);});
  const end=()=>{if(!st)return;st=null;document.body.classList.remove('resizing');saveUI();refresh();};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('dblclick',()=>{delete UI[get().key];applyUI();saveUI();refresh();});
  el.addEventListener('keydown',e=>{const g=get(),step=e.shiftKey?64:16;let d=0;
    if(g.dir==='y'){if(e.key==='ArrowUp')d=step;else if(e.key==='ArrowDown')d=-step;}else{if(e.key==='ArrowLeft')d=g.dir==='x-'?step:-step;else if(e.key==='ArrowRight')d=g.dir==='x-'?-step:step;}
    if(!d)return;e.preventDefault();apply(g.key,g.cur()+d);saveUI();});}
if(!OUT){applyUI();
  grip($('#panelGrip'),()=>{const side=document.body.dataset.layout==='side',pn=$('#panel');
    return side?{key:'panelW',dir:'x-',cur:()=>pn.getBoundingClientRect().width,lim:()=>[380,Math.max(400,innerWidth-420)]}
               :{key:'panelH',dir:'y',cur:()=>pn.getBoundingClientRect().height,lim:()=>[240,Math.max(260,innerHeight-300)]};});
  grip($('#layersGrip'),()=>({key:'layersW',dir:'x+',cur:()=>$('.layers').getBoundingClientRect().width,lim:()=>[220,Math.min(560,$('#panel').getBoundingClientRect().width*.5)]}));
  const lbl=()=>{const side=document.body.dataset.layout==='side';$('#panelGrip').setAttribute('aria-orientation',side?'vertical':'horizontal');$('#panelGrip').setAttribute('aria-label',side?'Arrastrá para cambiar el ancho':'Arrastrá para cambiar el alto');};
  lbl();new MutationObserver(lbl).observe(document.body,{attributes:true,attributeFilter:['data-layout']});}

/* ================= 3D objects: OBJ (+MTL, textures), GLB / glTF, STL ================= */
const MODEL_RE=/\.(obj|glb|gltf|stl|svg)$/i,isModelName=n=>MODEL_RE.test(n||'');
const isSvgFile=f=>/\.svg$/i.test(f.name)||f.type==='image/svg+xml';
const isModelFile=f=>isModelName(f.name)||String(f.type).startsWith('model/')||f.type==='image/svg+xml';
/* --- tiny column-major mat4 helpers --- */
const M4={
  id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;},
  tr(x,y,z){const m=M4.id();m[12]=x;m[13]=y;m[14]=z;return m;},
  sc(x,y,z){const m=M4.id();m[0]=x;m[5]=y??x;m[10]=z??x;return m;},
  rx(a){const c=Math.cos(a),s=Math.sin(a),m=M4.id();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m;},
  ry(a){const c=Math.cos(a),s=Math.sin(a),m=M4.id();m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m;},
  rz(a){const c=Math.cos(a),s=Math.sin(a),m=M4.id();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m;},
  persp(f,asp,n,fa){const t=1/Math.tan(f/2),m=new Float32Array(16);m[0]=t/asp;m[5]=t;m[10]=(fa+n)/(n-fa);m[11]=-1;m[14]=2*fa*n/(n-fa);return m;},
  ortho(l,r,b,t,n,f){const m=M4.id();m[0]=2/(r-l);m[5]=2/(t-b);m[10]=-2/(f-n);m[12]=-(r+l)/(r-l);m[13]=-(t+b)/(t-b);m[14]=-(f+n)/(f-n);return m;},
  quat(q){const [x,y,z,w]=q,m=M4.id();m[0]=1-2*(y*y+z*z);m[1]=2*(x*y+z*w);m[2]=2*(x*z-y*w);m[4]=2*(x*y-z*w);m[5]=1-2*(x*x+z*z);m[6]=2*(y*z+x*w);m[8]=2*(x*z+y*w);m[9]=2*(y*z-x*w);m[10]=1-2*(x*x+y*y);return m;}
};
/* --- mesh assembly: groups of triangles sharing a material --- */
function finishMesh(pos,nrm,uv,idx,groups,needN,skip){
  const nv=pos.length/3;if(!nv||!idx.length)throw new Error('empty');
  const P=new Float32Array(pos),N=new Float32Array(nrm.length===pos.length?nrm:pos.length),T=new Float32Array(uv.length===nv*2?uv:nv*2),I=nv>65535?new Uint32Array(idx):new Uint16Array(idx);
  if(needN){const acc=new Float32Array(nv*3);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;
      const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      for(const k of [a,b,c]){acc[k]+=nx;acc[k+1]+=ny;acc[k+2]+=nz;}}
    for(let i=0;i<nv;i++){const k=i*3;if(N[k]||N[k+1]||N[k+2])continue;const l=Math.hypot(acc[k],acc[k+1],acc[k+2])||1;N[k]=acc[k]/l;N[k+1]=acc[k+1]/l;N[k+2]=acc[k+2]/l;}}
  // fit inside a unit sphere around the bounding-box centre
  const mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];
  const out=skip?.length?i=>skip.some(([a,b])=>i>=a*3&&i<b*3):()=>false;/* flames do not count for the size */
  for(let i=0;i<P.length;i+=3)for(let j=0;j<3;j++){const v=P[i+j];if(!Number.isFinite(v)){P[i+j]=0;continue;}if(out(i))continue;if(v<mn[j])mn[j]=v;if(v>mx[j])mx[j]=v;}
  const c=[0,1,2].map(j=>(mn[j]+mx[j])/2);let r=0;for(let i=0;i<P.length;i+=3)if(!out(i))r=Math.max(r,Math.hypot(P[i]-c[0],P[i+1]-c[1],P[i+2]-c[2]));r=r||1;
  for(let i=0;i<P.length;i+=3)for(let j=0;j<3;j++)P[i+j]=(P[i+j]-c[j])/r;
  return {P,N,T,I,groups:groups.filter(g=>g.count>0),tris:I.length/3,fit:{c,r}};
}
/* --- OBJ + MTL --- */
function parseMTL(text){const out={};let cur=null;
  for(const raw of text.split(/\r?\n/)){const l=raw.trim();if(!l||l[0]==='#')continue;const p=l.split(/\s+/),k=p[0].toLowerCase();
    if(k==='newmtl'){cur=out[p.slice(1).join(' ')]={kd:[.8,.8,.8],d:1,map:''};}else if(!cur)continue;
    else if(k==='kd')cur.kd=p.slice(1,4).map(Number).map(v=>Number.isFinite(v)?v:.8);
    else if(k==='d')cur.d=+p[1];else if(k==='tr')cur.d=1-(+p[1]);
    else if(k==='map_kd')cur.map=p[p.length-1].replace(/\\/g,'/').split('/').pop();}
  return out;}
function parseOBJ(text,mtl={},tex={}){
  const V=[],VT=[],VN=[],pos=[],nrm=[],uv=[],idx=[],groups=[],seen=new Map();let needN=false,cur=null;
  const use=name=>{const m=mtl[name]||null;cur={start:idx.length,count:0,color:m?[...m.kd,isFinite(m.d)?m.d:1]:[.85,.85,.85,1],tex:m&&m.map?tex[m.map.toLowerCase()]||null:null};groups.push(cur);};
  use('');
  const ix=(s,len)=>{const i=parseInt(s,10);return i<0?len+i:i-1;};
  for(const raw of text.split(/\r?\n/)){const l=raw.trim();if(!l||l[0]==='#')continue;const p=l.split(/\s+/),k=p[0];
    if(k==='v')V.push(+p[1]||0,+p[2]||0,+p[3]||0);
    else if(k==='vt')VT.push(+p[1]||0,+p[2]||0);
    else if(k==='vn')VN.push(+p[1]||0,+p[2]||0,+p[3]||0);
    else if(k==='usemtl')use(p.slice(1).join(' '));
    else if(k==='f'){const vs=[];
      for(const tok of p.slice(1)){let id=seen.get(tok);
        if(id===undefined){const [a,b,c]=tok.split('/'),vi=ix(a,V.length/3);if(!(vi>=0&&vi<V.length/3))continue;
          id=pos.length/3;seen.set(tok,id);pos.push(V[vi*3],V[vi*3+1],V[vi*3+2]);
          const ti=b?ix(b,VT.length/2):-1;uv.push(ti>=0?VT[ti*2]:0,ti>=0?1-VT[ti*2+1]:0);
          const ni=c?ix(c,VN.length/3):-1;if(ni>=0)nrm.push(VN[ni*3],VN[ni*3+1],VN[ni*3+2]);else{nrm.push(0,0,0);needN=true;}}
        vs.push(id);}
      for(let i=1;i+1<vs.length;i++){idx.push(vs[0],vs[i],vs[i+1]);cur.count+=3;}
      if(idx.length>3e7)throw new Error('big');}}
  return finishMesh(pos,nrm,uv,idx,groups,needN);}
/* --- STL (binary or text) --- */
function parseSTL(buf){
  const dv=new DataView(buf),n=buf.byteLength>=84?dv.getUint32(80,true):0,pos=[],nrm=[],idx=[];
  if(84+n*50===buf.byteLength){for(let i=0;i<n;i++){const o=84+i*50,nx=dv.getFloat32(o,true),ny=dv.getFloat32(o+4,true),nz=dv.getFloat32(o+8,true);
      for(let v=0;v<3;v++){const q=o+12+v*12;pos.push(dv.getFloat32(q,true),dv.getFloat32(q+4,true),dv.getFloat32(q+8,true));nrm.push(nx,ny,nz);idx.push(i*3+v);}}}
  else{const txt=new TextDecoder().decode(buf),re=/vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g;let m;while((m=re.exec(txt)))pos.push(+m[1],+m[2],+m[3]);
    pos.length-=pos.length%9;for(let i=0;i<pos.length/3;i++){idx.push(i);nrm.push(0,0,0);}}
  const flat=nrm.every(v=>v===0);
  return finishMesh(pos,flat?[]:nrm,[],idx,[{start:0,count:idx.length,color:[.82,.82,.82,1],tex:null}],true);}
/* --- glTF 2.0 (binary .glb, or .gltf with embedded data) --- */
async function parseGLTF(buf,isGlb){
  let J,BIN=null;const u8=new Uint8Array(buf),dv=new DataView(buf);
  if(isGlb){if(dv.getUint32(0,true)!==0x46546C67)throw new Error('glb');let o=12;
    while(o+8<=buf.byteLength){const len=dv.getUint32(o,true),type=dv.getUint32(o+4,true),body=u8.subarray(o+8,o+8+len);
      if(type===0x4E4F534A)J=JSON.parse(new TextDecoder().decode(body));else if(type===0x004E4942)BIN=body;o+=8+len+((4-len%4)%4);}}
  else J=JSON.parse(new TextDecoder().decode(u8));
  if(!J||!J.asset)throw new Error('glb');
  const req=J.extensionsRequired||[];if(req.some(e=>/draco|meshopt|basisu|ktx/i.test(e)))throw new Error('compressed');
  const bufs=[];for(const [i,b] of (J.buffers||[]).entries()){
    if(b.uri===undefined&&i===0&&BIN)bufs.push(BIN);
    else if(typeof b.uri==='string'&&b.uri.startsWith('data:'))bufs.push(new Uint8Array(await (await fetch(b.uri)).arrayBuffer()));
    else throw new Error('external');}
  const NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},CT={5126:[4,'getFloat32',0],5125:[4,'getUint32',0],5123:[2,'getUint16',65535],5122:[2,'getInt16',32767],5121:[1,'getUint8',255],5120:[1,'getInt8',127]};
  const acc=i=>{const a=J.accessors[i],nc=NC[a.type],ct=CT[a.componentType];if(!nc||!ct)throw new Error('glb');const out=new Float32Array(a.count*nc);if(a.bufferView===undefined)return {d:out,n:nc};
    const bv=J.bufferViews[a.bufferView],B=bufs[bv.buffer],stride=bv.byteStride||nc*ct[0],base=(bv.byteOffset||0)+(a.byteOffset||0),D=new DataView(B.buffer,B.byteOffset,B.byteLength),norm=a.normalized&&ct[2];
    if(base+stride*(a.count-1)+nc*ct[0]>B.byteLength)throw new Error('glb');
    for(let i2=0;i2<a.count;i2++)for(let j=0;j<nc;j++){let v=D[ct[1]](base+i2*stride+j*ct[0],true);if(norm)v=Math.max(v/norm,-1);out[i2*nc+j]=v;}return {d:out,n:nc};};
  const imgCache={};
  const imgBlob=async im=>{let blob=null;
    try{if(im.bufferView!==undefined){const bv=J.bufferViews[im.bufferView],B=bufs[bv.buffer];blob=new Blob([B.subarray(bv.byteOffset||0,(bv.byteOffset||0)+bv.byteLength)],{type:im.mimeType||'image/png'});}
      else if(typeof im.uri==='string'&&im.uri.startsWith('data:image/'))blob=await (await fetch(im.uri)).blob();}catch(e){}
    return blob;};
  const image=async ti=>{const t=J.textures?.[ti];if(!t||t.source===undefined)return null;if(t.source in imgCache)return imgCache[t.source];const blob=await imgBlob(J.images[t.source]);
    return imgCache[t.source]=blob?await createImageBitmap(blob).catch(()=>null):null;};
  /* roughness, normal and emission maps are only decoded if the layer uses the Realista material */
  const lazyCache={},lazy=async ti=>{const so=J.textures?.[ti]?.source;if(so===undefined)return null;return lazyCache[so]??={blob:await imgBlob(J.images[so]),bm:null,st:0};};
  const num=(v,d,a,b)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):d,V3=(v,d)=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x))?v.map(x=>clamp(x,-1e3,1e3)):d;
  const pbrCache={},pbrOf=async mi=>{if(mi in pbrCache)return pbrCache[mi];const m=J.materials?.[mi]||{},q=m.pbrMetallicRoughness||{},x=m.extras?.xekuoia,es=num(m.extensions?.KHR_materials_emissive_strength?.emissiveStrength,1,0,50);
    return pbrCache[mi]={metal:num(q.metallicFactor,1,0,1),rough:num(q.roughnessFactor,1,0,1),mr:await lazy(q.metallicRoughnessTexture?.index),nor:await lazy(m.normalTexture?.index),occ:!!m.occlusionTexture&&m.occlusionTexture.index===q.metallicRoughnessTexture?.index,
      em:V3(m.emissiveFactor,[0,0,0]).map(v=>clamp(v,0,1)*es),emt:await lazy(m.emissiveTexture?.index),ch:rig&&x?rig.idx(x.c):-1,up:rig&&Array.isArray(x?.sube)?x.sube.slice(0,8).map(rig.idx).filter(i=>i>=0):[],tint:rig&&(x?.tinte===1||x?.tinte===2)?x.tinte:0,flame:!!rig&&x?.tipo==='llama',look:rig?.vida?x?.tipo==='hoja'?1:x?.tipo==='cristal'?2:0:0};};
  const rig=rigRead(J),skip=[],org=[],vcol=[];
  if(rig)rig.vida=vidaRead(J,rig,acc);
  const pos=[],nrm=[],uv=[],idx=[],groups=[];
  const local=n=>{if(n.matrix)return new Float32Array(n.matrix);let m=M4.id();if(n.translation)m=M4.mul(m,M4.tr(...n.translation));if(n.rotation)m=M4.mul(m,M4.quat(n.rotation));if(n.scale)m=M4.mul(m,M4.sc(...n.scale));return m;};
  const visit=async(ni,parent,depth,pp=-1)=>{const n=J.nodes[ni];if(!n||depth>64)return;const W=M4.mul(parent,local(n));let part=pp;
    if(rig&&rig.parts.length<256){const mv=rigMoves(rig,n.extras?.xekuoia);if(mv.length||pp<0){part=rig.parts.length;rig.parts.push({pa:pp,o:[W[12],W[13],W[14]],mv});}}
    if(n.mesh!==undefined)for(const pr of J.meshes[n.mesh].primitives){if((pr.mode??4)!==4||pr.attributes.POSITION===undefined)continue;
      const P=acc(pr.attributes.POSITION),N=pr.attributes.NORMAL!==undefined?acc(pr.attributes.NORMAL):null,T=pr.attributes.TEXCOORD_0!==undefined?acc(pr.attributes.TEXCOORD_0):null,base=pos.length/3,cnt=P.d.length/3;
      for(let i=0;i<cnt;i++){const x=P.d[i*3],y=P.d[i*3+1],z=P.d[i*3+2];pos.push(W[0]*x+W[4]*y+W[8]*z+W[12],W[1]*x+W[5]*y+W[9]*z+W[13],W[2]*x+W[6]*y+W[10]*z+W[14]);
        if(N){const a=N.d[i*3],b=N.d[i*3+1],c=N.d[i*3+2],nx=W[0]*a+W[4]*b+W[8]*c,ny=W[1]*a+W[5]*b+W[9]*c,nz=W[2]*a+W[6]*b+W[10]*c,l=Math.hypot(nx,ny,nz)||1;nrm.push(nx/l,ny/l,nz/l);}else nrm.push(0,0,0);
        uv.push(T?T.d[i*2]:0,T?T.d[i*2+1]:0);}
      if(rig?.vida){const O=pr.attributes._ORGANO!==undefined?acc(pr.attributes._ORGANO):null,C=pr.attributes.COLOR_0!==undefined?acc(pr.attributes.COLOR_0):null,no=rig.vida.n;
        for(let i=0;i<cnt;i++){const q=O&&O.n===1?O.d[i]:0;org.push(q>0&&q<=no?Math.round(q):0);for(let j=0;j<4;j++)vcol.push(C&&j<C.n?clamp(C.d[i*C.n+j])*65535:65535);}}
      const g={start:idx.length,count:0,color:[1,1,1,1],tex:null,part,vs:base,vc:cnt,pbr:await pbrOf(pr.material)},mat=J.materials?.[pr.material]?.pbrMetallicRoughness;if(g.pbr.flame)skip.push([base,base+cnt]);
      if(mat?.baseColorFactor)g.color=mat.baseColorFactor.slice(0,4);if(mat?.baseColorTexture)g.tex=await image(mat.baseColorTexture.index);
      if(rig&&!g.tex&&!g.pbr.look&&g.pbr.em.some(v=>v>0)){const e=g.pbr.em,k=Math.max(...e);g.color=[e[0]/k,e[1]/k,e[2]/k,1];}
      if(pr.indices!==undefined){const I=acc(pr.indices).d;for(let i=0;i<I.length;i++)idx.push(base+I[i]);}else for(let i=0;i<cnt;i++)idx.push(base+i);
      g.count=idx.length-g.start;groups.push(g);if(idx.length>3e7)throw new Error('big');}
    for(const c of n.children||[])await visit(c,W,depth+1,part);};
  const roots=J.scenes?.[J.scene||0]?.nodes||(J.nodes||[]).map((_,i)=>i);for(const r of roots)await visit(r,M4.id(),0);
  const mesh=finishMesh(pos,nrm,uv,idx,groups,true,skip);
  if(rig&&rig.ch.length){const {c,r}=mesh.fit;for(const p of rig.parts){p.o=p.o.map((v,j)=>(v-c[j])/r);for(const m of p.mv)if(m.t==='mueve')m.v=m.v.map(v=>v/r);}mesh.rig=rig;
    if(rig.vida){const T=rig.vida.T;for(let i=0;i<T.length;i+=20)for(const o of [0,4])for(let j=0;j<3;j++)T[i+o+j]=(T[i+o+j]-c[j])/r;mesh.O=new Float32Array(org);mesh.K=new Uint16Array(vcol);}}
  return mesh;}
/* --- read any supported file (an OBJ with its materials travels as a small zip) --- */
async function readModel(blob,name){
  const buf=await blob.arrayBuffer(),u8=new Uint8Array(buf),ext=(name.match(MODEL_RE)||[])[1]?.toLowerCase();
  if(u8[0]===0x50&&u8[1]===0x4B){const z=await readZip(blob),files=Object.keys(z),ob=files.find(f=>/\.obj$/i.test(f));if(!ob)throw new Error('empty');
    const dec=new TextDecoder();let mtl={};for(const f of files)if(/\.mtl$/i.test(f))Object.assign(mtl,parseMTL(dec.decode(z[f])));const tex={};
    for(const f of files)if(/\.(png|jpe?g|webp|gif|bmp)$/i.test(f))tex[f.split('/').pop().toLowerCase()]=await createImageBitmap(new Blob([z[f]])).catch(()=>null);
    return parseOBJ(dec.decode(z[ob]),mtl,tex);}
  if(ext==='svg'||(!ext&&/^\s*(<\?xml|<svg)/.test(new TextDecoder().decode(u8.subarray(0,200)))))return parseSVGModel(new TextDecoder().decode(u8));
  if(ext==='obj')return parseOBJ(new TextDecoder().decode(u8));
  if(ext==='stl')return parseSTL(buf);
  if(ext==='glb'||(u8[0]===0x67&&u8[1]===0x6C&&u8[2]===0x54&&u8[3]===0x46))return parseGLTF(buf,true);
  if(ext==='gltf')return parseGLTF(buf,false);
  throw new Error('format');}
const MODEL_ERR={svgbad:'Ese SVG no se puede leer.',svgempty:'Ese SVG no tiene formas con relleno. Si tiene texto, convertilo a contornos; si usa solo trazos, pasalos a formas.',compressed:'Ese modelo está comprimido (Draco o Meshopt). Exportalo de nuevo sin compresión.',external:'Ese .gltf usa archivos aparte. Exportalo como .glb, que lleva todo junto en un solo archivo.',
  big:'Ese modelo es demasiado pesado. Probá con una versión con menos polígonos.',empty:'Ese archivo no tiene ninguna forma que se pueda dibujar.'};
/* --- renderer: its own WebGL canvas, copied into the layer every frame --- */
/* ================= models with moving parts =================
   A GLB can bring its own controls: asset.extras.xekuoia lists them and each node says how it moves (see src/DESARROLLO.md).
   Everything here comes from a file, so every value is checked. */
const RIGT=['gira','rueda','mueve','escala'];
function rigRead(J){const x=J.asset?.extras?.xekuoia;if(!x||typeof x!=='object'||!Array.isArray(x.canales))return null;
  const ch=[];for(const c of x.canales.slice(0,RIGK.length))if(c&&typeof c.id==='string'&&typeof c.n==='string')ch.push({id:c.id.slice(0,24),n:c.n.slice(0,18),d:Number.isFinite(c.d)?clamp(c.d):0});
  if(!ch.length)return null;const hx=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:'';
  return {name:typeof x.nombre==='string'?x.nombre.slice(0,40):'este modelo',ch,idx:id=>ch.findIndex(c=>c.id===id),parts:[],luces:hx(x.luces),motores:hx(x.motores),esc:Number.isFinite(x.escala)?clamp(x.escala,.1,3):0,giro:Array.isArray(x.giro)&&x.giro.length===3&&x.giro.every(Number.isFinite)?x.giro.map(v=>((v%360)+360)%360):null};}
/* living parts: every vertex may belong to an organ (a ring of a stem, a leaf, a petal, a crystal). The table has 5 vec4 per organ:
   root+channel, base+channel of the whole plant, closing axis+phase, [birth,length,birth of the plant,length], [smallest size,gate,flex,band+sound] */
function vidaRead(J,rig,acc){const x=J.asset.extras.xekuoia.vida;if(!x||typeof x!=='object'||!Number.isInteger(x.tabla)||x.tabla<0)return null;
  const a=J.accessors?.[x.tabla];if(!a||a.type!=='VEC4'||a.componentType!==5126||!Number.isInteger(a.count)||!a.count||a.count%5||a.count>65535*5)return null;
  const T=acc(x.tabla).d;for(let i=0;i<T.length;i++)T[i]=Number.isFinite(T[i])?clamp(T[i],-1e3,1e3):0;
  for(let i=0;i<T.length;i+=20){for(const o of [3,7])T[i+o]=clamp(Math.round(T[i+o]),0,rig.ch.length-1);T[i+13]=Math.max(.01,T[i+13]);T[i+15]=Math.max(.01,T[i+15]);T[i+18]=clamp(T[i+18],0,3);T[i+19]=clamp(T[i+19],0,2.99);}
  return {T,n:T.length/20,wind:rig.idx(x.viento)};}
function rigMoves(rig,x){if(!Array.isArray(x))return [];const o=[];
  for(const m of x.slice(0,8)){if(!m||!RIGT.includes(m.t)||!Array.isArray(m.v)||m.v.length!==3||!m.v.every(Number.isFinite))continue;const c=rig.idx(m.c);if(c<0)continue;
    let v=m.v.map(q=>clamp(q,-1e3,1e3));if(m.t!=='mueve'){const l=Math.hypot(...v);if(!l)continue;v=v.map(q=>q/l);}o.push({c,t:m.t,v,a:Number.isFinite(m.a)?clamp(m.a,-20,20):1});}
  return o;}
const rigOf=L=>L&&L.type==='modelo'?BIN.find(b=>b.id===L.p.clip.v&&b.kind==='model')?.mesh?.rig||null:null;
const rigLabel=(L,c)=>{const i=RIGK.indexOf(c[0]);return i<0?c[2]:rigOf(L)?.ch[i]?.n||c[2];};
const rigHide=(P,k)=>{const i=RIGK.indexOf(k),rig=i>=0||k==='reacc'||k==='prof'?BIN.find(b=>b.id===P.clip.v&&b.kind==='model')?.mesh?.rig:null;return i>=0?!rig||i>=rig.ch.length:k==='reacc'?!rig:k==='prof'?!!rig:false;};
/* a layer that has just received a model with parts starts with the values its file proposes */
const RIGNEW=new WeakSet();
function rigSetup(L){const rig=rigOf(L);if(!rig)return;const P=L.p;rig.ch.forEach((c,i)=>{P[RIGK[i]]={v:c.d};});P.material={v:'Realista'};P.auto={v:'Quieto'};if(rig.luces)P.color={v:rig.luces};if(rig.motores)P.color2={v:rig.motores};
  if(rig.esc)P.esc={v:rig.esc};if(rig.giro)['rx','ry','rz'].forEach((k,i)=>{P[k]={v:rig.giro[i]};});}
function rigFresh(L){const it=BIN.find(b=>b.id===L.p.clip.v&&b.kind==='model');if(it&&!it.mesh){RIGNEW.add(L);return;}RIGNEW.delete(L);rigSetup(L);}
/* values of this frame: knobs glide a little while playing (a MIDI knob only has 127 steps); wheels add up real time so changing
   their speed never jumps. Exporting, wheels turn a whole number of times and the loop closes. */
const RIGST=new Map();
function rigPose(mesh,L,P,t){const rig=mesh.rig;if(!rig)return null;let st=RIGST.get(L.id);if(!st||st.rig!==rig)RIGST.set(L.id,st={rig,v:null,ang:new Map(),last:0});
  const dt=simDt(st),go=S.playing||OUT||AUD.mode==='live',lv=clamp(envAt(t,'low')*pv(P,'reacc',t)),raw=rig.ch.map((c,i)=>clamp(pv(P,RIGK[i],t)));
  if(!st.v||SIMFIX||!go)st.v=raw;else{const k=1-Math.exp(-dt*14);st.v=raw.map((x,i)=>{const d=x-st.v[i];return Math.abs(d)<5e-4?x:st.v[i]+d*k;});}
  const wheel=m=>{if(SIMFIX){return TAU*Math.round(raw[m.c]*m.a*S.dur)*(t/S.dur);}const a=((st.ang.get(m)||0)+(go?dt*TAU*st.v[m.c]*m.a:0))%TAU;st.ang.set(m,a);return a;};
  let au=null;if(rig.vida){const re=pv(P,'reacc',t),now=['low','mid','high'].map(b=>clamp(envAt(t,b)*re));if(!st.au||SIMFIX)st.au=now;else st.au=now.map((x,i)=>{const d=x-st.au[i];return st.au[i]+d*(1-Math.exp(-dt*(d>0?38:7)));});au=st.au;}
  return {v:st.v,lv,t,wheel,au};}
function rigMats(rig,pose){const out=[];
  for(const p of rig.parts){let mv=[0,0,0],R=null,s=1,ax=null;
    for(const m of p.mv){const v=pose?pose.v[m.c]:rig.ch[m.c].d,d=rig.ch[m.c].d;
      if(m.t==='mueve')mv=mv.map((q,j)=>q+m.v[j]*(v-d));
      else if(m.t==='escala'){s=v/Math.max(.05,d)*(1+(pose?pose.lv*.8+.05*Math.sin(TAU*Math.round(11*S.dur)*pose.t/S.dur):0));ax=m.v;}
      else{const a=m.t==='gira'?(v-d)*m.a:pose?pose.wheel(m):0;if(a){const h=Math.sin(a/2),q=M4.quat([m.v[0]*h,m.v[1]*h,m.v[2]*h,Math.cos(a/2)]);R=R?M4.mul(q,R):q;}}}
    let M=M4.tr(p.o[0]+mv[0],p.o[1]+mv[1],p.o[2]+mv[2]);if(R)M=M4.mul(M,R);
    if(ax){const S3=M4.id(),k=Math.max(.001,s)-1;for(let c=0;c<3;c++)for(let q=0;q<3;q++)S3[c*4+q]+=k*ax[c]*ax[q];M=M4.mul(M,S3);}
    M=M4.mul(M,M4.tr(-p.o[0],-p.o[1],-p.o[2]));out.push(p.pa>=0?M4.mul(out[p.pa],M):M);}
  return out;}
const VIDA_GL=`layout(location=4) in float aO;uniform sampler2D uVT;uniform int uVi;uniform float uVc[8];uniform vec3 uVa;uniform vec4 uVw;
vec3 vrot(vec3 p,vec3 w){float a=length(w);if(a<1e-5)return p;vec3 k=w/a;return p*cos(a)+cross(k,p)*sin(a)+k*dot(k,p)*(1.-cos(a));}
float vback(float k){k=clamp(k,0.,1.)-1.;return 1.+2.2*k*k*k+1.2*k*k;}
void vida(inout vec3 p,inout vec3 n){if(uVi==0||aO<.5)return;int i=(int(aO+.5)-1)*5;
#define VT(j) texelFetch(uVT,ivec2((i+j)%1000,(i+j)/1000),0)
 vec4 a=VT(0),b=VT(1),c=VT(2),d=VT(3),e=VT(4);float bd=floor(e.w),so=fract(e.w)*(bd<.5?uVa.x:bd<1.5?uVa.y:uVa.z);
 float p2=clamp((uVc[int(b.w+.5)]-d.z)/d.w,0.,1.),k=clamp((uVc[int(a.w+.5)]-d.x)/d.y,0.,1.),op=clamp(smoothstep(0.,1.,k)-so*.8*k,0.,1.);
 float s=mix(e.x,1.,vback(k))*smoothstep(e.y,e.y+.22,p2)*(1.+so*.95),G=vback(p2);
 vec3 w=c.xyz*(1.-op);p=a.xyz+vrot((p-a.xyz)*s,w);n=vrot(n,w);
 vec3 h=p-b.xyz;float L=length(h),f=e.z*L*(uVw.w*(1.+1.5*so)+so*.8),q=c.w*6.2832;
 vec3 y=vec3(sin(uVw.x+q+b.x*2.)*.7+sin(uVw.y+q*2.+b.z*3.)*.4,0.,cos(uVw.x+q*1.3+b.z*2.)*.5+sin(uVw.z+q*3.)*.22)*f;
 h=vrot(h,y);n=vrot(n,y);p=b.xyz+h*G;}
`;
const R3={cv:null,g:null,p:null,u:{},pp:null,uu:{},sp:null,su:{},spOk:false,shT:null,shF:null,scT:null,scW:0,scH:0,ppOk:false,lazyT:new WeakMap(),bufs:new WeakMap(),white:null,failed:false,
  init(){if(this.g||this.failed)return this.g;this.cv=document.createElement('canvas');const g=this.g=this.cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,depth:true});
    if(!g){this.failed=true;return null;}
    const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o;},p=this.p=g.createProgram();
    g.attachShader(p,sh(g.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aT;layout(location=3) in vec3 aB;
uniform mat4 uMVP,uM;uniform float uPt,uZ;out vec3 vN,vW,vB;out vec2 vT;
${VIDA_GL}void main(){vec3 p=vec3(aP.xy,aP.z*uZ),n=normalize(vec3(aN.xy,aN.z/max(uZ,.001)));vida(p,n);vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*n;vT=aT;vB=aB;gl_Position=uMVP*vec4(p,1.);gl_PointSize=uPt;}`));
    g.attachShader(p,sh(g.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec3 vN,vW,vB;in vec2 vT;uniform int uMode;uniform vec4 uBase;uniform vec3 uC1,uC2,uL,uEye;uniform float uLi,uW;uniform sampler2D uTex;out vec4 o;
void main(){
 if(uMode==4){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=1.-smoothstep(.6,1.,r);o=vec4(uC1*a,a);return;}
 if(uMode==3){float e=min(min(vB.x,vB.y),vB.z),fw=fwidth(e)*uW,a=1.-smoothstep(fw*.5,fw,e);if(a<.02)discard;o=vec4(uC1*a,a);return;}
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uEye-vW),l=normalize(uL);
 if(uMode==2){vec3 r=reflect(-v,n);float y=r.y;vec3 sky=mix(uC2*.45,vec3(1.),smoothstep(-.05,.85,y)),gnd=mix(uC1*.55,vec3(.03),smoothstep(0.,-.7,y));
  vec3 e=y>0.?sky:gnd;e+=vec3(1.)*smoothstep(.035,0.,abs(y))*.8;e+=pow(max(dot(r,l),0.),60.)*uLi;float fr=pow(1.-max(dot(n,v),0.),3.);o=vec4(mix(e,vec3(1.),fr*.35),1.);return;}
 vec4 b=uMode==0?uBase*texture(uTex,vT):uMode==5?vec4(vB,1.):vec4(uC1,1.);if(b.a<.03)discard;
 float d=max(dot(n,l),0.);vec3 h=normalize(l+v);float sp=pow(max(dot(n,h),0.),48.)*.3*uLi;
 vec3 amb=uMode==1?mix(uC2*.35,vec3(.42),.5+.5*n.y):uMode==5?vec3(.34+.16*n.y):vec3(.3+.14*n.y);
 o=vec4((b.rgb*(amb+d*uLi*.85)+sp)*b.a,b.a);}`));
    g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)){this.failed=true;this.g=null;return null;}
    for(const k of ['uMVP','uM','uPt','uMode','uBase','uC1','uC2','uL','uEye','uLi','uTex','uW','uZ','uVT','uVi','uVc','uVa','uVw'])this.u[k]=g.getUniformLocation(p,k);
    /* Realista: metal and roughness, normal map, emission and a studio around the object, all computed (no image is downloaded) */
    const q=this.pp=g.createProgram();g.attachShader(q,sh(g.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aT;
layout(location=5) in vec4 aK;uniform mat4 uMVP,uM;uniform float uZ;out vec3 vN,vW,vR;out vec2 vT;out vec4 vK;
${VIDA_GL}void main(){vec3 p=vec3(aP.xy,aP.z*uZ),n=normalize(vec3(aN.xy,aN.z/max(uZ,.001)));vR=p;vK=aK;vida(p,n);vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*n;vT=aT;gl_Position=uMVP*vec4(p,1.);}`));
    g.attachShader(q,sh(g.FRAGMENT_SHADER,`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vN,vW,vR;in vec2 vT;in vec4 vK;uniform int uLook,uSh;uniform mat4 uSM;uniform vec3 uRes;uniform sampler2DShadow uSD;uniform sampler2D uScn;uniform vec4 uBase;uniform vec3 uL,uEye,uEm;uniform vec4 uMR;uniform float uLi,uFl,uT;uniform ivec3 uHas;uniform sampler2D uTex,uTMR,uTN,uTE;out vec4 o;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 sky(vec3 r,vec3 l,float k){float w=.06+k*.9;
 vec3 e=mix(vec3(.018,.02,.028),vec3(.11,.13,.17),smoothstep(-w,.9,r.y));
 e+=vec3(1.5,1.55,1.65)*smoothstep(.0,w,r.y-.52)*(1.-smoothstep(.86-w*.3,.98+w,r.y))*(.55+.45*smoothstep(-w,w,sin(r.x*5.)))*(1.-k*.62);
 e+=vec3(1.7,1.55,1.35)*smoothstep(1.-w*.9-.05,1.,dot(r,l))*(1.-k*.5);
 e+=vec3(.35,.5,.8)*smoothstep(w+.08,0.,abs(r.y+.02))*(1.-k*.6)*.5;return e;}
vec3 lamp(vec3 n,vec3 v,vec3 l,vec3 c,vec3 al,vec3 f0,float a){float nl=max(dot(n,l),0.);if(nl<=0.)return vec3(0.);vec3 h=normalize(l+v);float nh=max(dot(n,h),0.),nv=max(dot(n,v),.02),a2=a*a,d=nh*nh*(a2-1.)+1.;
 float D=a2/(3.1416*d*d),k=(a+1.)*(a+1.)*.125,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F=f0+(1.-f0)*pow(1.-max(dot(h,v),0.),5.);return (al*(1.-F)+min(D*G,40.)*F)*c*nl;}
float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float shade(vec3 g,vec3 l){if(uSh==0)return 1.;vec3 q=(uSM*vec4(vW+g*.012*uRes.z,1.)).xyz*.5+.5;float a=6.2832*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),s=0.;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
 for(int i=0;i<10;i++){float r=sqrt((float(i)+.5)/10.),t=float(i)*2.39996;s+=texture(uSD,vec3(q.xy+R*vec2(cos(t),sin(t))*r*.0032,q.z-.0012));}return s*.1;}
void main(){
 vec3 g=normalize(vN);if(!gl_FrontFacing)g=-g;vec3 v=normalize(uEye-vW),l=normalize(uL);
 if(uLook==2){ /* crystal: what is behind it is bent and split in colors, with veils inside and a studio reflected on the faces */
  float nv=max(dot(g,v),0.),F=.05+.95*pow(1.-nv,4.);vec3 tint=lin(uBase.rgb)*vK.rgb,ti2=tint/(max(tint.r,max(tint.g,tint.b))+.01),rr=refract(-v,g,.66);float sh=mix(.45,1.,shade(g,l));
  float ve=0.,am=.55;vec3 q=vR*7.;for(int i=0;i<3;i++){ve+=am*ns3(q);q=q*2.3+rr*1.7;am*=.5;}ve=smoothstep(.5,.86,ve+.06*sin(dot(vR,vec3(31.,19.,27.))));
  float cl=clamp(vT.y,0.,1.),sa=1.-min(tint.r,min(tint.g,tint.b))/(max(tint.r,max(tint.g,tint.b))+.01),mk=clamp(sa*sa*.30+(1.-cl)*(1.-cl)*.60+ve*.36+.06,0.,.88)*uMR.y;
  vec3 em=uEm*(.25+.75*pow(1.-cl,1.5))*(.4+.6*nv+ve*.6);
  if(uFl>.25){vec3 c=sky(rr,l,.1)*.35*tint+em*.25;c=aces(c*uLi);o=vec4(pow(c,vec3(1./2.2))*.6,max(c.r,max(c.g,c.b))*.5);return;}
  vec2 u=gl_FragCoord.xy/uRes.xy,of=-g.xy*(.035+.06*(1.-nv))*uRes.z*vec2(uRes.y/uRes.x,1.);vec4 a=texture(uScn,u+of*.982),b=texture(uScn,u+of),c3=texture(uScn,u+of*1.02);
  vec3 bg=vec3(a.r,b.g,c3.b);float ba=max(b.a,max(a.a,c3.a));vec3 tg=pow(mix(vec3(1.),tint,.80),vec3(1./2.2));
  vec3 rf=sky(reflect(-v,g),l,.08)*F*2.6,h=normalize(l+v);rf+=vec3(2.4)*pow(max(dot(g,h),0.),180.)*sh+vec3(.5,.7,1.)*pow(max(dot(g,normalize(normalize(vec3(-l.x,.45,.2))+v)),0.),70.)*.8;
  rf*=mix(vec3(1.),ti2,sa*.6);vec3 inr=sky(reflect(rr,normalize(vec3(ns3(vR*3.)-.5,.4,ns3(vR*3.+9.)-.5))),l,.12)*mix(tint,vec3(1.),.06)*.8*(1.-F);
  vec3 bd=mix(tint*1.2,mix(vec3(1.),ti2,.85)*.9,.25+.35*ve)*(.55+1.3*max(dot(g,l)*.5+.5,0.))*(.35+.65*sh)*(.75+.25*g.y);
  vec3 c=aces((rf+inr+bd*mk*1.25)*uLi*1.05);c=1.-(1.-c)*exp(-em*1.15);c=pow(c,vec3(1./2.2));float al=clamp(max(mk*.9+.1,max(c.r,max(c.g,c.b))*.85),0.,1.);
  o=vec4(min(bg*tg*(1.-mk*.85)*(1.-F*.7)*(1.-c*.45)+c*al,1.),0.);o.a=max(1.-(1.-ba*(1.-mk*.5))*(1.-al),max(o.r,max(o.g,o.b)));return;}
 if(uFl>.5){float t=clamp(vT.y,0.,1.),f=abs(dot(g,v));float k=pow(1.-t,1.4)*smoothstep(.02,.75,f)*(.86+.14*sin(t*34.-uT));vec3 c=uEm*k*.8+vec3(1.)*pow(k,3.)*length(uEm)*.3;c=pow(1.-exp(-c),vec3(.8));o=vec4(c,max(c.r,max(c.g,c.b)));return;}
 vec3 n=g;
 if(uHas.y==1){vec3 q0=dFdx(vW),q1=dFdy(vW);vec2 s0=dFdx(vT),s1=dFdy(vT);vec3 a=cross(q1,g),b=cross(g,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),k=d==0.?0.:inversesqrt(d);
  vec3 m=texture(uTN,vT).xyz*2.-1.;n=normalize(T*k*m.x-B*k*m.y+g*max(m.z,.05));}
 vec4 b=uBase*texture(uTex,vT);if(b.a<.03)discard;vec3 al=lin(b.rgb)*vK.rgb,mr=uHas.x==1?texture(uTMR,vT).rgb:vec3(1.);
 float ro=clamp(uMR.y*mr.g,.06,1.),me=uMR.x*mr.b,ao=(uMR.z>.5?mr.r:1.)*vK.a,sh=shade(g,l);vec3 f0=mix(vec3(.04),al,me),df=al*(1.-me);if(uLook==1)f0*=.35;
 vec3 c=lamp(n,v,l,vec3(2.3,2.2,2.05),df,f0,ro*ro)*sh+lamp(n,v,normalize(vec3(-l.x,.45,-abs(l.z)-.25)),vec3(1.7,2.3,3.4),df,f0,ro*ro)+lamp(n,v,normalize(vec3(-l.x,-.15,.8)),vec3(.35,.4,.5),df,f0,max(ro*ro,.2));
 float nv=max(dot(n,v),0.);vec3 F=f0+(max(vec3(1.-ro),f0)-f0)*pow(1.-nv,5.);
 c+=(sky(reflect(-v,n),l,ro)*F*(uLook==1?.3:1.5)+df*mix(vec3(.04,.045,.06),vec3(.2,.23,.3),.5+.5*n.y))*ao;
 if(uLook==1){float th=max(dot(-n,l),0.)*.75+pow(max(dot(-v,l),0.),3.)*.5;c+=df*mix(vec3(1.),al/(max(al.r,max(al.g,al.b))+.02),.6)*(th*vec3(2.3,2.2,1.9)*mix(.35,1.,sh)+.10*(1.-nv))*mix(.4,1.,vK.a);}
 vec3 em=uEm;if(uHas.z==1)em*=lin(texture(uTE,vT).rgb);
 c=aces(c*uLi*1.15);float I=max(em.r,max(em.g,em.b)),q=1.-exp(-I*1.1);c=c*(1.-q*.85)+(I>0.?mix(em/I,vec3(1.),smoothstep(3.,11.,I)*.45)*q:vec3(0.));o=vec4(pow(min(c,1.),vec3(1./2.2))*b.a,b.a);}`));
    g.linkProgram(q);this.ppOk=g.getProgramParameter(q,g.LINK_STATUS);if(!this.ppOk)console.warn('Realista',g.getProgramInfoLog(q));
    for(const k of ['uMVP','uM','uZ','uBase','uL','uEye','uEm','uMR','uLi','uFl','uT','uHas','uTex','uTMR','uTN','uTE','uVT','uVi','uVc','uVa','uVw','uLook','uSh','uSM','uRes','uSD','uScn'])this.uu[k]=g.getUniformLocation(q,k);
    /* depth seen from the light, only for models with living parts */
    const sp=this.sp=g.createProgram();g.attachShader(sp,sh(g.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 aP;uniform mat4 uMVP;
${VIDA_GL}void main(){vec3 p=aP,n=vec3(0.,1.,0.);vida(p,n);gl_Position=uMVP*vec4(p,1.);}`));
    g.attachShader(sp,sh(g.FRAGMENT_SHADER,`#version 300 es
precision mediump float;void main(){}`));g.linkProgram(sp);this.spOk=g.getProgramParameter(sp,g.LINK_STATUS);for(const k of ['uMVP','uVT','uVi','uVc','uVa','uVw'])this.su[k]=g.getUniformLocation(sp,k);
    for(const [pr,us] of [[p,this.u],[q,this.uu],[sp,this.su]]){g.useProgram(pr);g.uniform1i(us.uVT,5);if(us.uSD)g.uniform1i(us.uSD,4);if(us.uScn)g.uniform1i(us.uScn,6);}
    g.vertexAttrib4f(5,1,1,1,1);g.vertexAttrib1f(4,0);
    this.white=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.white);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
    return g;},
  gpu(mesh){let b=this.bufs.get(mesh);if(b)return b;const g=this.g,vao=g.createVertexArray();g.bindVertexArray(vao);
    const vb=(data,loc,n)=>{const o=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,o);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,n,g.FLOAT,false,0,0);};
    vb(mesh.P,0,3);vb(mesh.N,1,3);vb(mesh.T,2,2);
    if(mesh.O){vb(mesh.O,4,1);const o=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,o);g.bufferData(g.ARRAY_BUFFER,mesh.K,g.STATIC_DRAW);g.enableVertexAttribArray(5);g.vertexAttribPointer(5,4,g.UNSIGNED_SHORT,true,0,0);}const ib=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,mesh.I,g.STATIC_DRAW);g.bindVertexArray(null);
    const tex=new Map();for(const gr of mesh.groups)if(gr.tex&&!tex.has(gr.tex)){const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);
      g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,gr.tex);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.REPEAT);tex.set(gr.tex,t);}
    let vt=null;if(mesh.O){const T=mesh.rig.vida.T,h=Math.ceil(T.length/4000),D=new Float32Array(h*4000);D.set(T);vt=g.createTexture();g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,vt);g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,1000,h,0,g.RGBA,g.FLOAT,D);
      for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);g.activeTexture(g.TEXTURE0);}
    b={vao,ib,tex,vt,wire:null,it:mesh.I instanceof Uint32Array?g.UNSIGNED_INT:g.UNSIGNED_SHORT};this.bufs.set(mesh,b);return b;},
  wire(mesh,b){if(b.wire)return b.wire;const g=this.g,I=mesh.I,n=Math.min(I.length,9e6),P=new Float32Array(n*3),N=new Float32Array(n*3),B=new Float32Array(n*3),O=mesh.O?new Float32Array(n):null;if(O)for(let i=0;i<n;i++)O[i]=mesh.O[I[i]];
    for(let i=0;i<n;i++){const v=I[i]*3;P[i*3]=mesh.P[v];P[i*3+1]=mesh.P[v+1];P[i*3+2]=mesh.P[v+2];N[i*3]=mesh.N[v];N[i*3+1]=mesh.N[v+1];N[i*3+2]=mesh.N[v+2];B[i*3+i%3]=1;}
    const vao=g.createVertexArray();g.bindVertexArray(vao);
    const vb=(data,loc,k)=>{const o=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,o);g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,k,g.FLOAT,false,0,0);};
    vb(P,0,3);vb(N,1,3);vb(B,3,3);if(O)vb(O,4,1);g.bindVertexArray(null);return b.wire={vao,n};},
  /* o: {mat,c1,c2,esc,rx,ry,rz,x,y,persp,luz,li} — angles in degrees */
  /* camera, light and colors shared by models and by Forma 3D */
  prep(w,h,o,mode){const g=this.g,cv=this.cv;w=Math.max(1,w|0);h=Math.max(1,h|0);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
    g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.enable(g.DEPTH_TEST);g.disable(g.BLEND);g.disable(g.CULL_FACE);const real=mode===6;g.useProgram(real?this.pp:this.p);
    const D=Math.PI/180,hy=w>=h?1.25:1.25*h/w,hx=hy*w/h;let Pm,eye;
    if(o.persp<.02){Pm=M4.ortho(-hx,hx,-hy,hy,-20,20);eye=[0,0,20];}else{const f=(12+o.persp*58)*D,dist=hy/Math.tan(f/2);Pm=M4.mul(M4.persp(f,w/h,Math.max(.02,dist-4),dist+8),M4.tr(0,0,-dist));eye=[0,0,dist];}
    const z=o.z||0,zs=o.persp<.02?2.4/Math.max(.3,2.4-z):1;let M=M4.tr(o.x*hx,-o.y*hy,o.persp<.02?0:z);M=M4.mul(M,M4.rz(-o.rz*D));M=M4.mul(M,M4.ry(o.ry*D));M=M4.mul(M,M4.rx(o.rx*D));M=M4.mul(M,M4.sc(o.esc*zs));
    const U=real?this.uu:this.u,hex=c=>{const n=parseInt(String(c).slice(1,7),16)||0;return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];};
    const PM=M4.mul(Pm,M);this.cam={PM,M};g.uniformMatrix4fv(U.uMVP,false,PM);g.uniformMatrix4fv(U.uM,false,M);g.uniform1i(U.uMode,mode);g.uniform3fv(U.uC1,hex(o.c1));g.uniform3fv(U.uC2,hex(o.c2));
    g.uniform3fv(U.uL,[Math.sin(o.luz*D),.6,Math.cos(o.luz*D)]);g.uniform3fv(U.uEye,eye);g.uniform1f(U.uLi,o.li);g.uniform1f(U.uZ,o.prof??1);g.uniform1f(U.uPt,Math.max(1.5,Math.min(w,h)/360*o.gro));g.uniform1f(U.uW,Math.max(.6,o.gro*Math.min(w,h)/1080));g.uniform1i(U.uTex,0);g.activeTexture(g.TEXTURE0);},
  /* a map of the Realista material: decoded and uploaded the first time it is needed */
  lazy(z){if(!z||!z.blob)return null;const g=this.g;let t=this.lazyT.get(z);if(t)return t;
    if(!z.st){z.st=1;createImageBitmap(z.blob).then(b=>{z.bm=b;refresh();}).catch(()=>{z.st=2;});}
    if(!z.bm)return null;t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,z.bm);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
    this.lazyT.set(z,t);z.bm.close?.();z.bm=null;return t;},
  /* uniforms of the living parts: knobs, sound and the current that sways them (whole turns per loop, so it closes) */
  vidaU(U,mesh,b,pose){const g=this.g;if(!mesh.O){g.uniform1i(U.uVi,0);return;}const rig=mesh.rig,w=rig.vida.wind,v=rig.ch.map((c,i)=>pose?pose.v[i]:c.d),D=S.dur,ph=f=>pose?TAU*Math.max(1,Math.round(f*D))*pose.t/D:0;while(v.length<8)v.push(0);
    g.uniform1i(U.uVi,1);g.uniform1fv(U.uVc,v);g.uniform3fv(U.uVa,pose?.au||[0,0,0]);g.uniform4f(U.uVw,ph(.17),ph(.31),ph(.62),w>=0?v[w]:.3);g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,b.vt);g.activeTexture(g.TEXTURE0);},
  shadow(mesh,b,o,mats,M,tri){const g=this.g,n=2048;if(!this.spOk)return null;
    if(!this.shT){const t=this.shT=g.createTexture();g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,n,n);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);this.shF=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.shF);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);}
    /* a square box around the object, looking along the light */
    const D=Math.PI/180,L=[Math.sin(o.luz*D),.6,Math.cos(o.luz*D)],l=Math.hypot(...L),z=L.map(v=>v/l),x=[z[2],0,-z[0]],xl=Math.hypot(...x)||1;x.forEach((v,i)=>x[i]=v/xl);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
    const V=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,0,0,0,1]),R=1.45*Math.hypot(M[0],M[1],M[2]),LM=M4.mul(M4.mul(M4.ortho(-R,R,-R,R,-R,R),V),M4.tr(-M[12],-M[13],-M[14]));
    g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,this.shF);g.viewport(0,0,n,n);g.clear(g.DEPTH_BUFFER_BIT);g.useProgram(this.sp);this.vidaU(this.su,mesh,b,o.pose);
    let last=-2;for(const gr of mesh.groups){if(gr.pbr?.flame||gr.pbr?.look===2)continue;if(gr.part!==last){last=gr.part;const W=mats&&mats[gr.part]?M4.mul(M,mats[gr.part]):M;g.uniformMatrix4fv(this.su.uMVP,false,M4.mul(LM,W));}tri(gr);}
    g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,this.cv.width,this.cv.height);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,this.shT);g.activeTexture(g.TEXTURE0);g.useProgram(this.pp);return LM;},
  /* what has been drawn so far, for the crystals to bend */
  scene(){const g=this.g,w=this.cv.width,h=this.cv.height;g.activeTexture(g.TEXTURE6);if(!this.scT||this.scW!==w||this.scH!==h){if(this.scT)g.deleteTexture(this.scT);this.scT=g.createTexture();this.scW=w;this.scH=h;g.bindTexture(g.TEXTURE_2D,this.scT);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,w,h);
      for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);for(const k of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);}
    g.bindTexture(g.TEXTURE_2D,this.scT);g.copyTexSubImage2D(g.TEXTURE_2D,0,0,0,0,0,w,h);g.activeTexture(g.TEXTURE0);},
  hex3(c){const n=parseInt(String(c).slice(1,7),16)||0;return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];},
  draw(mesh,w,h,o){const g=this.init();if(!g||!mesh)return null;const cv=this.cv;let mode=Math.max(0,MATERIALS.indexOf(o.mat));if(mode===5)mode=this.ppOk?6:0;/* 5 is the vertex color of Forma 3D */
    const rig=mesh.rig;this.prep(w,h,rig?{...o,prof:1}:o,mode);const b=this.gpu(mesh),mats=rig?rigMats(rig,o.pose):null,{PM,M}=this.cam;let U=mode===6?this.uu:this.u,last=-2;
    const place=gr=>{if(!mats||gr.part===last)return;last=gr.part;const D=mats[gr.part];g.uniformMatrix4fv(U.uMVP,false,D?M4.mul(PM,D):PM);g.uniformMatrix4fv(U.uM,false,D?M4.mul(M,D):M);};
    const tri=gr=>g.drawElements(g.TRIANGLES,gr.count,b.it,gr.start*(b.it===g.UNSIGNED_INT?4:2)),flame=gr=>!!(rig&&gr.pbr?.flame);
    g.bindVertexArray(b.vao);const glass=gr=>!!(mesh.O&&gr.pbr?.look===2);
    if(mode===6){const LM=mesh.O?this.shadow(mesh,b,o,mats,M,tri):null;last=-2;g.uniform1i(U.uSh,LM?1:0);if(LM)g.uniformMatrix4fv(U.uSM,false,LM);g.uniform1i(U.uLook,0);g.uniform3f(U.uRes,cv.width,cv.height,Math.hypot(M[0],M[1],M[2]));}
    this.vidaU(U,mesh,b,o.pose);
    if(mode===3){const wr=this.wire(mesh,b);g.bindVertexArray(wr.vao);if(mats)for(const gr of mesh.groups){if(gr.start>=wr.n)continue;place(gr);g.drawArrays(g.TRIANGLES,gr.start,Math.min(gr.count,wr.n-gr.start));}else g.drawArrays(g.TRIANGLES,0,wr.n);}
    else if(mode===4){g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);if(mats)for(const gr of mesh.groups){place(gr);g.drawArrays(g.POINTS,gr.vs,gr.vc);}else g.drawArrays(g.POINTS,0,mesh.P.length/3);g.depthMask(true);g.disable(g.BLEND);}
    else if(mode===6){const pose=o.pose,lv=pose?pose.lv:0,val=i=>pose?pose.v[i]:rig.ch[i].d,TC=[null,this.hex3(o.c1),this.hex3(o.c2)].map(c=>c&&c.map(v=>Math.pow(v,2.2)));
      const bind=(unit,z)=>{const t=this.lazy(z);g.activeTexture(g.TEXTURE0+unit);g.bindTexture(g.TEXTURE_2D,t||this.white);return t?1:0;};
      g.uniform1i(U.uTMR,1);g.uniform1i(U.uTN,2);g.uniform1i(U.uTE,3);g.uniform1f(U.uT,pose?TAU*Math.round(9*S.dur)*pose.t/S.dur:0);
      const one=gr=>{const p=gr.pbr;let em=p?p.em:[0,0,0];
        if(p&&rig&&p.ch>=0){let k=val(p.ch);k=k*k*2*(1+lv*1.6);for(const i of p.up)k+=val(i)*.9*(1+lv);const e=Math.max(...em),c=p.tint?TC[p.tint]:em.map(v=>v/(e||1));em=c.map(v=>v*k*e);}
        const hm=bind(1,p?.mr),hn=bind(2,p?.nor),he=bind(3,p?.emt);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,gr.tex?b.tex.get(gr.tex):this.white);
        const emi=rig&&!gr.tex&&p&&!p.look&&p.em.some(v=>v>0);g.uniform4fv(U.uBase,emi?[.02,.02,.02,1]:gr.color.map((v,i)=>i<3?Math.pow(v,1/2.2):v));g.uniform4f(U.uMR,p?p.metal:0,p?p.rough:.55,p&&p.occ&&hm?1:0,0);g.uniform3i(U.uHas,hm,hn,he);g.uniform3fv(U.uEm,em);g.uniform1i(U.uLook,p?.look||0);place(gr);tri(gr);};
      g.uniform1f(U.uFl,0);for(const gr of mesh.groups)if(!flame(gr)&&!glass(gr))one(gr);
      if(mesh.groups.some(glass)){g.enable(g.CULL_FACE);g.cullFace(g.FRONT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.uniform1f(U.uFl,.4);for(const gr of mesh.groups)if(glass(gr))one(gr);
        g.disable(g.BLEND);g.depthMask(true);this.scene();g.cullFace(g.BACK);g.uniform1f(U.uFl,0);for(const gr of mesh.groups)if(glass(gr))one(gr);g.disable(g.CULL_FACE);g.uniform1i(U.uLook,0);}
      if(mesh.groups.some(flame)){g.uniform1f(U.uFl,1);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);for(const gr of mesh.groups)if(flame(gr))one(gr);g.depthMask(true);g.disable(g.BLEND);}
      g.activeTexture(g.TEXTURE0);}
    else for(const gr of mesh.groups){if(flame(gr))continue;place(gr);g.uniform4fv(U.uBase,gr.color);g.bindTexture(g.TEXTURE_2D,mode===0&&gr.tex?b.tex.get(gr.tex):this.white);tri(gr);}
    g.bindVertexArray(null);return cv;},
  /* geometry that changes every frame (Forma 3D): flat triangles, buffers reused */
  drawDyn(e,w,h,o,mode){const g=this.init();if(!g||!e.n)return null;this.prep(w,h,o,mode);const U=this.u;
    if(!this.dyn){const vao=g.createVertexArray();g.bindVertexArray(vao);const bufs=[0,1,3].map(loc=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,3,g.FLOAT,false,0,0);return b;});
      g.disableVertexAttribArray(2);g.bindVertexArray(null);this.dyn={vao,bufs};}
    const D=this.dyn,len=e.n*3;g.bindVertexArray(D.vao);g.vertexAttrib2f(2,0,0);
    [e.P,e.N,e.B].forEach((arr,i)=>{g.bindBuffer(g.ARRAY_BUFFER,D.bufs[i]);g.bufferData(g.ARRAY_BUFFER,arr.subarray(0,len),g.DYNAMIC_DRAW);});
    g.uniform4fv(U.uBase,[1,1,1,1]);g.bindTexture(g.TEXTURE_2D,this.white);
    if(mode===4){g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.drawArrays(g.POINTS,0,e.n);g.depthMask(true);g.disable(g.BLEND);}
    else g.drawArrays(g.TRIANGLES,0,e.n);
    g.bindVertexArray(null);return this.cv;}};
const modelOpts=(P,t)=>({mat:P.material.v,c1:P.color.v,c2:P.color2.v,esc:pv(P,'esc',t),rx:pv(P,'rx',t),ry:pv(P,'ry',t)+(P.auto.v==='Quieto'?0:360*Math.round(pv(P,'giro',t))*(t/S.dur)),z:pv(P,'z',t),rz:pv(P,'rz',t),
  x:pv(P,'x',t),y:pv(P,'y',t),persp:pv(P,'persp',t),luz:pv(P,'luz',t),li:pv(P,'luzint',t),gro:pv(P,'grosor',t),prof:pv(P,'prof',t)});
/* --- bank items --- */
const NOEL={pause(){},play(){return Promise.resolve();}};
function addModel(blob,name,id,onReady,opts={}){
  id=id||binId++;if(id>=binId)binId=id+1;
  const item={id,kind:'model',el:NOEL,url:'',name,blob,thumb:'',size:blob.size,type:blob.type||'model/'+((name.match(MODEL_RE)||[])[1]||'obj').toLowerCase(),hash:opts.hash||'',mesh:null};
  if(!OUT){if(item.hash)saveBin();else hashFile(blob,name).then(h=>{item.hash=h;saveBin();});}
  BIN.push(item);
  readModel(blob,name).then(mesh=>{item.mesh=mesh;for(const L of S.layers)if(RIGNEW.has(L)&&L.p.clip.v===id)rigFresh(L);
      const cv=R3.draw(mesh,124,124,{mat:mesh.rig?'Realista':'Original',c1:mesh.rig?.luces||'#F4F1EC',c2:mesh.rig?.motores||'#FF3DA8',esc:mesh.rig?1.25:1,rx:20,ry:-30,rz:0,x:0,y:0,persp:.4,luz:45,li:1,gro:1});
      if(cv){const c=document.createElement('canvas');c.width=c.height=124;const g2=c.getContext('2d');g2.fillStyle='#2a2a2e';g2.fillRect(0,0,124,124);g2.drawImage(cv,0,0);item.thumb=c.toDataURL('image/jpeg',.8);}
      else if(!OUT)toast('Este navegador no puede dibujar objetos 3D: necesita WebGL 2.');
      onReady&&onReady(item);refresh();})
    .catch(e=>{const i=BIN.indexOf(item);if(i>=0)BIN.splice(i,1);for(const L of S.layers)if(L.type==='modelo'&&L.p.clip.v===id)L.p.clip.v=0;
      if(!OUT){buildBin();buildLayers();toast(MODEL_ERR[e.message]||'No pude leer '+name+'. Probá con OBJ, GLB o STL.');}});
  return item;}
/* an OBJ dropped together with its .mtl and textures is packed so they travel together */
async function packOBJ(obj,others){
  const mtls=others.filter(f=>/\.mtl$/i.test(f.name));if(!mtls.length)return {file:obj,used:[]};
  const texts=await Promise.all(mtls.map(f=>f.text())),need=new Set();for(const t of texts)for(const m of Object.values(parseMTL(t)))if(m.map)need.add(m.map.toLowerCase());
  const imgs=others.filter(f=>need.has(f.name.toLowerCase())),enc=new TextEncoder();
  const entries=[{name:obj.name,data:new Uint8Array(await obj.arrayBuffer())},...mtls.map((f,i)=>({name:f.name,data:enc.encode(texts[i])})),...await Promise.all(imgs.map(async f=>({name:f.name,data:new Uint8Array(await f.arrayBuffer())})))];
  const z=makeZip(entries);return {file:new File([z],obj.name,{type:'model/x-xekuoia-obj'}),used:[...mtls,...imgs]};}
const addMedia=(blob,name,id,cb,opts,kind)=>((kind?kind==='model':isModelName(name)||String(blob.type).startsWith('model/'))?addModel:addClip)(blob,name,id,cb,opts);

/* ================= SVG → extruded 3D logo ================= */
/* polygon triangulation with holes: a compact port of the earcut algorithm (Mapbox, ISC licence) */
const EC=(()=>{
  const node=(i,x,y)=>({i,x,y,prev:null,next:null,steiner:false});
  const ins=(i,x,y,last)=>{const p=node(i,x,y);if(!last){p.prev=p;p.next=p;}else{p.next=last.next;p.prev=last;last.next.prev=p;last.next=p;}return p;};
  const rm=p=>{p.next.prev=p.prev;p.prev.next=p.next;};
  const area=(p,q,r)=>(q.y-p.y)*(r.x-q.x)-(q.x-p.x)*(r.y-q.y);
  const eq=(a,b)=>a.x===b.x&&a.y===b.y;
  const sgn=n=>n>0?1:n<0?-1:0;
  const onSeg=(p,q,r)=>q.x<=Math.max(p.x,r.x)&&q.x>=Math.min(p.x,r.x)&&q.y<=Math.max(p.y,r.y)&&q.y>=Math.min(p.y,r.y);
  const inter=(p1,q1,p2,q2)=>{const o1=sgn(area(p1,q1,p2)),o2=sgn(area(p1,q1,q2)),o3=sgn(area(p2,q2,p1)),o4=sgn(area(p2,q2,q1));
    return (o1!==o2&&o3!==o4)||(o1===0&&onSeg(p1,p2,q1))||(o2===0&&onSeg(p1,q2,q1))||(o3===0&&onSeg(p2,p1,q2))||(o4===0&&onSeg(p2,q1,q2));};
  const pit=(ax,ay,bx,by,cx,cy,px,py)=>(cx-px)*(ay-py)>=(ax-px)*(cy-py)&&(ax-px)*(by-py)>=(bx-px)*(ay-py)&&(bx-px)*(cy-py)>=(cx-px)*(by-py);
  const sArea=(d,s,e)=>{let sum=0;for(let i=s,j=e-2;i<e;i+=2){sum+=(d[j]-d[i])*(d[i+1]+d[j+1]);j=i;}return sum;};
  function list(d,s,e,cw){let last;if(cw===(sArea(d,s,e)>0))for(let i=s;i<e;i+=2)last=ins(i,d[i],d[i+1],last);else for(let i=e-2;i>=s;i-=2)last=ins(i,d[i],d[i+1],last);
    if(last&&eq(last,last.next)){rm(last);last=last.next;}return last;}
  function filter(start,end){if(!start)return start;if(!end)end=start;let p=start,again;
    do{again=false;if(!p.steiner&&(eq(p,p.next)||area(p.prev,p,p.next)===0)){rm(p);p=end=p.prev;if(p===p.next)break;again=true;}else p=p.next;}while(again||p!==end);return end;}
  function isEar(ear){const a=ear.prev,b=ear,c=ear.next;if(area(a,b,c)>=0)return false;
    const x0=Math.min(a.x,b.x,c.x),y0=Math.min(a.y,b.y,c.y),x1=Math.max(a.x,b.x,c.x),y1=Math.max(a.y,b.y,c.y);let p=c.next;
    while(p!==a){if(p.x>=x0&&p.x<=x1&&p.y>=y0&&p.y<=y1&&pit(a.x,a.y,b.x,b.y,c.x,c.y,p.x,p.y)&&area(p.prev,p,p.next)>=0)return false;p=p.next;}return true;}
  const locIn=(a,b)=>area(a.prev,a,a.next)<0?area(a,b,a.next)>=0&&area(a,a.prev,b)>=0:area(a,b,a.prev)<0||area(a,a.next,b)<0;
  function midIn(a,b){let p=a,inside=false;const px=(a.x+b.x)/2,py=(a.y+b.y)/2;
    do{if(((p.y>py)!==(p.next.y>py))&&p.next.y!==p.y&&(px<(p.next.x-p.x)*(py-p.y)/(p.next.y-p.y)+p.x))inside=!inside;p=p.next;}while(p!==a);return inside;}
  function interPoly(a,b){let p=a;do{if(p.i!==a.i&&p.next.i!==a.i&&p.i!==b.i&&p.next.i!==b.i&&inter(p,p.next,a,b))return true;p=p.next;}while(p!==a);return false;}
  const validDiag=(a,b)=>a.next.i!==b.i&&a.prev.i!==b.i&&!interPoly(a,b)&&(locIn(a,b)&&locIn(b,a)&&midIn(a,b)&&(area(a.prev,a,b.prev)||area(a,b.prev,b))||eq(a,b)&&area(a.prev,a,a.next)>0&&area(b.prev,b,b.next)>0);
  function split(a,b){const a2=node(a.i,a.x,a.y),b2=node(b.i,b.x,b.y),an=a.next,bp=b.prev;a.next=b;b.prev=a;a2.next=an;an.prev=a2;b2.next=a2;a2.prev=b2;bp.next=b2;b2.prev=bp;return b2;}
  function cure(start,tri){let p=start;
    do{const a=p.prev,b=p.next.next;if(!eq(a,b)&&inter(a,p,p.next,b)&&locIn(a,b)&&locIn(b,a)){tri.push(a.i/2,p.i/2,b.i/2);rm(p);rm(p.next);p=start=b;}p=p.next;}while(p!==start);return filter(p);}
  function splitEar(start,tri,guard){let a=start;
    do{let b=a.next.next;while(b!==a.prev){if(a.i!==b.i&&validDiag(a,b)){let c=split(a,b);a=filter(a,a.next);c=filter(c,c.next);run(a,tri,0,guard);run(c,tri,0,guard);return;}b=b.next;}a=a.next;}while(a!==start);}
  function run(ear,tri,pass,guard){if(!ear||++guard.n>2e6)return;let stop=ear;
    while(ear.prev!==ear.next){const prev=ear.prev,next=ear.next;
      if(isEar(ear)){tri.push(prev.i/2,ear.i/2,next.i/2);rm(ear);ear=next.next;stop=next.next;continue;}
      ear=next;
      if(ear===stop){if(!pass)run(filter(ear),tri,1,guard);else if(pass===1)run(cure(filter(ear),tri),tri,2,guard);else splitEar(ear,tri,guard);break;}}}
  const leftmost=s=>{let p=s,l=s;do{if(p.x<l.x||(p.x===l.x&&p.y<l.y))l=p;p=p.next;}while(p!==s);return l;};
  const secIn=(m,p)=>area(m.prev,m,p.prev)<0&&area(p.next,m,m.next)<0;
  function bridge(h,outer){let p=outer,qx=-Infinity,m;const hx=h.x,hy=h.y;
    do{if(hy<=p.y&&hy>=p.next.y&&p.next.y!==p.y){const x=p.x+(hy-p.y)*(p.next.x-p.x)/(p.next.y-p.y);if(x<=hx&&x>qx){qx=x;m=p.x<p.next.x?p:p.next;if(x===hx)return m;}}p=p.next;}while(p!==outer);
    if(!m)return null;const stop=m,mx=m.x,my=m.y;let tmin=Infinity;p=m;
    do{if(hx>=p.x&&p.x>=mx&&hx!==p.x&&pit(hy<my?hx:qx,hy,mx,my,hy<my?qx:hx,hy,p.x,p.y)){const t=Math.abs(hy-p.y)/(hx-p.x);
        if(locIn(p,h)&&(t<tmin||(t===tmin&&(p.x>m.x||(p.x===m.x&&secIn(m,p)))))){m=p;tmin=t;}}p=p.next;}while(p!==stop);return m;}
  return function earcut(d,holes){const outerLen=holes.length?holes[0]*2:d.length;let outer=list(d,0,outerLen,true);const tri=[];if(!outer||outer.next===outer.prev)return tri;
    if(holes.length){const q=[];for(let i=0;i<holes.length;i++){const s=holes[i]*2,e=i<holes.length-1?holes[i+1]*2:d.length,l=list(d,s,e,false);if(!l)continue;if(l===l.next)l.steiner=true;q.push(leftmost(l));}
      q.sort((a,b)=>a.x-b.x);for(const h of q){const b=bridge(h,outer);if(!b)continue;const br=split(b,h);filter(br,br.next);outer=filter(b,b.next);}}
    run(outer,tri,0,{n:0});return tri;};
})();
/* --- SVG geometry: shapes and path data flattened to polygons --- */
function svgMatrix(str){let m=[1,0,0,1,0,0];const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
  const re=/(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;let t;
  while((t=re.exec(str||''))){const v=(t[2].match(/[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi)||[]).map(Number),k=t[1];let n=[1,0,0,1,0,0];
    if(k==='matrix'&&v.length>=6)n=v.slice(0,6);else if(k==='translate')n=[1,0,0,1,v[0]||0,v[1]||0];else if(k==='scale')n=[v[0]??1,0,0,v[1]??v[0]??1,0,0];
    else if(k==='rotate'){const a=(v[0]||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),cx=v[1]||0,cy=v[2]||0;n=mul(mul([1,0,0,1,cx,cy],[c,s,-s,c,0,0]),[1,0,0,1,-cx,-cy]);}
    else if(k==='skewX')n=[1,0,Math.tan((v[0]||0)*Math.PI/180),1,0,0];else if(k==='skewY')n=[1,Math.tan((v[0]||0)*Math.PI/180),0,1,0,0];
    m=mul(m,n);}
  return {m,mul};}
function flattenPath(d){const subs=[];let prevC='',cur=null,i=0,cmd='',x=0,y=0,sx=0,sy=0,lcx=0,lcy=0,lq=null;const s=String(d||'');
  const ws=()=>{while(i<s.length&&/[\s,]/.test(s[i]))i++;};
  const num=()=>{ws();const m=/^[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/.exec(s.slice(i,i+40));if(!m)throw new Error('svg');i+=m[0].length;return +m[0];};
  const flag=()=>{ws();const c=s[i];if(c!=='0'&&c!=='1')throw new Error('svg');i++;return c==='1';};
  const add=(px,py)=>{if(!cur){cur=[x,y];subs.push(cur);}cur.push(px,py);x=px;y=py;};
  const cubic=(x1,y1,x2,y2,ex,ey)=>{const n=Math.max(4,Math.min(24,Math.ceil((Math.hypot(x1-x,y1-y)+Math.hypot(x2-x1,y2-y1)+Math.hypot(ex-x2,ey-y2))/4)));const x0=x,y0=y;
    for(let k=1;k<=n;k++){const t=k/n,u=1-t;add(u*u*u*x0+3*u*u*t*x1+3*u*t*t*x2+t*t*t*ex,u*u*u*y0+3*u*u*t*y1+3*u*t*t*y2+t*t*t*ey);}lcx=x2;lcy=y2;};
  const quad=(x1,y1,ex,ey)=>{const n=Math.max(4,Math.min(20,Math.ceil((Math.hypot(x1-x,y1-y)+Math.hypot(ex-x1,ey-y1))/4)));const x0=x,y0=y;
    for(let k=1;k<=n;k++){const t=k/n,u=1-t;add(u*u*x0+2*u*t*x1+t*t*ex,u*u*y0+2*u*t*y1+t*t*ey);}lq=[x1,y1];};
  const arc=(rx,ry,rot,large,sweep,ex,ey)=>{if(!rx||!ry){add(ex,ey);return;}rx=Math.abs(rx);ry=Math.abs(ry);const ph=rot*Math.PI/180,c=Math.cos(ph),sn=Math.sin(ph),dx=(x-ex)/2,dy=(y-ey)/2,x1=c*dx+sn*dy,y1=-sn*dx+c*dy;
    let L=x1*x1/(rx*rx)+y1*y1/(ry*ry);if(L>1){rx*=Math.sqrt(L);ry*=Math.sqrt(L);}const num_=rx*rx*ry*ry-rx*rx*y1*y1-ry*ry*x1*x1,den=rx*rx*y1*y1+ry*ry*x1*x1;
    let f=Math.sqrt(Math.max(0,num_/den));if(large===sweep)f=-f;const cxp=f*rx*y1/ry,cyp=-f*ry*x1/rx,cx=c*cxp-sn*cyp+(x+ex)/2,cy=sn*cxp+c*cyp+(y+ey)/2;
    const ang=(ux,uy,vx,vy)=>{const a=Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy);return a;};let t1=ang(1,0,(x1-cxp)/rx,(y1-cyp)/ry),dt=ang((x1-cxp)/rx,(y1-cyp)/ry,(-x1-cxp)/rx,(-y1-cyp)/ry);
    if(!sweep&&dt>0)dt-=2*Math.PI;else if(sweep&&dt<0)dt+=2*Math.PI;const n=Math.max(4,Math.ceil(Math.abs(dt)/(Math.PI/18)));
    for(let k=1;k<=n;k++){const a=t1+dt*k/n;add(c*rx*Math.cos(a)-sn*ry*Math.sin(a)+cx,sn*rx*Math.cos(a)+c*ry*Math.sin(a)+cy);}x=ex;y=ey;};
  while(i<s.length){ws();if(i>=s.length)break;if(/[A-Za-z]/.test(s[i]))cmd=s[i++];else if(!cmd)throw new Error('svg');
    const rel=cmd===cmd.toLowerCase(),C=cmd.toUpperCase(),ox=rel?x:0,oy=rel?y:0;
    if(C==='Z'){if(cur){x=sx;y=sy;}cur=null;lq=null;continue;}
    if(C==='M'){const px=num()+ox,py=num()+oy;cur=[px,py];subs.push(cur);x=sx=px;y=sy=py;cmd=rel?'l':'L';lq=null;continue;}
    if(C==='L')add(num()+ox,num()+oy);else if(C==='H')add(num()+ox,y);else if(C==='V')add(x,num()+oy);
    else if(C==='C'){const a=num()+ox,b=num()+oy,c2=num()+ox,d2=num()+oy,e=num()+ox,f=num()+oy;cubic(a,b,c2,d2,e,f);lq=null;prevC=cmd;continue;}
    else if(C==='S'){const rx_=/[CcSs]/.test(prevC)?2*x-lcx:x,ry_=/[CcSs]/.test(prevC)?2*y-lcy:y,c2=num()+ox,d2=num()+oy,e=num()+ox,f=num()+oy;cubic(rx_,ry_,c2,d2,e,f);lq=null;prevC=cmd;continue;}
    else if(C==='Q'){const a=num()+ox,b=num()+oy,e=num()+ox,f=num()+oy;quad(a,b,e,f);prevC=cmd;continue;}
    else if(C==='T'){const q=lq?[2*x-lq[0],2*y-lq[1]]:[x,y],e=num()+ox,f=num()+oy;quad(q[0],q[1],e,f);prevC=cmd;continue;}
    else if(C==='A'){const rx=num(),ry=num(),rot=num(),la=flag(),sw=flag(),e=num()+ox,f=num()+oy;arc(rx,ry,rot,la,sw,e,f);}
    else throw new Error('svg');
    lq=null;prevC=cmd;}
  return subs.filter(p=>p.length>=6);}
function shapeToPath(el){const n=el.localName,a=k=>parseFloat(el.getAttribute(k))||0;
  if(n==='path')return el.getAttribute('d')||'';
  if(n==='rect'){const x=a('x'),y=a('y'),w=a('width'),h=a('height');let rx=a('rx'),ry=a('ry');if(!w||!h)return '';if(!rx&&ry)rx=ry;if(!ry&&rx)ry=rx;rx=Math.min(rx,w/2);ry=Math.min(ry,h/2);
    if(!rx)return `M${x} ${y}H${x+w}V${y+h}H${x}Z`;return `M${x+rx} ${y}H${x+w-rx}A${rx} ${ry} 0 0 1 ${x+w} ${y+ry}V${y+h-ry}A${rx} ${ry} 0 0 1 ${x+w-rx} ${y+h}H${x+rx}A${rx} ${ry} 0 0 1 ${x} ${y+h-ry}V${y+ry}A${rx} ${ry} 0 0 1 ${x+rx} ${y}Z`;}
  if(n==='circle'||n==='ellipse'){const cx=a('cx'),cy=a('cy'),rx=n==='circle'?a('r'):a('rx'),ry=n==='circle'?a('r'):a('ry');if(!rx||!ry)return '';
    return `M${cx-rx} ${cy}A${rx} ${ry} 0 1 0 ${cx+rx} ${cy}A${rx} ${ry} 0 1 0 ${cx-rx} ${cy}Z`;}
  if(n==='polygon'||n==='polyline'){const v=(el.getAttribute('points')||'').trim().split(/[\s,]+/).map(Number);if(v.length<6)return '';let d='M'+v[0]+' '+v[1];for(let k=2;k+1<v.length;k+=2)d+='L'+v[k]+' '+v[k+1];return d+'Z';}
  return '';}
const CNORM=(()=>{let c=null;return col=>{c=c||document.createElement('canvas').getContext('2d');c.fillStyle='#000';c.fillStyle=col;const v=c.fillStyle;
  if(v[0]==='#')return [parseInt(v.slice(1,3),16)/255,parseInt(v.slice(3,5),16)/255,parseInt(v.slice(5,7),16)/255,1];const m=v.match(/[\d.]+/g)||[0,0,0,1];return [m[0]/255,m[1]/255,m[2]/255,m[3]===undefined?1:+m[3]];};})();
function svgStyle(el,prop){for(let e=el;e&&e.nodeType===1;e=e.parentNode){const st=e.getAttribute('style');if(st){const m=new RegExp('(?:^|;)\\s*'+prop+'\\s*:\\s*([^;!]+)','i').exec(st);if(m)return m[1].trim();}
    const v=e.getAttribute(prop);if(v!==null&&v!=='inherit')return v.trim();}return null;}
function parseSVGModel(text){
  const doc=new DOMParser().parseFromString(text,'image/svg+xml'),root=doc.documentElement;if(!root||root.localName!=='svg'||doc.querySelector('parsererror'))throw new Error('svgbad');
  const parts=[];let minx=Infinity,miny=Infinity,maxx=-Infinity,maxy=-Infinity,count=0;
  const walk=(el,M)=>{if(++count>20000)return;const n=el.localName;if(['defs','clipPath','mask','symbol','pattern','marker','style','script','title','desc','metadata','text','foreignObject','image','linearGradient','radialGradient','filter'].includes(n))return;
    const {m,mul}=svgMatrix(el.getAttribute('transform'));const W=mul(M,m);
    if(['path','rect','circle','ellipse','polygon','polyline'].includes(n)){
      const fill=svgStyle(el,'fill');if(fill==='none'||svgStyle(el,'display')==='none'||svgStyle(el,'visibility')==='hidden')return;
      const col=!fill||/^url\(/.test(fill)?[0,0,0,1]:fill==='currentColor'?CNORM(svgStyle(el,'color')||'#000'):CNORM(fill);
      const op=parseFloat(svgStyle(el,'fill-opacity')??'1');if(Number.isFinite(op))col[3]*=op;
      let subs;try{subs=flattenPath(shapeToPath(el));}catch(e){return;}
      subs=subs.map(p=>{const o=new Float64Array(p.length);for(let k=0;k<p.length;k+=2){const X=W[0]*p[k]+W[2]*p[k+1]+W[4],Y=W[1]*p[k]+W[3]*p[k+1]+W[5];o[k]=X;o[k+1]=-Y;
        if(X<minx)minx=X;if(X>maxx)maxx=X;if(-Y<miny)miny=-Y;if(-Y>maxy)maxy=-Y;}return o;});
      if(subs.length)parts.push({subs,col,evenodd:(svgStyle(el,'fill-rule')||'')==='evenodd'});return;}
    for(const c of el.children)walk(c,W);};
  walk(root,[1,0,0,1,0,0]);
  if(!parts.length)throw new Error('svgempty');
  const size=Math.max(maxx-minx,maxy-miny)||1,cx=(minx+maxx)/2,cy=(miny+maxy)/2,depth=size*.16;
  const pos=[],nrm=[],idx=[],groups=[];
  const sArea=p=>{let a=0;for(let k=0,j=p.length-2;k<p.length;j=k,k+=2)a+=(p[j]-p[k])*(p[k+1]+p[j+1]);return -a/2;};
  const inside=(px,py,p)=>{let c=false;for(let k=0,j=p.length-2;k<p.length;j=k,k+=2){const xi=p[k],yi=p[k+1],xj=p[j],yj=p[j+1];if(((yi>py)!==(yj>py))&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)c=!c;}return c;};
  const tri=(a,b,c,n)=>{const ux=pos[b*3]-pos[a*3],uy=pos[b*3+1]-pos[a*3+1],uz=pos[b*3+2]-pos[a*3+2],vx=pos[c*3]-pos[a*3],vy=pos[c*3+1]-pos[a*3+1],vz=pos[c*3+2]-pos[a*3+2];
    const d=(uy*vz-uz*vy)*n[0]+(uz*vx-ux*vz)*n[1]+(ux*vy-uy*vx)*n[2];if(d<0)idx.push(a,c,b);else idx.push(a,b,c);};
  const vtx=(x,y,z,n)=>{pos.push((x-cx),(y-cy),z);nrm.push(...n);return pos.length/3-1;};
  for(const part of parts){
    // clean contours: drop repeated closing point, skip degenerate
    const C=part.subs.map(p=>{let q=Array.from(p);if(q.length>=4&&q[0]===q[q.length-2]&&q[1]===q[q.length-1])q.length-=2;return q;}).filter(q=>q.length>=6&&Math.abs(sArea(q))>size*size*1e-7);
    if(!C.length)continue;
    const A=C.map(sArea),depthOf=C.map((q,k)=>{let dpt=0,par=-1,best=Infinity;for(let j=0;j<C.length;j++)if(j!==k&&Math.abs(A[j])>Math.abs(A[k])&&inside(q[0],q[1],C[j])){dpt++;if(Math.abs(A[j])<best){best=Math.abs(A[j]);par=j;}}return {dpt,par};});
    const isHole=k=>part.evenodd?depthOf[k].dpt%2===1:(depthOf[k].par>=0&&Math.sign(A[k])!==Math.sign(A[depthOf[k].par]));
    const g={start:idx.length,count:0,color:part.col,tex:null};
    for(let k=0;k<C.length;k++){if(isHole(k))continue;
      const holes=C.map((q,j)=>j).filter(j=>isHole(j)&&depthOf[j].par===k),flat=[...C[k]],hi=[];for(const j of holes){hi.push(flat.length/2);flat.push(...C[j]);}
      const t=EC(flat,hi),z=depth/2,front=[],back=[];for(let v=0;v<flat.length;v+=2){front.push(vtx(flat[v],flat[v+1],z,[0,0,1]));back.push(vtx(flat[v],flat[v+1],-z,[0,0,-1]));}
      for(let v=0;v<t.length;v+=3){tri(front[t[v]],front[t[v+1]],front[t[v+2]],[0,0,1]);tri(back[t[v]],back[t[v+1]],back[t[v+2]],[0,0,-1]);}
      // walls: outer contour counter-clockwise, holes clockwise, so the outward normal is always (dy,-dx)
      for(const j of [k,...holes]){let q=C[j];const ccw=sArea(q)>0,want=j===k;if(ccw!==want){const r=[];for(let v=q.length-2;v>=0;v-=2)r.push(q[v],q[v+1]);q=r;}
        for(let v=0;v<q.length;v+=2){const w=(v+2)%q.length,x0=q[v],y0=q[v+1],x1=q[w],y1=q[w+1],l=Math.hypot(x1-x0,y1-y0);if(!l)continue;const n=[(y1-y0)/l,-(x1-x0)/l,0];
          const a=vtx(x0,y0,z,n),b=vtx(x1,y1,z,n),c=vtx(x1,y1,-z,n),d=vtx(x0,y0,-z,n);tri(a,b,c,n);tri(a,c,d,n);}}
      if(pos.length>3e7)throw new Error('big');}
    g.count=idx.length-g.start;groups.push(g);}
  return finishMesh(pos,nrm,[],idx,groups,false);}

/* ================= freehand drawing layer ================= */
const BRUSHES=[['pincel','Pincel'],['marcador','Marcador'],['lapiz','Lápiz'],['aerosol','Aerosol'],['borrador','Borrador']],BRUSH_IDS=BRUSHES.map(b=>b[0]);
const TOOL=(()=>{const d={brush:'pincel',color:'#F4F1EC',size:18,alpha:1,recent:['#F4F1EC','#0E0D12','#FF3DA8','#FFD23F','#00A3FF','#C8FF2E']};
  try{const s=JSON.parse(localStorage.getItem('xekuoia-brush')||'{}');if(BRUSH_IDS.includes(s.brush))d.brush=s.brush;if(HEX.test(s.color))d.color=s.color;
    if(Number.isFinite(+s.size))d.size=clamp(+s.size,1,200);if(Number.isFinite(+s.alpha))d.alpha=clamp(+s.alpha,.05,1);if(Array.isArray(s.recent))d.recent=s.recent.filter(c=>HEX.test(c)).slice(0,8);}catch(e){}return d;})();
const saveTool=()=>{try{localStorage.setItem('xekuoia-brush',JSON.stringify(TOOL));}catch(e){}};
/* stroke: {b:brush, c:'#hex', s:size (in 1080-px units), a:opacity, p:[x,y,pressure,...] with x,y from 0 to 1} */
function cleanStrokes(v){if(!Array.isArray(v))return [];const out=[];let pts=0;
  for(const s of v.slice(0,5000)){if(!s||typeof s!=='object'||!BRUSH_IDS.includes(s.b)||!Array.isArray(s.p))continue;const p=s.p.slice(0,30000-30000%3).map(Number);if(p.length<3||p.length%3||!p.every(Number.isFinite))continue;
    pts+=p.length;if(pts>600000)break;out.push({b:s.b,c:HEX.test(s.c)?s.c:'#ffffff',s:clamp(+s.s||10,.5,400),a:clamp(Number.isFinite(+s.a)?+s.a:1,.02,1),p});}
  return out;}
const hash3=(a,b,c)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967296;};
let SCR=null;const scratch=(w,h)=>{SCR=SCR||document.createElement('canvas');if(SCR.width!==w||SCR.height!==h){SCR.width=w;SCR.height=h;}const g=SCR.getContext('2d');g.clearRect(0,0,w,h);return g;};
/* draws points [from,to) of one stroke; jit(i) returns a pixel offset for the shaky look */
function paintStroke(c,st,si,from,to,w,h,jit){
  const k=Math.min(w,h)/1080,p=st.p,n=p.length/3;from=Math.max(0,from|0);to=Math.min(n,Math.ceil(to));if(to-from<1)return;
  const X=i=>p[i*3]*w+(jit?jit(si,i,0):0),Y=i=>p[i*3+1]*h+(jit?jit(si,i,1):0),pr=i=>p[i*3+2];
  const erase=st.b==='borrador',solo=st.a<1&&!erase&&st.b!=='marcador',g=solo?scratch(w,h):c;
  if(solo){g.setTransform(c.getTransform());}
  g.save();g.globalCompositeOperation=erase?'destination-out':'source-over';g.strokeStyle=g.fillStyle=erase?'#000':st.c;g.lineCap='round';g.lineJoin='round';
  if(st.b==='aerosol'){const R=st.s*k,dots=Math.round(16+st.s*1.4),ds=Math.max(1.4,2.4*k);
    for(let i=from;i<to;i++){const q=.35+.65*pr(i);for(let d=0;d<dots*q;d++){const a=hash3(si,i,d*2)*TAU,r=Math.sqrt(hash3(si,i,d*2+1))*R;g.fillRect(X(i)+Math.cos(a)*r,Y(i)+Math.sin(a)*r,ds,ds);}}}
  else if(st.b==='marcador'){g.globalAlpha=st.a;g.lineWidth=st.s*k;g.lineCap='square';g.beginPath();g.moveTo(X(from),Y(from));for(let i=from+1;i<to;i++)g.lineTo(X(i),Y(i));if(to-from===1)g.lineTo(X(from)+.01,Y(from));g.stroke();}
  else{const base=st.b==='lapiz'?st.s*k*.35:st.s*k,minw=st.b==='lapiz'?.4:.12,wid=i=>Math.max(.6,base*(minw+(1-minw)*pr(i)));
    if(to-from===1){g.beginPath();g.arc(X(from),Y(from),wid(from)/2,0,TAU);g.fill();}
    for(let i=Math.max(from+1,1);i<to;i++){g.lineWidth=wid(i);g.beginPath();g.moveTo(X(i-1),Y(i-1));g.lineTo(X(i),Y(i));g.stroke();}
    if(st.b==='lapiz'){g.globalCompositeOperation='destination-out';for(let i=from;i<to;i+=2){const r=wid(i)*.7;for(let d=0;d<3;d++){if(hash3(si,i,d)>.5)continue;g.fillRect(X(i)+(hash3(si,i,d+9)-.5)*r*2,Y(i)+(hash3(si,i,d+19)-.5)*r*2,1,1);}}}}
  g.restore();
  if(solo){c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=st.a;c.drawImage(SCR,0,0);c.restore();}}
const DRAWCACHE=new WeakMap();
const DRAWING={on:false,L:null,st:null,last:null,ptr:null,ver:0};
function drawLayer(c,P,t,L){
  const strokes=P.trazos.v;if(!strokes.length)return;
  const u=((t/S.dur)%1+1)%1,mode=P.aparicion.v,tem=pv(P,'temblor',t),fi=Math.floor(t*12),k=Math.min(W,H)/1080;
  let total=0;for(const s of strokes)total+=s.p.length/3;
  let a=0,b=total;
  if(mode==='Se dibuja en el loop')b=total*Math.min(1,u/.85);
  else if(mode==='Se dibuja y se borra'){if(u<.45)b=total*u/.45;else if(u>.7)a=total*(u-.7)/.3;}
  const jit=tem>0?(si,i,ax)=>{const f=i/6,i0=Math.floor(f),m=f-i0,h0=hash3(si*31+ax,i0,fi),h1=hash3(si*31+ax,i0+1,fi);return (h0+(h1-h0)*m-.5)*tem*14*k;}:null;
  c.save();c.translate(W/2+pv(P,'x',t)*W/2,H/2+pv(P,'y',t)*H/2);c.rotate(pv(P,'rot',t)*Math.PI/180);const e=pv(P,'esc',t);c.scale(e,e);c.translate(-W/2,-H/2);
  const live=DRAWING.on&&DRAWING.L===L?DRAWING.st:null,full=a===0&&b>=total&&!jit;
  if(full){let cache=DRAWCACHE.get(L);const n=strokes.length-(live?1:0);
    if(!cache||cache.w!==W||cache.h!==H||cache.n!==n||cache.ref!==strokes||cache.ver!==DRAWING.ver){const cv=cache?.cv||document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
      for(let si=0;si<n;si++)paintStroke(g,strokes[si],si,0,strokes[si].p.length/3,W,H,null);cache={cv,w:W,h:H,n,ref:strokes,ver:DRAWING.ver};DRAWCACHE.set(L,cache);}
    c.drawImage(cache.cv,0,0);if(live)paintStroke(c,live,strokes.length-1,0,live.p.length/3,W,H,null);}
  else{let seen=0;for(let si=0;si<strokes.length;si++){const s=strokes[si],n=s.p.length/3,lo=a-seen,hi=b-seen;seen+=n;if(hi<=0)break;if(lo>=n)continue;paintStroke(c,s,si,lo,hi,W,H,jit);}}
  c.restore();}
/* --- pointer input on the monitor --- */
const drawTarget=()=>{const L=selLayer();return !OUT&&L&&L.type==='dibujo'&&L.vis?L:null;};
function updateDrawMode(){if(OUT)return;const on=!!drawTarget()||!!nodeTarget()||!!touchTarget();pinHandles();document.body.classList.toggle('drawmode',on);nodeRing();document.body.classList.toggle('movemode',!on&&!!moveTarget());if(!on)$('#brushCur')?.classList.remove('show');}
/* croma: the layer drawn alone, small, to read its colours (before any effect) */
let KPICK=null;
function layerSnap(L,sc=.25){if(!L||!DRAW[L.type])return null;const c=mkCv(),w=c.width=Math.max(8,Math.round(comp.width*sc)),h=c.height=Math.max(8,Math.round(comp.height*sc)),g=c.getContext('2d',{willReadFrequently:true}),k=comp.width/W*sc;
  try{g.setTransform(k,0,0,k,0,0);DRAW[L.type](g,L.p,layerTime(L,S.t).tq,L);return g.getImageData(0,0,w,h);}catch(e){return null;}}
const keyHex=(r,g,b)=>'#'+[r,g,b].map(x=>Math.round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('');
/* the most common colour along the edges of the frame (grouped by hue, so shadows on the screen count as the same colour; greys and black do not count), if it is a real colour and covers enough of the edge */
function keyDetect(L,minFrac=.2){const im=L.type==='master'?null:layerSnap(L);if(!im)return null;const {width:w,height:h,data:d}=im,bw=Math.max(2,Math.round(Math.min(w,h)*.06)),B=new Map();let n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(x>=bw&&x<w-bw&&y>=bw&&y<h-bw)continue;const i=(y*w+x)*4;if(d[i+3]<200)continue;n++;
    const R0=d[i],G0=d[i+1],B0=d[i+2],U0=-.169*R0-.331*G0+.5*B0,V0=.5*R0-.419*G0-.081*B0,m=Math.hypot(U0,V0);if(m<12)continue;
    const key=Math.round((Math.atan2(V0,U0)+Math.PI)/(Math.PI*2)*24)%24;let b=B.get(key);if(!b)B.set(key,b=[]);b.push([m,R0,G0,B0]);}
  let best=null;for(const b of B.values())if(!best||b.length>best.length)best=b;if(!best||best.length<Math.max(20,n*minFrac))return null;
  /* the lit half of the screen decides: shadows near the edges would make the colour too dark */
  best.sort((p,q)=>q[0]-p[0]);const top=best.slice(0,Math.max(1,best.length>>1));let r=0,g=0,b=0;for(const p of top){r+=p[1];g+=p[2];b+=p[3];}
  return keyHex(r/top.length,g/top.length,b/top.length);}
function keyOpen(L){S.selL=L.id;S.tab='color';S.selU='croma';buildLayers();buildCats();buildBrowser();buildInsp();}
/* a new video, GIF or image (also from Giphy) whose edges are one strong colour is probably shot on a chroma screen: offer to remove it */
function keySuggest(Ls){const tries={n:0},ready=L=>{const c=clipOf(L);return c.kind==='video'?c.el.readyState>=2:c.el.complete&&c.el.naturalWidth>0;},go=()=>{const vids=Ls.filter(L=>S.layers.includes(L)&&!L.fx.croma.on&&clipOf(L)&&clipOf(L).kind!=='model');if(!vids.length)return;
    if(vids.some(L=>!ready(L))&&++tries.n<40){setTimeout(go,250);return;}
    const hit=vids.filter(L=>ready(L)&&keyDetect(L,.55));if(!hit.length)return;const allV=hit.every(L=>clipOf(L).kind==='video');
    toast(hit.length>1?(allV?'Estos videos parecen tener fondo de croma.':'Estos clips parecen tener fondo de croma.'):(allV?'Este video parece tener fondo de croma.':'Esta imagen parece tener fondo de croma.'),{label:'Quitar fondo',fn:()=>{for(const L of hit)if(S.layers.includes(L)&&!L.fx.croma.on)toggleFx(L.id,'croma',true);keyOpen(hit[hit.length-1]);}});};
  setTimeout(go,1800);}
function keyPickAt(e){const L=layerById(KPICK.lid);KPICK=null;document.body.classList.remove('kpick');if(!L){buildInsp();return;}
  const cv=$('#out'),r=(e.target.closest?.('#mirror')||cv).getBoundingClientRect(),cw=cv.width,ch=cv.height,sc=Math.min(r.width/cw,r.height/ch),ox=r.left+(r.width-cw*sc)/2,oy=r.top+(r.height-ch*sc)/2,X=(e.clientX-ox)/(cw*sc),Y=(e.clientY-oy)/(ch*sc);
  const im=X>=0&&X<=1&&Y>=0&&Y<=1?layerSnap(L):null;if(!im){buildInsp();toast('Tocá adentro del monitor, sobre el fondo de la capa.');return;}
  /* average a small square so video noise does not decide the colour */
  const cx=Math.round(X*(im.width-1)),cy=Math.round(Y*(im.height-1));let R=0,G=0,Bb=0,n=0;
  for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++){if(x<0||y<0||x>=im.width||y>=im.height)continue;const i=(y*im.width+x)*4;if(im.data[i+3]<128)continue;R+=im.data[i];G+=im.data[i+1];Bb+=im.data[i+2];n++;}
  if(!n){buildInsp();toast('Ahí la capa está vacía. Tocá sobre el fondo del video.');return;}
  const f=L.fx.croma;f.p.color.v=keyHex(R/n,G/n,Bb/n);if(!f.on)f.on=true;buildLayers();buildCats();buildBrowser();buildInsp();custom();refresh();}
window.addEventListener('pointerdown',e=>{if(!KPICK)return;if(e.target!==$('#out')&&!e.target.closest?.('#mirror'))return;e.preventDefault();e.stopPropagation();keyPickAt(e);},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&KPICK){KPICK=null;document.body.classList.remove('kpick');buildInsp();}});
function toLayer(e,L){const cv=$('#out'),r=cv.getBoundingClientRect(),cw=cv.width,ch=cv.height,sc=Math.min(r.width/cw,r.height/ch),ox=r.left+(r.width-cw*sc)/2,oy=r.top+(r.height-ch*sc)/2;
  const t=S.t,P=L.p;let X=(e.clientX-ox)/sc,Y=(e.clientY-oy)/sc;X-=cw/2+pv(P,'x',t)*cw/2;Y-=ch/2+pv(P,'y',t)*ch/2;const a=-pv(P,'rot',t)*Math.PI/180,es=pv(P,'esc',t)||1;
  const rx=(X*Math.cos(a)-Y*Math.sin(a))/es+cw/2,ry=(X*Math.sin(a)+Y*Math.cos(a))/es+ch/2;return {x:rx/cw,y:ry/ch,sc:sc*es,inside:e.clientX>=ox&&e.clientX<=ox+cw*sc&&e.clientY>=oy&&e.clientY<=oy+ch*sc};}
const pressureOf=e=>e.pointerType==='mouse'?1:(e.pressure>0?e.pressure:.5);
function moveCursor(e){const L=drawTarget(),cur=$('#brushCur');if(!L||!cur)return;const q=toLayer(e,L);const cv=$('#out'),k=Math.min(cv.width,cv.height)/1080,d=Math.max(4,TOOL.size*k*q.sc*(TOOL.brush==='lapiz'?.35:1));
  const r=$('#monitor').getBoundingClientRect();cur.style.width=cur.style.height=d+'px';cur.style.transform=`translate(${e.clientX-r.left-d/2}px,${e.clientY-r.top-d/2}px)`;cur.classList.toggle('show',q.inside);cur.classList.toggle('erase',TOOL.brush==='borrador'||!!(e.buttons&32));}
if(!OUT){const cv=$('#out');
  cv.addEventListener('pointerdown',e=>{const L=drawTarget();if(!L||(e.button!==0&&e.button!==5))return;e.preventDefault();cv.setPointerCapture(e.pointerId);
    const q=toLayer(e,L),eraser=e.button===5||!!(e.buttons&32),st={b:eraser?'borrador':TOOL.brush,c:TOOL.color,s:TOOL.size,a:TOOL.brush==='marcador'?Math.min(TOOL.alpha,.85):TOOL.alpha,p:[q.x,q.y,pressureOf(e)]};
    L.p.trazos.v.push(st);Object.assign(DRAWING,{on:true,L,st,last:q,ptr:e.pointerId});refresh();});
  cv.addEventListener('pointermove',e=>{moveCursor(e);if(!DRAWING.on||e.pointerId!==DRAWING.ptr)return;const L=DRAWING.L,st=DRAWING.st,cvw=$('#out').width;
    for(const ev of (e.getCoalescedEvents?.()||[e])){const q=toLayer(ev,L),l=DRAWING.last,dx=(q.x-l.x)*cvw,dy=(q.y-l.y)*cvw;if(dx*dx+dy*dy<.6)continue;
      const sx=l.x+(q.x-l.x)*.65,sy=l.y+(q.y-l.y)*.65;st.p.push(+sx.toFixed(5),+sy.toFixed(5),+pressureOf(ev).toFixed(2));DRAWING.last={x:sx,y:sy};if(st.p.length>=30000)break;}
    if(!S.playing)refresh();});
  const end=e=>{if(!DRAWING.on||e.pointerId!==DRAWING.ptr)return;const st=DRAWING.st;st.p=st.p.map((v,i)=>i%3===2?+(+v).toFixed(2):+(+v).toFixed(5));
    DRAWING.on=false;DRAWING.st=null;DRAWING.ver++;buildLayers();custom();refresh();};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  cv.addEventListener('pointerleave',()=>$('#brushCur')?.classList.remove('show'));
  document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='z'||e.shiftKey||e.target.closest('input,textarea'))return;const L=drawTarget();if(!L||!L.p.trazos.v.length)return;e.preventDefault();undoStroke(L);});}
/* ================= nodes layer: line-and-dot networks drawn with the pen ================= */
/* net: {n:[x,y,w,...] with x,y from 0 to 1 and w (pen pressure) from 0 to 1, e:[a,b,...] pairs of node indexes} */
const NODE_MAX=3000,EDGE_MAX=6000;
function cleanNet(v){const out={n:[],e:[]};if(!v||typeof v!=='object')return out;
  const n=Array.isArray(v.n)?v.n.slice(0,NODE_MAX*3).map(Number):[];if(n.length%3||!n.every(Number.isFinite))return out;
  for(let i=0;i<n.length;i+=3){n[i]=clamp(n[i],-1,2);n[i+1]=clamp(n[i+1],-1,2);n[i+2]=clamp(n[i+2],0,1);}
  const cnt=n.length/3,e=[],seen=new Set();
  if(Array.isArray(v.e))for(let i=0;i+1<v.e.length&&e.length<EDGE_MAX*2;i+=2){const a=v.e[i],b=v.e[i+1];if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=cnt||b>=cnt||a===b)continue;const key=a<b?a+':'+b:b+':'+a;if(seen.has(key))continue;seen.add(key);e.push(a,b);}
  out.n=n;out.e=e;return out;}
const PALS={Spectral:['#2B3BFF','#8A2BFF','#FF3DA8','#FF6A1F','#FFD23F'],Aurora:['#00E0B0','#00A3FF','#6B4BFF','#E040FB']};
const hexRgb=h=>{h=h.replace('#','');if(h.length<6)h=h.split('').map(c=>c+c).join('');const n=parseInt(h.slice(0,6),16);return [n>>16&255,n>>8&255,n&255];};
const RGBC=new Map();const rgbOf=h=>{let r=RGBC.get(h);if(!r){r=hexRgb(h);RGBC.set(h,r);}return r;};
function palAt(stops,s){s=((s%1)+1)%1;const f=s*stops.length,i=Math.floor(f)%stops.length,j=(i+1)%stops.length,m=f-Math.floor(f),A=rgbOf(stops[i]),B=rgbOf(stops[j]);
  return `rgb(${A[0]+(B[0]-A[0])*m|0},${A[1]+(B[1]-A[1])*m|0},${A[2]+(B[2]-A[2])*m|0})`;}
const easeBack=x=>x<=0?0:x>=1?1:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
/* where every node is at time t, after wobble and explosion */
function netPos(net,P,t,react){
  const n=net.n,cnt=n.length/3,u=t/S.dur,k=Math.min(W,H)/1080,vib=pv(P,'vibra',t),ex=pv(P,'explota',t),pos=new Float32Array(cnt*2);
  let cx=0,cy=0;for(let i=0;i<cnt;i++){cx+=n[i*3];cy+=n[i*3+1];}cx=cx/Math.max(1,cnt)*W;cy=cy/Math.max(1,cnt)*H;
  const b=t*S.bpm/60,pulse=Math.exp(-(b-Math.floor(b))*5),push=ex*(pulse*.55+react*.5),amp=vib*46*k;
  for(let i=0;i<cnt;i++){let x=n[i*3]*W,y=n[i*3+1]*H;
    if(amp>0){const p1=hash3(i,7,1)*TAU,p2=hash3(i,9,2)*TAU;x+=(Math.sin(TAU*2*u+p1)+.4*Math.sin(TAU*5*u+p2))*amp;y+=(Math.cos(TAU*3*u+p2)+.4*Math.sin(TAU*4*u+p1))*amp;}
    if(push>0){const a=hash3(i,3,5)*TAU;x+=(x-cx)*push*.8+Math.cos(a)*push*90*k;y+=(y-cy)*push*.8+Math.sin(a)*push*90*k;}
    pos[i*2]=x;pos[i*2+1]=y;}
  return pos;}
/* the path an edge follows, as a polyline */
function edgePoly(style,ax,ay,bx,by,j,t,g){
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,u=t/S.dur;
  if(style==='Curva'){const s=(j%2?1:-1)*len*.28*(1+.35*Math.sin(TAU*2*u+j)),qx=(ax+bx)/2+nx*s,qy=(ay+by)/2+ny*s,o=[];
    for(let i=0;i<=14;i++){const f=i/14,m=1-f;o.push(m*m*ax+2*m*f*qx+f*f*bx,m*m*ay+2*m*f*qy+f*f*by);}return o;}
  if(style==='Circuito'){const adx=Math.abs(dx),ady=Math.abs(dy),sx=Math.sign(dx),sy=Math.sign(dy),d=Math.min(adx,ady);
    if(j%2){return adx>ady?[ax,ay,ax+sx*d,ay+sy*d,bx,by]:[ax,ay,ax+sx*d,ay+sy*d,bx,by];}
    return adx>ady?[ax,ay,bx-sx*d,ay,bx,by]:[ax,ay,ax,by-sy*d,bx,by];}
  if(style==='Rayo'){const fr=Math.floor(t*15),o=[ax,ay],segs=Math.max(3,Math.min(12,Math.round(len/(40*g))));
    for(let i=1;i<segs;i++){const f=i/segs,off=(hash3(j,i,fr)-.5)*len*.22;o.push(ax+dx*f+nx*off,ay+dy*f+ny*off);}o.push(bx,by);return o;}
  return [ax,ay,bx,by];}
function polyLen(p){let L=0;for(let i=2;i<p.length;i+=2)L+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);return L;}
/* the piece of a polyline between fractions f0 and f1 of its length */
function polyCut(p,f0,f1){if(f0<=0&&f1>=1)return p;const L=polyLen(p),a=f0*L,b=f1*L,o=[];let acc=0;
  for(let i=2;i<p.length;i+=2){const x0=p[i-2],y0=p[i-1],x1=p[i],y1=p[i+1],s=Math.hypot(x1-x0,y1-y0);if(s<=0)continue;
    const lo=Math.max(a,acc),hi=Math.min(b,acc+s);if(hi>lo){const m0=(lo-acc)/s,m1=(hi-acc)/s;if(!o.length)o.push(x0+(x1-x0)*m0,y0+(y1-y0)*m0);o.push(x0+(x1-x0)*m1,y0+(y1-y0)*m1);}acc+=s;if(acc>=b)break;}
  return o;}
function polyAt(p,f){const L=polyLen(p),d=f*L;let acc=0;for(let i=2;i<p.length;i+=2){const s=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);if(acc+s>=d&&s>0){const m=(d-acc)/s;return [p[i-2]+(p[i]-p[i-2])*m,p[i-1]+(p[i+1]-p[i-1])*m];}acc+=s;}return [p[p.length-2],p[p.length-1]];}
function strokePoly(g,p){if(p.length<4)return;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke();}
function offsetPoly(p,d){const o=[];for(let i=0;i<p.length;i+=2){const i0=Math.max(0,i-2),i1=Math.min(p.length-2,i+2),dx=p[i1]-p[i0],dy=p[i1+1]-p[i0+1],l=Math.hypot(dx,dy)||1;o.push(p[i]-dy/l*d,p[i+1]+dx/l*d);}return o;}
function nodeShape(g,shape,x,y,r){
  if(shape==='Ninguno'||r<=.2)return;
  if(shape==='Anillo'){g.lineWidth=Math.max(1,r*.34);g.beginPath();g.arc(x,y,r*.83,0,TAU);g.stroke();return;}
  g.beginPath();
  if(shape==='Cuadrado')g.rect(x-r*.85,y-r*.85,r*1.7,r*1.7);
  else if(shape==='Diamante'){g.moveTo(x,y-r*1.15);g.lineTo(x+r*1.15,y);g.lineTo(x,y+r*1.15);g.lineTo(x-r*1.15,y);g.closePath();}
  else if(shape==='Cruz'){const w=r*.42;g.rect(x-r*1.1,y-w/2,r*2.2,w);g.rect(x-w/2,y-r*1.1,w,r*2.2);}
  else g.arc(x,y,r,0,TAU);
  g.fill();}
/* draws one copy of the network on g (already transformed to layer space) */
function drawNet(g,L,P,t,alpha){
  const net=P.red.v,cnt=net.n.length/3;if(!cnt)return;
  const u=((t/S.dur)%1+1)%1,k=Math.min(W,H)/1080,env=envAt(t,'low'),react=pv(P,'reacc',t)*(env*1.6+BOOST),pos=netPos(net,P,t,react),n=net.n,e=net.e,E=e.length/2;
  const style=P.trazo.v,shape=P.forma.v,pal=P.paleta.v,stops=PALS[pal],c1=P.color.v,c2=P.color2.v,gros=Math.max(.3,pv(P,'grosor',t))*k*(1+react*.35),tam=pv(P,'tam',t)*k,mode=P.aparicion.v;
  const sAt=(x,y)=>x/W*.7+y/H*.5+u,colAt=(x,y)=>stops?palAt(stops,sAt(x,y)):c1,dotCol=(x,y)=>stops?palAt(stops,sAt(x,y)+.15):pal==='Dos colores'?c2:c1;
  /* how much of each edge shows: [from,to] fractions of its length, and its opacity */
  const b2=t*S.bpm/60*2,beat=Math.floor(b2),fl=Math.exp(-(b2-beat)*3);
  const vis=j=>{if(mode==='Se arma en el loop'){const pr=Math.min(1,u/.8)*E;return [0,clamp(pr-j),1];}
    if(mode==='Se arma y se desarma'){if(u<.45)return [0,clamp(u/.45*E-j),1];if(u>.7)return [clamp((u-.7)/.3*E-j),1,1];return [0,1,1];}
    if(mode==='Destellos')return hash3(j,beat,3)>.42?[0,1,.25+.75*fl]:[0,1,.12];return [0,1,1];};
  const nodeA=new Float32Array(cnt),deg=new Uint16Array(cnt),polys=new Array(E);
  g.save();g.globalAlpha=alpha;g.lineCap=style==='Circuito'?'square':'round';g.lineJoin=style==='Rayo'||style==='Circuito'?'miter':'round';
  /* plexus: faint lines between nearby nodes, recomputed every frame so they flicker as the nodes move */
  const px=pv(P,'plexo',t);
  if(px>0&&cnt<=700){const d=px*420*k,d2=d*d,buckets=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
    for(let i=0;i<cnt;i++)for(let j=i+1;j<cnt;j++){const dx=pos[j*2]-pos[i*2],dy=pos[j*2+1]-pos[i*2+1],q=dx*dx+dy*dy;if(q>=d2)continue;const b=Math.min(3,Math.floor(Math.sqrt(q)/d*4));buckets[b].moveTo(pos[i*2],pos[i*2+1]);buckets[b].lineTo(pos[j*2],pos[j*2+1]);}
    g.strokeStyle=stops?stops[1]:c1;g.lineWidth=Math.max(.6*k,gros*.3);g.setLineDash([]);
    buckets.forEach((pa,b)=>{g.globalAlpha=alpha*(.75-b*.17);g.stroke(pa);});g.globalAlpha=alpha;}
  /* edges */
  if(style==='Punteada')g.setLineDash([.01,gros*2.6]);
  else if(style==='Guiones'){g.setLineDash([gros*4,gros*3]);g.lineDashOffset=-u*gros*7*4;}
  for(let j=0;j<E;j++){const a=e[j*2],b=e[j*2+1];deg[a]++;deg[b]++;const [f0,f1,al]=vis(j);if(f1<=f0)continue;
    const ax=pos[a*2],ay=pos[a*2+1],bx=pos[b*2],by=pos[b*2+1],full=edgePoly(style,ax,ay,bx,by,j,t,k),p=polyCut(full,f0,f1);polys[j]=full;
    const reach=f1-f0;nodeA[a]=Math.max(nodeA[a],f0<=0?Math.min(1,reach*4):0);nodeA[b]=Math.max(nodeA[b],f1>=1?Math.min(1,(f1-.75)*4):0);
    if(p.length<4)continue;const w=gros*(.55+.45*(n[a*3+2]+n[b*3+2])/2);
    if(stops){const gr=g.createLinearGradient(ax,ay,bx,by);gr.addColorStop(0,colAt(ax,ay));gr.addColorStop(1,colAt(bx,by));g.strokeStyle=gr;}else g.strokeStyle=c1;
    g.globalAlpha=alpha*al;
    if(style==='Doble'){g.lineWidth=w*.55;strokePoly(g,offsetPoly(p,w*1.1));strokePoly(g,offsetPoly(p,-w*1.1));}
    else{g.lineWidth=w;strokePoly(g,p);}}
  g.setLineDash([]);g.globalAlpha=alpha;
  /* travellers: sparks that run along the edges, in whole laps so the loop closes */
  const tv=pv(P,'viajeros',t);
  if(tv>0){const m=tv<.34?1:tv<.67?2:3,r=(gros*.9+3*k)*(.6+tv*.8)*(1+react*.5);
    for(let j=0;j<E;j++){const p=polys[j];if(!p)continue;const [f0,f1,al]=vis(j);if(f1-f0<.999)continue;const cyc=1+(j%3),dir=j%2?1:-1;
      for(let q=0;q<m;q++){let f=((u*cyc*dir+hash3(j,q,11)+q/m)%1+1)%1;
        for(let s=0;s<4;s++){const ff=clamp(f-dir*s*.025),[x,y]=polyAt(p,ff);g.globalAlpha=alpha*al*(1-s*.24);g.fillStyle=stops?palAt(stops,sAt(x,y)+.3):c2;g.beginPath();g.arc(x,y,r*(1-s*.18),0,TAU);g.fill();}}}
    g.globalAlpha=alpha;}
  /* nodes */
  const fixed=mode==='Fija'||mode==='Destellos',iso=mode==='Se arma y se desarma'?(u<.45?u/.45:u>.7?1-(u-.7)/.3:1):Math.min(1,u/.8);
  for(let i=0;i<cnt;i++){const a=fixed?1:deg[i]?nodeA[i]:iso;if(a<=0)continue;const x=pos[i*2],y=pos[i*2+1],r=tam*.5*(.5+.5*n[i*3+2])*easeBack(a)*(1+react*.9);
    g.fillStyle=g.strokeStyle=dotCol(x,y);nodeShape(g,shape,x,y,r);}
  g.restore();}
let NA=null,NB=null;const nodeCanvas=(cv,w,h)=>{if(!cv)cv=document.createElement('canvas');if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);return cv;};
const SYMS={'No':1,'Espejo':2,'×3':3,'×4':4,'×6':6,'×8':8};
function nodesLayer(c,P,t,L){
  const live=NODEDRAW.on&&NODEDRAW.L===L;if(!P.red.v.n.length&&!live)return;
  const T=c.getTransform(),dw=c.canvas.width,dh=c.canvas.height,dk=T.a;NA=nodeCanvas(NA,dw,dh);const a=NA.getContext('2d');
  const ox=W/2+pv(P,'x',t)*W/2,oy=H/2+pv(P,'y',t)*H/2,rot=pv(P,'rot',t)*Math.PI/180,es=pv(P,'esc',t);
  a.setTransform(T);a.translate(ox,oy);a.rotate(rot);a.scale(es,es);a.translate(-W/2,-H/2);
  const cp=Math.round(clamp(pv(P,'copias',t),0,8));
  for(let ci=cp;ci>=0;ci--){a.save();if(ci){const s=1+ci*.06;a.translate(W/2,H/2);a.rotate(ci*.035);a.scale(s,s);a.translate(-W/2,-H/2);}
    drawNet(a,L,P,t-ci*S.dur*.02,ci?.6*(1-ci/(cp+1)):1);a.restore();}
  if(live&&NODEDRAW.raw.length>=4){const k=Math.min(W,H)/1080;a.save();a.strokeStyle=P.color.v;a.globalAlpha=.8;a.lineWidth=2*k;a.setLineDash([6*k,6*k]);a.lineCap='round';
    a.beginPath();const r=NODEDRAW.raw;a.moveTo(r[0]*W,r[1]*H);for(let i=3;i<r.length;i+=3)a.lineTo(r[i]*W,r[i+1]*H);a.stroke();a.restore();}
  /* symmetry: stamp the drawing turned (or mirrored) around the layer's center */
  let src=NA;const ns=SYMS[P.simetria.v]||1;
  if(ns>1){NB=nodeCanvas(NB,dw,dh);const b=NB.getContext('2d'),cx=ox*dk,cy=oy*dk;
    for(let s=0;s<ns;s++){b.setTransform(1,0,0,1,0,0);b.translate(cx,cy);if(P.simetria.v==='Espejo'){if(s)b.scale(-1,1);}else b.rotate(s*TAU/ns);b.translate(-cx,-cy);b.drawImage(NA,0,0);}src=NB;}
  /* neon glow */
  const neon=pv(P,'neon',t),react=pv(P,'reacc',t)*(envAt(t,'low')*1.6+BOOST);
  c.save();c.setTransform(1,0,0,1,0,0);
  if(neon>0){c.shadowColor=PALS[P.paleta.v]?PALS[P.paleta.v][2]:P.paleta.v==='Dos colores'?P.color2.v:P.color.v;c.shadowBlur=neon*34*dk*(1+react*.6);c.drawImage(src,0,0);
    if(neon>.45){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,(neon-.45)*1.6);c.shadowBlur=neon*70*dk;c.drawImage(src,0,0);}}
  else c.drawImage(src,0,0);
  c.restore();}
/* --- drawing networks with the pen on the monitor --- */
const NODEDRAW={on:false,L:null,raw:[],ptr:null,mode:'',start:-1,drag:-1};
const NTOOL={mode:'trazar',chain:null};
try{const m=localStorage.getItem('xekuoia-nodos');if(['trazar','mover','borrar'].includes(m))NTOOL.mode=m;}catch(e){}
const NHIST=new WeakMap();
const nodeTarget=()=>{const L=selLayer();return !OUT&&L&&L.type==='nodos'&&L.vis?L:null;};
/* every edit works on a fresh copy, so undo keeps the old one and scenes are never touched */
function netEdit(L){const h=NHIST.get(L)||[];h.push(L.p.red.v);if(h.length>60)h.shift();NHIST.set(L,h);const v=L.p.red.v;L.p.red.v={n:v.n.slice(),e:v.e.slice()};return L.p.red.v;}
function netUndo(L){const h=NHIST.get(L);if(!h||!h.length)return false;L.p.red.v=h.pop();NTOOL.chain=null;nodeRing();buildLayers();if(selLayer()===L)buildInsp();custom();refresh();return true;}
function nearestNode(net,q,cw,ch,maxPx,skip=-1){let best=-1,bd=Infinity;const n=net.n;for(let i=0;i<n.length/3;i++){if(i===skip)continue;const d=Math.hypot((n[i*3]-q.x)*cw,(n[i*3+1]-q.y)*ch)*q.sc;if(d<bd){bd=d;best=i;}}return bd<=maxPx?best:-1;}
const addEdge=(net,a,b)=>{if(a<0||b<0||a===b||net.e.length>=EDGE_MAX*2)return;for(let i=0;i<net.e.length;i+=2)if((net.e[i]===a&&net.e[i+1]===b)||(net.e[i]===b&&net.e[i+1]===a))return;net.e.push(a,b);};
const addNode=(net,x,y,w)=>{if(net.n.length>=NODE_MAX*3)return -1;net.n.push(+x.toFixed(5),+y.toFixed(5),+clamp(w,0,1).toFixed(2));return net.n.length/3-1;};
function removeNodes(net,dead){if(!dead.size)return;const map=new Int32Array(net.n.length/3),n=[];let k=0;
  for(let i=0;i<map.length;i++){if(dead.has(i)){map[i]=-1;continue;}map[i]=k++;n.push(net.n[i*3],net.n[i*3+1],net.n[i*3+2]);}
  const e=[];for(let i=0;i<net.e.length;i+=2){const a=map[net.e[i]],b=map[net.e[i+1]];if(a>=0&&b>=0)e.push(a,b);}net.n=n;net.e=e;}
/* Ramer-Douglas-Peucker: keeps the corners of a hand-drawn line, in canvas pixels */
function simplify(raw,cw,ch,eps){const pts=[];for(let i=0;i<raw.length;i+=3)pts.push([raw[i]*cw,raw[i+1]*ch,raw[i+2]]);if(pts.length<3)return pts;
  const keep=new Uint8Array(pts.length);keep[0]=keep[pts.length-1]=1;const st=[[0,pts.length-1]];
  while(st.length){const [a,b]=st.pop();const A=pts[a],B=pts[b],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1;let md=0,mi=-1;
    for(let i=a+1;i<b;i++){const d=Math.abs((pts[i][0]-A[0])*dy-(pts[i][1]-A[1])*dx)/l;if(d>md){md=d;mi=i;}}if(md>eps&&mi>0){keep[mi]=1;st.push([a,mi],[mi,b]);}}
  return pts.filter((p,i)=>keep[i]);}
function randomNet(L){const net=netEdit(L);net.n=[];net.e=[];const ar=W/H,cnt=26+Math.floor(Math.random()*14),sx=ar>1?.62/ar:.62,sy=ar>1?.62:.62*ar;
  for(let i=0;i<cnt;i++){const a=Math.random()*TAU,r=Math.sqrt(Math.random());addNode(net,.5+Math.cos(a)*r*sx,.5+Math.sin(a)*r*sy,.3+Math.random()*.7);}
  for(let i=0;i<cnt;i++){const d=[];for(let j=0;j<cnt;j++)if(j!==i)d.push([Math.hypot((net.n[i*3]-net.n[j*3])*W,(net.n[i*3+1]-net.n[j*3+1])*H),j]);d.sort((p,q)=>p[0]-q[0]);addEdge(net,i,d[0][1]);if(Math.random()<.6)addEdge(net,i,d[1][1]);}
  NTOOL.chain=null;nodeRing();buildLayers();buildInsp();custom();refresh();}
/* a ring on the monitor marks the node the next tap connects from */
function fromLayer(x,y,L){const cv=$('#out'),r=cv.getBoundingClientRect(),cw=cv.width,ch=cv.height,sc=Math.min(r.width/cw,r.height/ch),t=S.t,P=L.p,a=pv(P,'rot',t)*Math.PI/180,es=pv(P,'esc',t)||1;
  const X=(x*cw-cw/2)*es,Y=(y*ch-ch/2)*es,rx=X*Math.cos(a)-Y*Math.sin(a)+cw/2+pv(P,'x',t)*cw/2,ry=X*Math.sin(a)+Y*Math.cos(a)+ch/2+pv(P,'y',t)*ch/2;
  const m=$('#monitor').getBoundingClientRect();return {x:r.left-m.left+(r.width-cw*sc)/2+rx*sc,y:r.top-m.top+(r.height-ch*sc)/2+ry*sc};}
function nodeRing(){let el=$('#nodeRing');if(OUT)return;if(!el){el=document.createElement('div');el.id='nodeRing';el.setAttribute('aria-hidden','true');$('#monitor').append(el);}
  const L=nodeTarget(),ch=NTOOL.chain;if(!L||!ch||ch.L!==L||ch.i<0||ch.i>=L.p.red.v.n.length/3||S.playing){el.classList.remove('show');return;}
  const n=L.p.red.v.n,p=fromLayer(n[ch.i*3],n[ch.i*3+1],L);el.style.transform=`translate(${p.x-11}px,${p.y-11}px)`;el.classList.add('show');}
if(!OUT){const cv=$('#out');
  cv.addEventListener('pointerdown',e=>{const L=nodeTarget();if(!L||(e.button!==0&&e.button!==5))return;e.preventDefault();cv.setPointerCapture(e.pointerId);
    const q=toLayer(e,L),eraser=e.button===5||!!(e.buttons&32),mode=eraser?'borrar':NTOOL.mode,net=L.p.red.v;
    Object.assign(NODEDRAW,{on:true,L,ptr:e.pointerId,mode,raw:[q.x,q.y,pressureOf(e)],start:nearestNode(net,q,cv.width,cv.height,18),drag:-1,edited:false,sx:e.clientX,sy:e.clientY});
    if(mode==='mover'){const i=nearestNode(net,q,cv.width,cv.height,26);if(i>=0){netEdit(L);NODEDRAW.drag=i;}}
    if(mode==='borrar'){const i=nearestNode(net,q,cv.width,cv.height,20);if(i>=0){const v=netEdit(L);removeNodes(v,new Set([i]));NODEDRAW.edited=true;NTOOL.chain=null;nodeRing();}}
    refresh();});
  cv.addEventListener('pointermove',e=>{if(!NODEDRAW.on||e.pointerId!==NODEDRAW.ptr)return;const L=NODEDRAW.L,cw=cv.width,ch=cv.height;
    for(const ev of (e.getCoalescedEvents?.()||[e])){const q=toLayer(ev,L),r=NODEDRAW.raw;
      if(NODEDRAW.mode==='trazar'){const dx=(q.x-r[r.length-3])*cw*q.sc,dy=(q.y-r[r.length-2])*ch*q.sc;if(dx*dx+dy*dy<4)continue;if(r.length<9000)r.push(+q.x.toFixed(5),+q.y.toFixed(5),+pressureOf(ev).toFixed(2));}
      else if(NODEDRAW.mode==='mover'&&NODEDRAW.drag>=0){const n=L.p.red.v.n,i=NODEDRAW.drag;n[i*3]=+clamp(q.x,-1,2).toFixed(5);n[i*3+1]=+clamp(q.y,-1,2).toFixed(5);NODEDRAW.edited=true;}
      else if(NODEDRAW.mode==='borrar'){const net=L.p.red.v,i=nearestNode(net,q,cw,ch,20);if(i>=0){if(!NODEDRAW.edited){netEdit(L);NODEDRAW.edited=true;}removeNodes(L.p.red.v,new Set([i]));}}}
    nodeRing();if(!S.playing)refresh();});
  const end=e=>{if(!NODEDRAW.on||e.pointerId!==NODEDRAW.ptr)return;const L=NODEDRAW.L,mode=NODEDRAW.mode,raw=NODEDRAW.raw,cw=cv.width,ch=cv.height;NODEDRAW.on=false;
    if(mode==='trazar'){const q=toLayer(e,L),moved=Math.hypot(e.clientX-NODEDRAW.sx,e.clientY-NODEDRAW.sy);
      if(moved<7||raw.length<6){/* a tap: a new node, or chain from an existing one */
        const hit=nearestNode(L.p.red.v,q,cw,ch,18),ch0=NTOOL.chain&&NTOOL.chain.L===L?NTOOL.chain.i:-1;
        if(hit>=0&&hit===ch0)NTOOL.chain=null;
        else if(hit>=0){if(ch0>=0){const v=netEdit(L);addEdge(v,ch0,hit);}NTOOL.chain={L,i:hit};}
        else{const v=netEdit(L),i=addNode(v,clamp(q.x,-1,2),clamp(q.y,-1,2),raw[2]);if(i>=0){if(ch0>=0)addEdge(v,ch0,i);NTOOL.chain={L,i};}}}
      else{/* a line: its corners become nodes, joined in order; the ends snap to nodes that are already there */
        const sc=q.sc||1,pts=simplify(raw,cw,ch,Math.max(3,9/sc)),v=netEdit(L);let prev=NODEDRAW.start;
        pts.forEach((p,i)=>{let id=-1;const last=i===pts.length-1;
          if(i===0&&prev>=0)return;
          if(last){id=nearestNode(v,{x:p[0]/cw,y:p[1]/ch,sc},cw,ch,18,prev);}
          if(id<0)id=addNode(v,clamp(p[0]/cw,-1,2),clamp(p[1]/ch,-1,2),p[2]);
          if(prev>=0)addEdge(v,prev,id);prev=id;});
        NTOOL.chain=prev>=0?{L,i:prev}:null;}}
    NODEDRAW.raw=[];nodeRing();buildLayers();if(selLayer()===L)buildInsp();custom();refresh();};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  document.addEventListener('keydown',e=>{const L=nodeTarget();if(!L||e.target.closest('input,textarea'))return;
    if(e.key==='Escape'&&NTOOL.chain){NTOOL.chain=null;nodeRing();return;}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();netUndo(L);}});
  addEventListener('resize',nodeRing);}
const NMODES=[['trazar','Trazar'],['mover','Mover nodos'],['borrar','Borrar nodos']];
function nodeToolsHTML(L){const v=L.p.red.v,nn=v.n.length/3,ne=v.e.length/2,h=NHIST.get(L);
  return `<div class="fld dtools" data-ntools="1" style="flex-basis:100%"><span>Herramienta</span>
    <div class="opts">${NMODES.map(([k,nm])=>`<button data-nmode="${k}" aria-pressed="${NTOOL.mode===k}">${esc(nm)}</button>`).join('')}</div>
    <div class="acts2"><button class="btn" data-nrand="1">Red al azar</button><button class="btn" data-nundo="1"${h&&h.length?'':' disabled'}>Deshacer</button><button class="btn" data-nclear="1"${nn?'':' disabled'}>Borrar todo</button></div>
    <p class="note" style="margin:0">${nn?`<span>${nn} ${nn===1?'nodo':'nodos'} y ${ne} ${ne===1?'línea':'líneas'}.</span> `:''}Trazá una línea sobre el monitor y sus esquinas se vuelven nodos. Tocá para sumar nodos uno a uno, encadenados; tocá el último otra vez o apretá <kbd>Esc</kbd> para cortar la cadena. Con tableta, la presión cambia el tamaño del nodo y la punta de atrás borra. <kbd>Ctrl</kbd> <kbd>Z</kbd> deshace.</p></div>`;}
if(!OUT){const insp=$('#insp');
  insp.addEventListener('click',e=>{const box=e.target.closest('[data-ntools]');if(!box)return;e.stopImmediatePropagation();const L=selLayer();if(L.type!=='nodos')return;
    const b=e.target.closest('[data-nmode]');if(b){NTOOL.mode=b.dataset.nmode;try{localStorage.setItem('xekuoia-nodos',NTOOL.mode);}catch(err){}buildInsp();return;}
    if(e.target.closest('[data-nrand]')){randomNet(L);return;}
    if(e.target.closest('[data-nundo]')){netUndo(L);return;}
    if(e.target.closest('[data-nclear]')){const v=netEdit(L);v.n=[];v.e=[];NTOOL.chain=null;nodeRing();buildLayers();buildInsp();custom();refresh();
      toast('Red borrada.',{label:'Deshacer',fn:()=>netUndo(L)});}},true);}
/* move, turn and push 3D objects by dragging them on the monitor */
const moveTarget=()=>{const L=selLayer();return !OUT&&L&&L.type==='modelo'&&L.vis&&BIN.some(b=>b.id===L.p.clip.v)?L:null;};
const MV={on:false};
if(!OUT){const cv=$('#out'),kn=(L,k,v)=>{const c=ctrl('modelo',k);L.p[k].v=+clamp(v,c[3],c[4]).toFixed(3);},wrap=v=>((v%360)+360)%360;
  cv.addEventListener('pointerdown',e=>{if(drawTarget())return;const L=moveTarget();if(!L||e.button!==0)return;e.preventDefault();cv.setPointerCapture(e.pointerId);
    Object.assign(MV,{on:true,L,id:e.pointerId,x:e.clientX,y:e.clientY});document.body.classList.add('moving');});
  cv.addEventListener('pointermove',e=>{if(!MV.on||e.pointerId!==MV.id)return;const r=cv.getBoundingClientRect(),sc=Math.min(r.width/cv.width,r.height/cv.height),dx=(e.clientX-MV.x)/sc,dy=(e.clientY-MV.y)/sc,L=MV.L;MV.x=e.clientX;MV.y=e.clientY;
    if(e.shiftKey){L.p.ry.v=Math.round(wrap(L.p.ry.v+dx*.4));L.p.rx.v=Math.round(wrap(L.p.rx.v+dy*.4));}
    else if(e.altKey)L.p.rz.v=Math.round(wrap(L.p.rz.v+dx*.4));
    else{kn(L,'x',L.p.x.v+dx/(cv.width/2));kn(L,'y',L.p.y.v+dy/(cv.height/2));}
    if(!S.playing)refresh();});
  const end=e=>{if(!MV.on||e.pointerId!==MV.id)return;MV.on=false;document.body.classList.remove('moving');buildInsp();custom();refresh();};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  let wheelT;cv.addEventListener('wheel',e=>{const L=moveTarget();if(!L||drawTarget())return;e.preventDefault();kn(L,'z',L.p.z.v-e.deltaY*.0015);if(!S.playing)refresh();clearTimeout(wheelT);wheelT=setTimeout(()=>{buildInsp();custom();},250);},{passive:false});}
function undoStroke(L){L.p.trazos.v.pop();DRAWING.ver++;buildLayers();custom();refresh();}
function drawToolsHTML(L){const n=L.p.trazos.v.length;
  return `<div class="fld dtools" data-dtools="1" style="flex-basis:100%"><span>Pincel</span>
    <div class="opts">${BRUSHES.map(([k,nm])=>`<button data-brush="${k}" aria-pressed="${TOOL.brush===k}">${esc(nm)}</button>`).join('')}</div>
    <div class="dcol"><label class="sw" style="--c:${esc(TOOL.color)}"><input type="color" data-tcolor="1" value="${esc(TOOL.color)}"><i></i>Color</label>
      <div class="dsws">${TOOL.recent.map(c=>`<button class="dsw" data-swatch="${esc(c)}" style="--c:${esc(c)}" aria-label="Usar el color ${esc(c)}" aria-pressed="${c===TOOL.color}"></button>`).join('')}</div></div>
    <div class="pr"><span>Tamaño</span><input type="range" data-tsize="1" min="1" max="200" step="1" value="${TOOL.size}" aria-label="Tamaño del pincel"><output>${TOOL.size}</output></div>
    <div class="pr"><span>Opacidad</span><input type="range" data-talpha="1" min="0.05" max="1" step="0.05" value="${TOOL.alpha}" aria-label="Opacidad del pincel"><output>${Math.round(TOOL.alpha*100)} %</output></div>
    <div class="acts2"><button class="btn" data-dundo="1"${n?'':' disabled'}>Deshacer trazo</button><button class="btn" data-dclear="1"${n?'':' disabled'}>Borrar todo</button></div>
    <p class="note" style="margin:0">Dibujá directo sobre el monitor. Con una tableta, la presión del lápiz cambia el grosor y la punta de atrás borra. <kbd>Ctrl</kbd> <kbd>Z</kbd> deshace.</p></div>`;}
if(!OUT){const insp=$('#insp');
  insp.addEventListener('click',e=>{const box=e.target.closest('[data-dtools]');if(!box)return;e.stopImmediatePropagation();const L=selLayer();if(L.type!=='dibujo')return;
    const b=e.target.closest('[data-brush]');if(b){TOOL.brush=b.dataset.brush;saveTool();buildInsp();return;}
    const sw=e.target.closest('[data-swatch]');if(sw){TOOL.color=sw.dataset.swatch;saveTool();buildInsp();return;}
    if(e.target.closest('[data-dundo]')){undoStroke(L);buildInsp();return;}
    if(e.target.closest('[data-dclear]')){const prev=L.p.trazos.v;L.p.trazos.v=[];DRAWING.ver++;buildLayers();buildInsp();custom();refresh();
      toast('Dibujo borrado.',{label:'Deshacer',fn:()=>{L.p.trazos.v=prev;DRAWING.ver++;buildLayers();if(selLayer()===L)buildInsp();custom();refresh();}});}},true);
  insp.addEventListener('input',e=>{if(!e.target.closest('[data-dtools]'))return;e.stopImmediatePropagation();const t=e.target;
    if(t.matches('[data-tcolor]')){TOOL.color=t.value;t.closest('.sw').style.setProperty('--c',t.value);saveTool();}
    else if(t.matches('[data-tsize]')){TOOL.size=+t.value;t.nextElementSibling.textContent=t.value;saveTool();}
    else if(t.matches('[data-talpha]')){TOOL.alpha=+t.value;t.nextElementSibling.textContent=Math.round(TOOL.alpha*100)+' %';saveTool();}},true);
  insp.addEventListener('change',e=>{if(!e.target.matches('[data-tcolor]'))return;e.stopImmediatePropagation();const c=e.target.value;TOOL.recent=[c,...TOOL.recent.filter(x=>x!==c)].slice(0,8);saveTool();buildInsp();},true);}

if(!OUT){$('#modelIn').addEventListener('change',e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)addFiles(fs);});}

/* ================= helpers for the live layers (ink) ================= */
const mkCv=()=>document.createElement('canvas');
const sizeCv=(cv,w,h)=>{w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}else cv.getContext('2d').clearRect(0,0,w,h);return cv.getContext('2d');};
function clipSize(it){const el=it.el;return it.kind==='video'?[el.videoWidth,el.videoHeight]:[el.naturalWidth,el.naturalHeight];}
function outRect(){const cv=$('#out'),r=cv.getBoundingClientRect(),sc=Math.min(r.width/cv.width,r.height/cv.height),w=cv.width*sc,h=cv.height*sc;return {left:r.left+(r.width-w)/2,top:r.top+(r.height-h)/2,width:w,height:h};}
function cleanPin(v,def){if(!Array.isArray(v)||v.length!==8)return def;const o=v.map(Number);return o.every(Number.isFinite)?o.map(n=>clamp(n,-1,2)):def;}
/* the simulations step with the real time between frames, and with a fixed step while exporting */
function simDt(st){const now=performance.now();let dt=SIMFIX?1/FPS:(now-(st.last||now))/1000;st.last=now;return clamp(dt,0,1/15);}
let SIMFIX=false;
function layerAdded(L){liveKick();}
function mediaGalFocus(){const g=document.querySelector('#insp .mgal');if(!g)return;g.scrollIntoView({block:'nearest',behavior:'smooth'});}
/* Capas nuevas entran abajo para no tapar lo que se ve en vivo: un Fondo va al fondo de todo;
   el resto, justo arriba de los fondos de base (o arriba de la primera capa). Se marcan en la lista
   y el aviso ofrece subirlas arriba de todo. */
let JUST=new Set(),justT=0;
function newAt(type){if(type==='fondo'||!S.layers.length)return 0;let i=0;while(i<S.layers.length&&S.layers[i].type==='fondo')i++;return Math.max(1,i);}
function placeNew(Ls){let at=newAt(Ls[0].type);for(const L of Ls)S.layers.splice(at++,0,L);S.selL=Ls[Ls.length-1].id;
  JUST=new Set(Ls.map(L=>L.id));clearTimeout(justT);justT=setTimeout(()=>{JUST=new Set();$('#llist')?.querySelectorAll('.lrow.nueva').forEach(r=>r.classList.remove('nueva'));},2400);
  requestAnimationFrame(()=>$('#llist .lrow.nueva')?.scrollIntoView({block:'nearest',behavior:'smooth'}));}
function newToast(Ls,msg){const top=S.layers[S.layers.length-1]===Ls[Ls.length-1];
  if(top){toast(msg||'Capa nueva.');return;}
  toast(msg||'Capa nueva abajo, para no tapar lo que se ve.',{label:'Subir arriba de todo',fn:()=>{for(const L of Ls)if(S.layers.includes(L))moveLayer(L.id,S.layers.length-1);}});}

/* ================= aux WebGL: ink (stable fluids) and Trama textures ================= */
let AUX=null;
function aux(){if(AUX!==null)return AUX||null;const cv=mkCv();const g=cv.getContext('webgl2',{premultipliedAlpha:true,alpha:true,preserveDrawingBuffer:true,antialias:false});
  if(!g||!g.getExtension('EXT_color_buffer_float')){AUX=false;return null;}g.getExtension('OES_texture_float_linear');
  const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  AUX={g,cv,progs:{}};return AUX;}
function auxProg(name,fs){const A=AUX,g=A.g;if(A.progs[name])return A.progs[name];const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(name,g.getShaderInfoLog(x));return x;};
  const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,'#version 300 es\nprecision highp float; in vec2 uv; out vec4 o;\n'+fs));g.bindAttribLocation(p,0,'p');g.linkProgram(p);
  const u={};const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);u[a.name]=g.getUniformLocation(p,a.name);}return A.progs[name]={p,u};}
function auxTarget(w,h,lin=true){const g=AUX.g,tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);
  const f=lin?g.LINEAR:g.NEAREST;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,f);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,tex,0);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);return {tex,fb,w,h};}
const auxDbl=(w,h,lin)=>{const a=auxTarget(w,h,lin),b=auxTarget(w,h,lin);return {r:a,w:b,swap(){const t=this.r;this.r=this.w;this.w=t;}};};
function auxFree(o){const g=AUX&&AUX.g;if(!g||!o)return;for(const t of [o.r,o.w,o].filter(x=>x&&x.tex)){g.deleteTexture(t.tex);g.deleteFramebuffer(t.fb);}}
function auxRun(pr,target,uni,tex){const g=AUX.g;g.useProgram(pr.p);let unit=0;
  for(const k in tex){g.activeTexture(g.TEXTURE0+unit);g.bindTexture(g.TEXTURE_2D,tex[k]);g.uniform1i(pr.u[k],unit++);}
  for(const k in uni){const v=uni[k],l=pr.u[k];if(l==null)continue;if(typeof v==='number')g.uniform1f(l,v);else if(v.length===2)g.uniform2fv(l,v);else if(v.length===3)g.uniform3fv(l,v);else if(v.length===9)g.uniformMatrix3fv(l,false,v);else g.uniform4fv(l,v);}
  if(target){g.bindFramebuffer(g.FRAMEBUFFER,target.fb);g.viewport(0,0,target.w,target.h);}else{g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,AUX.cv.width,AUX.cv.height);}
  g.drawArrays(g.TRIANGLES,0,3);}
function auxUpload(src,tex){const g=AUX.g;tex=tex||g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return tex;}
function auxShow(c,pr,uni,tex){const A=AUX;if(A.cv.width!==comp.width||A.cv.height!==comp.height){A.cv.width=comp.width;A.cv.height=comp.height;}
  A.g.clearColor(0,0,0,0);A.g.bindFramebuffer(A.g.FRAMEBUFFER,null);A.g.clear(A.g.COLOR_BUFFER_BIT);auxRun(pr,null,uni,tex);
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(A.cv,0,0);c.restore();}
const AUXST=new Map();
function auxSweep(){for(const [id,st] of AUXST)if(!S.layers.some(l=>l.id===id)){for(const k in st)if(st[k]&&(st[k].tex||st[k].r))auxFree(st[k]);AUXST.delete(id);}}
function auxState(L,w,h,make){let st=AUXST.get(L.id);if(st&&(st.w!==w||st.h!==h)){for(const k in st)if(st[k]&&st[k].tex||st[k]&&st[k].r)auxFree(st[k]);st=null;}if(!st){st={w,h,...make()};AUXST.set(L.id,st);}return st;}
const noAux=c=>{if(!noAux.said&&!OUT){noAux.said=1;toast('Este navegador no puede calcular la tinta. Usá Chrome o Edge en la compu.');}};

/* --- Forma de luz: a glowing sphere, traced per pixel; its light spills over the whole frame. Every motion closes with the loop --- */
const ORBE_LIB=`uniform vec2 half2,ctr,ph; uniform float R,I,halo,ray,mov,rain,hue,spin; uniform vec3 col;
 float h3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
 float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0,1);
   return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z); }
 float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*n3(p); p=p*2.03+17.1; a*=.5; } return s/.9375; }
 vec3 wheel(float h){ vec3 c=clamp(abs(fract(h+vec3(0.,2./3.,1./3.))*6.-3.)-1.,0.,1.); return c*c*(3.-2.*c)*.95+.05; }`;
const ORBE_FS=ORBE_LIB+`
 void main(){ vec2 p=(uv*2.-1.)*half2-ctr; float d=length(p),r=d/R; vec2 dir=p/max(d,1e-4);
   vec3 tint=mix(col,wheel(hue+atan(p.y,p.x)/6.2831853+r*.12-spin),rain),flow=vec3(ph*1.1,ph.x*.6)*mov;
   float out1=max(r-1.,0.),px=fwidth(r),disc=1.-smoothstep(1.-px,1.+px,r);
   /* around it: a tight glow, a wide one that fades to nothing, and threads of light */
   float g=halo*(4.2*exp(-out1*7.)+1.5*exp(-out1*1.9)+.42*exp(-out1*.55));
   float w=fbm(vec3(dir*2.2,r*.7)+flow),th=1.-abs(2.*n3(vec3(dir*(5.+3.*w),r*.55+w*2.)+flow*1.4)-1.);
   g+=ray*(2.2*pow(th,9.)+.5*pow(th,3.))*exp(-out1*(2.6-1.3*ray));
   vec3 L=tint*g*I;
   if(disc>0.){ float z=sqrt(max(0.,1.-r*r)),a=mov*.9*ph.y; vec3 n=vec3(p/R,z); n.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*n.xz;
     float f=fbm(n*2.6+flow),v=1.-abs(2.*fbm(n*4.2+f*1.5-flow)-1.),heat=(.35+1.3*f)*(.55+.9*v*v);
     vec3 tb=mix(tint,vec3(.8),rain*.92*smoothstep(.45,.95,z)),B=tb*(1.1+4.2*z)*heat*I+vec3(1.,.93,.8)*(2.6*pow(z,1.4)*heat*I*I)*(1.-.8*rain);
     L=mix(L,B+L*.35,disc); }
   vec3 c=1.-exp(-L); c+=(h3(vec3(gl_FragCoord.xy,1.))-.5)/255.*step(.002,max(c.r,max(c.g,c.b))); c=clamp(c,0.,1.);
   float al=max(max(c.r,max(c.g,c.b)),disc*smoothstep(0.,.3,I)); o=vec4(c,al); }`;
/* the other forms are distance fields, one small program each. sd() is the form, in units where it is about 1 in radius */
const ORBE_SD={
 'Círculo':'return length(vec2(length(p.xy)-.95,p.z))-.06;',
 'Toro':'return length(vec2(length(p.xy)-.74,p.z))-.27;',
 /* a flat lemniscate: the four quarters are alike, so one is enough */
 'Infinito':'vec3 q=vec3(abs(p.xy),p.z); float d=9.; vec2 a=vec2(1.25,0.); for(int i=1;i<=16;i++){ float t=1.5707963*float(i)/16.,s=sin(t),c=cos(t); vec2 b=1.25*vec2(c,1.15*s*c)/(1.+s*s),e=b-a,w=q.xy-a; d=min(d,length(vec3(w-e*clamp(dot(w,e)/dot(e,e),0.,1.),q.z))); a=b; } return d-.085;',
 'Triángulo':'vec2 q=vec2(abs(p.x),p.y+.12); const vec2 n=vec2(.8660254,.5); vec2 a=vec2(0.,1.),b=vec2(.8660254,-.5),e=b-a,w=q-a; float d=length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.)); d=min(d,length(vec2(max(q.x-b.x,0.),q.y-b.y))); return length(vec2(d,p.z))-.07;',
 'Prisma':'vec3 q=abs(p); return max(q.z-.62,max(q.x*.8660254+p.y*.5,-p.y)-.42)-.03;',
 'Cristal':'float a=atan(p.z,p.x),k=6.2831853/6.; a=mod(a+k*.5,k)-k*.5; float x=length(p.xz)*cos(a); return max(x-.5,dot(vec2(x,abs(p.y)),vec2(.8,.6))-.72)-.02;',
 'Estrella':'const vec2 k1=vec2(.809016994,-.587785252),k2=vec2(-.809016994,-.587785252); vec2 q=p.xy; q.x=abs(q.x); q-=2.*max(dot(k1,q),0.)*k1; q-=2.*max(dot(k2,q),0.)*k2; q.x=abs(q.x); q.y-=.98; vec2 ba=.46*vec2(-k1.y,k1.x)-vec2(0.,1.); float h=clamp(dot(q,ba)/dot(ba,ba),0.,.98); float d=length(q-ba*h)*sign(q.y*ba.x-q.x*ba.y); vec2 w=vec2(d,abs(p.z)-.16); return min(max(w.x,w.y),0.)+length(max(w,0.))-.05;'};
/* at rest: tilt in X and Y, and how much each one sways with Movimiento */
const ORBE_POSE={'Círculo':[0,0,.35,.5],'Toro':[-.75,.35,.35,.7],'Infinito':[0,0,.3,.55],'Triángulo':[0,0,.25,.6],'Prisma':[.45,.65,.3,.9],'Cristal':[.25,.3,.2,1.2],'Estrella':[.1,.25,.25,.7]};
const orbeFS=f=>ORBE_LIB+`
 uniform mat3 rot;
 float sd(vec3 p){ ${ORBE_SD[f]} }
 void main(){ vec2 p=((uv*2.-1.)*half2-ctr)/R; float px=fwidth(p.x);
   vec3 ro=rot*vec3(0.,0.,6.),rd=rot*normalize(vec3(p,-6.));
   /* march, remembering the closest pass; then settle on the exact closest point, so the halo has no steps */
   float t=max(3.5,length(p)-2.),tm=t,dm=1e3,end=8.5+length(p); for(int i=0;i<48;i++){ float d=sd(ro+rd*t); if(d<dm){ dm=d; tm=t; } if(d<.0015||t>end)break; t+=d*.9; }
   if(dm>.0015)for(int i=0;i<5;i++){ float a=sd(ro+rd*(tm-.01)),b=sd(ro+rd*(tm+.01)),d=(a+b)*.5; if(d<dm)dm=d; tm-=clamp((b-a)*50.,-1.,1.)*max(d,.004)*.9; }
   vec3 q=ro+rd*tm,n=vec3(0.); for(int i=0;i<4;i++){ vec3 e=vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))*2.-1.; n+=e*sd(q+e*.004); } n=normalize(n+1e-6);
   dm=max(dm,0.); vec3 sp=q-n*dm; float out1=dm*1.55,disc=1.-smoothstep(px*.25,px*1.5+.0015,dm),z=clamp(-dot(n,rd),0.,1.);
   vec3 tint=mix(col,wheel(hue+atan(p.y,p.x)/6.2831853+length(p)*.18-spin),rain),flow=vec3(ph*1.1,ph.x*.6)*mov;
   float g=halo*(3.*exp(-out1*7.)+1.2*exp(-out1*1.9)+.42*exp(-out1*.55)),r=length(p)*1.5; vec2 dir=p/max(length(p),1e-4); float w=fbm(vec3(dir*2.2,r*.7)+flow),th=1.-abs(2.*n3(vec3(dir*(5.+3.*w),r*.55+w*2.)+flow*1.4)-1.);
   g+=ray*(2.2*pow(th,9.)+.5*pow(th,3.))*exp(-out1*(2.6-1.3*ray));
   vec3 L=tint*g*I;
   if(disc>0.){ float f=fbm(sp*3.+flow),v=1.-abs(2.*fbm(sp*4.8+f*1.5-flow)-1.),heat=(.35+1.3*f)*(.55+.9*v*v);
     vec3 tb=mix(tint,vec3(.8),rain*.3*smoothstep(.6,1.,z)),B=tb*(1.1+4.2*z)*heat*I+vec3(1.,.93,.8)*(2.2*pow(z,1.4)*heat*I*I)*(1.-.8*rain);
     L=mix(L,B+L*.35,disc); }
   vec3 c=1.-exp(-L); c+=(h3(vec3(gl_FragCoord.xy,1.))-.5)/255.*step(.002,max(c.r,max(c.g,c.b))); c=clamp(c,0.,1.);
   float al=max(max(c.r,max(c.g,c.b)),disc*smoothstep(0.,.3,I)); o=vec4(c,al); }`;
const rgbHsv=c=>{const m=Math.max(...c),d=m-Math.min(...c),h=!d?0:m===c[0]?((c[1]-c[2])/d+6)%6:m===c[1]?(c[2]-c[0])/d+2:(c[0]-c[1])/d+4;return [h/6,m?d/m:0,m];};
const hsvRgb=(h,s,v)=>[5,3,1].map(n=>{const k=(n+h*6)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1));});
const ORBST=new Map(),ORBK=['int','tono','esc','halo','rayos','mov','x','y','rx','ry'];
function orbeLayer(c,P,t,L){
  if(!aux()){noAux();return;}
  /* knobs glide a little (a MIDI knob only has 127 steps); the sound comes in fast and leaves slowly, so it breathes instead of flickering */
  for(const id of ORBST.keys())if(id!==L.id&&!layerById(id))ORBST.delete(id);
  let st=ORBST.get(L.id);if(!st)ORBST.set(L.id,st={v:null,au:null,last:0});
  const dt=simDt(st),go=S.playing||OUT||AUD.mode==='live',raw=ORBK.map(k=>pv(P,k,t)),re=pv(P,'reacc',t),now=['low','mid','high'].map(b=>clamp(envAt(t,b))*re);
  if(!st.v||(SIMFIX&&t<st.t)||!go){st.v=raw;st.au=now;}
  else{const k=1-Math.exp(-dt*16);st.v=raw.map((x,i)=>{const d=x-st.v[i];return Math.abs(d)<5e-4?x:st.v[i]+d*k;});st.au=now.map((x,i)=>{const d=x-st.au[i];return st.au[i]+d*(1-Math.exp(-dt*(d>0?38:6)));});}
  st.t=t;const [int,tono,esc,halo,rayos,mov,x,y,rx,ry]=st.v,[low,mid,high]=st.au,f=t*S.bpm/60,beat=pv(P,'latido',t)*Math.exp(-(f-Math.floor(f))*5),hit=low+beat*.8+BOOST*.5;
  /* the color knob: at 0 the base color, then once around the wheel, and the last stretch melts into a rainbow */
  const [h,s,v]=rgbHsv(hex3(P.base.v)),turn=clamp(tono/.8),ku=clamp((tono-.8)/.2),rain=ku*ku*(3-2*ku),lin=hsvRgb((h+turn)%1,Math.max(s,.85*clamp(turn*12)),Math.max(v,.05)).map(q=>Math.pow(q,1.6)+.02);
  const a=TAU*t/S.dur,m=Math.min(W,H);
  const F=P.forma.v,pose=ORBE_POSE[F];let rot=null;
  if(pose){const D=Math.PI/180,ax=pose[0]+rx*D+pose[2]*mov*Math.cos(a),ay=pose[1]+ry*D+pose[3]*mov*Math.sin(a)+Math.round(pv(P,'giro',t))*a,cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay);
    rot=[cy,sx*sy,-cx*sy, 0,cx,sx, sy,-sx*cy,cx*cy];}/* the view turned the other way round, by columns */
  auxShow(c,pose?auxProg('orbe'+F,orbeFS(F)):auxProg('orbe',ORBE_FS),{...(rot?{rot}:{}),half2:[W/m,H/m],ctr:[x*W/m,-y*H/m],ph:[Math.cos(a),Math.sin(a)],R:(pose?.465:.3)*Math.max(.02,esc)*(1+.22*hit),I:Math.max(0,int)*(1+1.5*hit),halo:Math.max(0,halo)*(1+.6*hit),ray:clamp(rayos*(1+1.2*high+.5*hit),0,1.6),mov:mov*(1+.25*mid),rain,hue:h,spin:t/S.dur,col:lin},{});}

/* --- Tinta: stable fluids --- */
const FL={
 splat:`uniform sampler2D T; uniform vec2 pt; uniform vec3 col; uniform float r,asp; void main(){ vec2 d=uv-pt; d.x*=asp; vec3 s=exp(-dot(d,d)/r)*col; o=vec4(texture(T,uv).xyz+s,1.); }`,
 adv:`uniform sampler2D V,X; uniform vec2 px; uniform float dt,dis; void main(){ vec2 c=uv-dt*texture(V,uv).xy*px; o=texture(X,c)/(1.+dis*dt); }`,
 curl:`uniform sampler2D V; uniform vec2 px; void main(){ float L=texture(V,uv-vec2(px.x,0)).y,R=texture(V,uv+vec2(px.x,0)).y,B=texture(V,uv-vec2(0,px.y)).x,T=texture(V,uv+vec2(0,px.y)).x; o=vec4(.5*(R-L-T+B),0,0,1); }`,
 vort:`uniform sampler2D V,C; uniform vec2 px; uniform float k,dt; void main(){ float L=texture(C,uv-vec2(px.x,0)).x,R=texture(C,uv+vec2(px.x,0)).x,B=texture(C,uv-vec2(0,px.y)).x,T=texture(C,uv+vec2(0,px.y)).x,c=texture(C,uv).x;
   vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L)); f/=length(f)+1e-4; f*=k*c; f.y*=-1.; o=vec4(texture(V,uv).xy+f*dt,0,1); }`,
 div:`uniform sampler2D V; uniform vec2 px; void main(){ float L=texture(V,uv-vec2(px.x,0)).x,R=texture(V,uv+vec2(px.x,0)).x,B=texture(V,uv-vec2(0,px.y)).y,T=texture(V,uv+vec2(0,px.y)).y; o=vec4(.5*(R-L+T-B),0,0,1); }`,
 pres:`uniform sampler2D Pp,D; uniform vec2 px; void main(){ float L=texture(Pp,uv-vec2(px.x,0)).x,R=texture(Pp,uv+vec2(px.x,0)).x,B=texture(Pp,uv-vec2(0,px.y)).x,T=texture(Pp,uv+vec2(0,px.y)).x; o=vec4((L+R+B+T-texture(D,uv).x)*.25,0,0,1); }`,
 grad:`uniform sampler2D Pp,V; uniform vec2 px; void main(){ float L=texture(Pp,uv-vec2(px.x,0)).x,R=texture(Pp,uv+vec2(px.x,0)).x,B=texture(Pp,uv-vec2(0,px.y)).x,T=texture(Pp,uv+vec2(0,px.y)).x; o=vec4(texture(V,uv).xy-.5*vec2(R-L,T-B),0,1); }`,
 mul:`uniform sampler2D X; uniform float k; void main(){ o=texture(X,uv)*k; }`,
 show:`uniform sampler2D X; uniform float b; void main(){ vec3 c=texture(X,uv).rgb*b; c=c/(1.+max(max(c.r,c.g),c.b)*.2); float a=clamp(max(max(c.r,c.g),c.b)*2.5,0.,1.); o=vec4(min(c,vec3(a)),a); }`};
const FLP=new Map();/* pointer splats waiting per layer */
function fluidoLayer(c,P,t,L){
  if(!aux()){noAux();return;}
  const asp=W/H,sw=asp<1?Math.round(128*asp):128,sh=asp<1?128:Math.round(128/asp),dw=asp<1?Math.round(512*asp):512,dh=asp<1?512:Math.round(512/asp);
  const st=auxState(L,sw,sh,()=>({vel:auxDbl(sw,sh),dye:auxDbl(dw,dh),prs:auxDbl(sw,sh,false),dv:auxTarget(sw,sh,false),cu:auxTarget(sw,sh,false),beat:-1,}));
  const dt=simDt(st),pr=n=>auxProg('fl'+n,FL[n]),px=[1/sw,1/sh],dpx=[1/dw,1/dh],tam=pv(P,'tam',t),force=pv(P,'fuerza',t),lvl=envAt(t,'all')*pv(P,'reacc',t);
  const pal=(i)=>{const m=P.paleta.v;if(m==='Un color')return hex3(P.c1.v);if(m==='Dos colores')return hex3(i%2?P.c2.v:P.c1.v);const h=(i*.137+performance.now()/9000)%1;return [.5+.5*Math.cos(TAU*h),.5+.5*Math.cos(TAU*(h+.33)),.5+.5*Math.cos(TAU*(h+.67))];};
  const splats=[];let ci=st.ci||0;
  const q=FLP.get(L.id)||[];FLP.set(L.id,[]);for(const s of q)splats.push({...s,c:pal(ci++)});
  if(P.empuje.v==='El ritmo'){const b=Math.floor(t*S.bpm/60);if(b!==st.beat){st.beat=b;for(let i=0;i<2;i++){const a=hash(b,i)*TAU;splats.push({x:.2+hash(b,i+3)*.6,y:.2+hash(b,i+5)*.6,dx:Math.cos(a)*900,dy:Math.sin(a)*900,c:pal(b*2+i)});}}}
  if(lvl>.15&&Math.random()<lvl*.5){const a=Math.random()*TAU;splats.push({x:.25+Math.random()*.5,y:.25+Math.random()*.5,dx:Math.cos(a)*700*lvl,dy:Math.sin(a)*700*lvl,c:pal(ci++)});}
  st.ci=ci;
  for(const s of splats.slice(0,80)){const r=tam*.0022*(s.r||1);
    auxRun(pr('splat'),st.vel.w,{pt:[s.x,s.y],col:[s.dx*force,s.dy*force,0],r,asp},{T:st.vel.r.tex});st.vel.swap();
    auxRun(pr('splat'),st.dye.w,{pt:[s.x,s.y],col:s.c.map(v=>v*4),r:r*1.4,asp},{T:st.dye.r.tex});st.dye.swap();}
  if(dt>0){
    auxRun(pr('curl'),st.cu,{px},{V:st.vel.r.tex});
    auxRun(pr('vort'),st.vel.w,{px,k:pv(P,'remolino',t)*40,dt},{V:st.vel.r.tex,C:st.cu.tex});st.vel.swap();
    auxRun(pr('div'),st.dv,{px},{V:st.vel.r.tex});
    auxRun(pr('mul'),st.prs.w,{k:.8},{X:st.prs.r.tex});st.prs.swap();
    for(let i=0;i<20;i++){auxRun(pr('pres'),st.prs.w,{px},{Pp:st.prs.r.tex,D:st.dv.tex});st.prs.swap();}
    auxRun(pr('grad'),st.vel.w,{px},{Pp:st.prs.r.tex,V:st.vel.r.tex});st.vel.swap();
    auxRun(pr('adv'),st.vel.w,{px,dt,dis:.1+pv(P,'visc',t)*3},{V:st.vel.r.tex,X:st.vel.r.tex});st.vel.swap();
    auxRun(pr('adv'),st.dye.w,{px,dt,dis:.02+pv(P,'disipa',t)*1.5},{V:st.vel.r.tex,X:st.dye.r.tex});st.dye.swap();}
  auxShow(c,pr('show'),{b:pv(P,'brillo',t)*(1+lvl*.5)},{X:st.dye.r.tex});}

/* --- Forma: a small geometry-nodes stack. A base shape goes through up to three steps, rebuilt every frame on the CPU with a polygon cap,
   and drawn by the 3D renderer of Objeto 3D. Polygons are {v:[[x,y,z],...],id}; every step returns new arrays (vertices can be shared). --- */
const GEO_CAP=9000;
function polyInfo(v){let cx=0,cy=0,cz=0,nx=0,ny=0,nz=0;const n=v.length;
  for(let i=0;i<n;i++){const a=v[i],b=v[(i+1)%n];cx+=a[0];cy+=a[1];cz+=a[2];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1]);}
  const l=Math.hypot(nx,ny,nz)||1;return {c:[cx/n,cy/n,cz/n],n:[nx/l,ny/l,nz/l],s:Math.sqrt(l/2)};}
/* closed shapes: make every face look away from a reference point */
function geoOut(G,ref=[0,0,0]){for(const p of G){const f=polyInfo(p.v),d=(f.c[0]-ref[0])*f.n[0]+(f.c[1]-ref[1])*f.n[1]+(f.c[2]-ref[2])*f.n[2];if(d<0)p.v.reverse();}return G;}
function geoFan(n,r){const G=[],pt=i=>{const a=Math.PI/2+i/n*TAU;return [Math.cos(a)*r,Math.sin(a)*r,0];};for(let i=0;i<n;i++)G.push({v:[[0,0,0],pt(i),pt(i+1)],id:i});return G;}
function geoBox(x0,x1,y0,y1,z0,z1){const c=(i)=>[i&1?x1:x0,i&2?y1:y0,i&4?z1:z0];
  const G=[[0,2,6,4],[1,5,7,3],[0,4,5,1],[2,3,7,6],[0,1,3,2],[4,6,7,5]].map((f,i)=>({v:f.map(c),id:i}));return geoOut(G,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2]);}
function geoIco(r,lev,cy=0){const t=(1+Math.sqrt(5))/2,V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
  const F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const nz=p=>{const l=Math.hypot(...p);return [p[0]/l*r,p[1]/l*r,p[2]/l*r];};
  let T=F.map(f=>f.map(i=>nz(V[i])));
  for(let k=0;k<lev;k++){const o=[];for(const [a,b,c] of T){const m=(p,q)=>nz([(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2]),ab=m(a,b),bc=m(b,c),ca=m(c,a);o.push([a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]);}T=o;}
  return geoOut(T.map((v,i)=>({v:v.map(p=>[p[0],p[1]+cy,p[2]]),id:i})),[0,cy,0]);}
function geoTorus(R,r,nu,nv){const G=[],p=(i,j)=>{const a=i/nu*TAU,b=j/nv*TAU,k=R+r*Math.cos(b);return [Math.cos(a)*k,r*Math.sin(b),Math.sin(a)*k];};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)G.push({v:[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],id:i*nv+j});
  const f=polyInfo(G[0].v),a=Math.atan2(f.c[2],f.c[0]),ref=[Math.cos(a)*R,0,Math.sin(a)*R];if((f.c[0]-ref[0])*f.n[0]+(f.c[1]-ref[1])*f.n[1]+(f.c[2]-ref[2])*f.n[2]<0)for(const q of G)q.v.reverse();return G;}
/* an uploaded model: centred, scaled to radius 1, and simplified by merging nearby vertices until it is low poly */
const GEOMODEL=new WeakMap();
function geoModel(mesh){if(GEOMODEL.has(mesh))return GEOMODEL.get(mesh);const P=mesh.P,I=mesh.I,nv=P.length/3;
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<nv;i++)for(let k=0;k<3;k++){const v=P[i*3+k];if(v<mn[k])mn[k]=v;if(v>mx[k])mx[k]=v;}
  const c=[0,1,2].map(k=>(mn[k]+mx[k])/2);let R=1e-9;for(let i=0;i<nv;i++)R=Math.max(R,Math.hypot(P[i*3]-c[0],P[i*3+1]-c[1],P[i*3+2]-c[2]));
  const pt=i=>[(P[i*3]-c[0])/R,(P[i*3+1]-c[1])/R,(P[i*3+2]-c[2])/R];let G=[];
  if(I.length/3<=2400){for(let i=0;i<I.length;i+=3)G.push({v:[pt(I[i]),pt(I[i+1]),pt(I[i+2])],id:i/3});}
  else for(let res=64;res>=4;res=Math.floor(res*.75)){const cell=new Map(),idx=new Int32Array(nv),acc=[];
      for(let i=0;i<nv;i++){const p=pt(i),key=((Math.floor((p[0]+1)*res/2)*(res+1)+Math.floor((p[1]+1)*res/2))*(res+1)+Math.floor((p[2]+1)*res/2));let j=cell.get(key);
        if(j===undefined){j=acc.length;cell.set(key,j);acc.push([0,0,0,0]);}const a=acc[j];a[0]+=p[0];a[1]+=p[1];a[2]+=p[2];a[3]++;idx[i]=j;}
      const V=acc.map(a=>[a[0]/a[3],a[1]/a[3],a[2]/a[3]]),seen=new Set();G=[];
      for(let i=0;i<I.length;i+=3){const a=idx[I[i]],b=idx[I[i+1]],d=idx[I[i+2]];if(a===b||b===d||a===d)continue;const k=[a,b,d].sort((x,y)=>x-y).join(',');if(seen.has(k))continue;seen.add(k);G.push({v:[V[a],V[b],V[d]],id:G.length});}
      if(G.length<=2400)break;}
  GEOMODEL.set(mesh,G);return G;}
const GEOPZ={};
function geoPiece(k){if(GEOPZ[k])return GEOPZ[k];
  const G=k==='Esfera'?geoIco(.5,0,.5):k==='Pirámide'?geoOut([{v:[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5]]},{v:[[-.5,0,-.5],[.5,0,-.5],[0,1,0]]},{v:[[.5,0,-.5],[.5,0,.5],[0,1,0]]},{v:[[.5,0,.5],[-.5,0,.5],[0,1,0]]},{v:[[-.5,0,.5],[-.5,0,-.5],[0,1,0]]}].map((p,i)=>({...p,id:i})),[0,.3,0]):geoBox(-.5,.5,0,1,-.5,.5);
  return GEOPZ[k]=G;}
const GEOBASE=new Map();
function geoBase(P,L){const b=P.base.v;let mesh=null;
  if(b==='Modelo'){const it=BIN.find(x=>x.id===P.clip.v&&x.kind==='model');if(!it||!it.mesh)return null;mesh=it.mesh;}
  const sig=b+'|'+(b==='Polígono'?Math.round(P.lados.v):'');const st=GEOBASE.get(L.id);if(st&&st.sig===sig&&st.mesh===mesh)return st.G;
  const G=b==='Modelo'?geoModel(mesh):b==='Círculo'?geoFan(24,1):b==='Polígono'?geoFan(Math.round(clamp(P.lados.v,3,12)),1):b==='Cubo'?geoBox(-.7,.7,-.7,.7,-.7,.7):b==='Toro'?geoTorus(.72,.3,18,8):geoIco(1,1);
  GEOBASE.set(L.id,{sig,mesh,G});return G;}
function vnoise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),sz=fz*fz*(3-2*fz),h=(i,j,k)=>hash3(X+i,Y+j,Z+k),l=(a,b,t)=>a+(b-a)*t;
  return l(l(l(h(0,0,0),h(1,0,0),sx),l(h(0,1,0),h(1,1,0),sx),sy),l(l(h(0,0,1),h(1,0,1),sx),l(h(0,1,1),h(1,1,1),sx),sy),sz);}
const geoTri=G=>{const o=[];for(const p of G){const v=p.v;if(v.length===3){o.push(p);continue;}for(let i=1;i<v.length-1;i++)o.push({v:[v[0],v[i],v[i+1]],id:(p.id*5+i)%999983});}return o;};
const geoMap=(G,f)=>G.map(p=>({v:p.v.map(f),id:p.id}));
const geoOsc=(id,u)=>.5+.5*Math.sin(TAU*(u+hash(id,3)));
/* rotate point q around unit axis k by angle a */
function rotAx(q,k,a){const c=Math.cos(a),s=Math.sin(a),d=(k[0]*q[0]+k[1]*q[1]+k[2]*q[2])*(1-c);return [q[0]*c+(k[1]*q[2]-k[2]*q[1])*s+k[0]*d,q[1]*c+(k[2]*q[0]-k[0]*q[2])*s+k[1]*d,q[2]*c+(k[0]*q[1]-k[1]*q[0])*s+k[2]*d];}
/* X: {u: loop phase 0..1, m: movement 0..1, lv: sound level, pz: piece} */
function geoStep(G,op,a,X){const {u,m,lv}=X,cnt=G.length,still=1-m;
  switch(op){
  case 'Subdividir':{let T=geoTri(G);if(T.length>GEO_CAP)return G;let lev=1+Math.floor(clamp(a)*2.99);
    while(lev-->0&&T.length*4<=GEO_CAP){const o=[];for(const p of T){const [A,B,C]=p.v,mid=(x,y)=>[(x[0]+y[0])/2,(x[1]+y[1])/2,(x[2]+y[2])/2],ab=mid(A,B),bc=mid(B,C),ca=mid(C,A),i=p.id*4;
        o.push({v:[A,ab,ca],id:i%999983},{v:[ab,B,bc],id:(i+1)%999983},{v:[ca,bc,C],id:(i+2)%999983},{v:[ab,bc,ca],id:(i+3)%999983});}T=o;}
    return T;}
  case 'Extruir':{let room=GEO_CAP-cnt;const o=[];
    for(const p of G){const k=p.v.length;if(room<k||a<=0){o.push(p);continue;}room-=k;const f=polyInfo(p.v),h=a*.8*(still+m*geoOsc(p.id,u))*(1+lv*1.5),ins=.55+.3*(1-a);
      const top=p.v.map(q=>[f.c[0]+(q[0]-f.c[0])*ins+f.n[0]*h,f.c[1]+(q[1]-f.c[1])*ins+f.n[1]*h,f.c[2]+(q[2]-f.c[2])*ins+f.n[2]*h]);
      o.push({v:top,id:p.id});for(let i=0;i<k;i++){const j=(i+1)%k;o.push({v:[p.v[i],p.v[j],top[j],top[i]],id:p.id});}}
    return o;}
  case 'Copiar en puntos':{const pc=geoPiece(X.pz),pf=pc.length,n=Math.min(cnt,Math.floor((GEO_CAP-cnt)/pf));if(n<1||a<=0)return G;const o=G.slice(),step=cnt/n;
    for(let q=0;q<n;q++){const p=G[Math.floor(q*step)],f=polyInfo(p.v),nn=f.n,up=Math.abs(nn[1])<.9?[0,1,0]:[1,0,0];
      let x=[nn[1]*up[2]-nn[2]*up[1],nn[2]*up[0]-nn[0]*up[2],nn[0]*up[1]-nn[1]*up[0]];const xl=Math.hypot(...x)||1;x=x.map(v=>v/xl);const z=[x[1]*nn[2]-x[2]*nn[1],x[2]*nn[0]-x[0]*nn[2],x[0]*nn[1]-x[1]*nn[0]];
      const s0=clamp(f.s*.6,.04,.6),w=s0*(.35+.4*a),hh=s0*(.4+1.6*a)*(still+m*geoOsc(p.id+7,u))*(1+lv*2);
      for(const pp of pc)o.push({v:pp.v.map(r=>[f.c[0]+x[0]*r[0]*w+nn[0]*r[1]*hh+z[0]*r[2]*w,f.c[1]+x[1]*r[0]*w+nn[1]*r[1]*hh+z[1]*r[2]*w,f.c[2]+x[2]*r[0]*w+nn[2]*r[1]*hh+z[2]*r[2]*w]),id:(p.id*13+pp.id+1)%999983});}
    return o;}
  case 'Espiral':{const n=Math.min(3+Math.round(a*21),Math.floor(GEO_CAP/Math.max(1,cnt)));if(n<2)return G;const o=[],turn=TAU*u*Math.round(m*2);
    for(let i=0;i<n;i++){const f=i/(n-1),ang=f*TAU*1.5+turn,y=(f-.5)*2.1,sc=.3*(.55+.45*Math.sin(f*Math.PI))*(1+lv*.8*geoOsc(i,u)),ca=Math.cos(ang+f*3),sa=Math.sin(ang+f*3),px=Math.cos(ang)*.95,pz=Math.sin(ang)*.95;
      for(const p of G)o.push({v:p.v.map(q=>[px+(q[0]*ca-q[2]*sa)*sc,y+q[1]*sc,pz+(q[0]*sa+q[2]*ca)*sc]),id:(p.id+i*7919)%999983});}
    return o;}
  case 'Grilla':{const n=Math.min(2+Math.round(a*7),Math.floor(Math.sqrt(GEO_CAP/Math.max(1,cnt))));if(n<2)return G;const o=[],sp=2.3/n,sc=sp*.4,dm=Math.hypot(n,n)/2;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const cx=(i-(n-1)/2)*sp,cz=(j-(n-1)/2)*sp,d=Math.hypot(i-(n-1)/2,j-(n-1)/2)/dm,
        sy=1+m*2.2*(.5+.5*Math.sin(TAU*(2*u-d*.8)))+lv*3*(1-d*.7);
      for(const p of G)o.push({v:p.v.map(q=>[cx+q[0]*sc,-.5+(q[1]+1)*sc*sy,cz+q[2]*sc]),id:(p.id+(i*n+j)*7919)%999983});}
    return o;}
  case 'Torcer':{let y0=1e9,y1=-1e9;for(const p of G)for(const q of p.v){if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}const hy=Math.max(.2,(y1-y0)/2),ym=(y0+y1)/2,amt=a*TAU*.75*(still+m*Math.sin(TAU*u))*(1+lv*.6);
    return geoMap(G,q=>{const an=amt*(q[1]-ym)/hy,c=Math.cos(an),s=Math.sin(an);return [q[0]*c-q[2]*s,q[1],q[0]*s+q[2]*c];});}
  case 'Ruido':{const k=a*.55*(1+lv*1.2),ox=Math.cos(TAU*u)*m*.9,oy=Math.sin(TAU*u)*m*.9;
    return geoMap(G,q=>{const x=q[0]*1.8+ox,y=q[1]*1.8+oy,z=q[2]*1.8;return [q[0]+(vnoise(x,y,z)-.5)*k,q[1]+(vnoise(x+17.3,y,z)-.5)*k,q[2]+(vnoise(x,y+31.7,z)-.5)*k];});}
  case 'Desarmar':{const e=a*(still+m*(.5-.5*Math.cos(TAU*u)))+lv*.6;if(e<=0)return G;
    return G.map(p=>{const f=polyInfo(p.v),d=e*.9*(.4+hash(p.id,1)),an=e*Math.PI*(hash(p.id,2)-.5)*2,ax0=[hash(p.id,4)-.5,hash(p.id,5)-.5,hash(p.id,6)-.5],al=Math.hypot(...ax0)||1,ax=ax0.map(v=>v/al),sh=1-.35*Math.min(1,e);
      return {v:p.v.map(q=>{const r=rotAx([(q[0]-f.c[0])*sh,(q[1]-f.c[1])*sh,(q[2]-f.c[2])*sh],ax,an);return [f.c[0]+f.n[0]*d+r[0],f.c[1]+f.n[1]*d+r[1],f.c[2]+f.n[2]*d+r[2]];}),id:p.id};});}
  }
  return G;}
/* triangles for the renderer: flat normals; the third attribute is the wire barycentric or the gradient color */
let GEOBUF=null;
function geoEmit(G,mat,c1,c2){let nt=0;for(const p of G)nt+=p.v.length-2;const need=nt*9;
  if(!GEOBUF||GEOBUF.P.length<need){const sz=Math.max(need,4096)*1.5|0;GEOBUF={P:new Float32Array(sz),N:new Float32Array(sz),B:new Float32Array(sz)};}
  const {P,N,B}=GEOBUF,wire=mat==='Alambre',grad=mat==='Degradé',A=hex3(c1),C=hex3(c2);let o=0;
  for(const p of G){const v=p.v,f=polyInfo(v);let col=null;
    if(grad){const tt=clamp(.5+f.c[1]*.35)*.75+hash(p.id,5)*.25;col=[A[0]+(C[0]-A[0])*tt,A[1]+(C[1]-A[1])*tt,A[2]+(C[2]-A[2])*tt];}
    for(let i=1;i<v.length-1;i++)for(let k=0;k<3;k++){const q=k===0?v[0]:v[i+k-1];P[o]=q[0];P[o+1]=q[1];P[o+2]=q[2];N[o]=f.n[0];N[o+1]=f.n[1];N[o+2]=f.n[2];
      if(wire){B[o]=k===0;B[o+1]=k===1;B[o+2]=k===2;}else if(col){B[o]=col[0];B[o+1]=col[1];B[o+2]=col[2];}else B[o]=B[o+1]=B[o+2]=0;o+=3;}}
  return {P,N,B,n:nt*3};}
const GEO_MODE={'Degradé':5,'Color':1,'Cromo':2,'Alambre':3,'Puntos':4};
function geoLayer(c,P,t,L){
  let G=geoBase(P,L);if(!G||!G.length)return;
  const lv=envAt(t,'all')*pv(P,'reacc',t),X={u:(((t/S.dur)%1)+1)%1,m:pv(P,'mov',t),lv,pz:P.pieza.v};
  for(const i of [1,2,3]){const op=P['paso'+i].v;if(op!=='Ninguno')G=geoStep(G,op,pv(P,'cant'+i,t),X);}
  const mat=P.material.v,e=geoEmit(G,mat,P.color.v,P.color2.v);
  const o={c1:P.color.v,c2:P.color2.v,esc:pv(P,'esc',t),rx:pv(P,'rx',t),ry:pv(P,'ry',t)+360*Math.round(pv(P,'giro',t))*(t/S.dur),rz:0,x:pv(P,'x',t),y:pv(P,'y',t),z:0,
    persp:pv(P,'persp',t),luz:pv(P,'luz',t),li:1,gro:pv(P,'grosor',t),prof:1};
  const cv=R3.drawDyn(e,W,H,o,GEO_MODE[mat]??5);if(cv)c.drawImage(cv,0,0,W,H);}
const geoHide=(P,k)=>k==='clip'?P.base.v!=='Modelo':k==='lados'?P.base.v!=='Polígono':k==='pieza'?![1,2,3].some(i=>P['paso'+i].v==='Copiar en puntos'):/^cant\d$/.test(k)?P['paso'+k.slice(4)].v==='Ninguno':k==='grosor'?!['Alambre','Puntos'].includes(P.material.v):false;
const GEO_RECETAS={
 'Flor de picos':{base:'Esfera',paso1:'Subdividir',cant1:.3,paso2:'Extruir',cant2:.6,paso3:'Ninguno',material:'Degradé',mov:.6,reacc:.6,rx:20,esc:1},
 'Erizo':{base:'Esfera',paso1:'Subdividir',cant1:.3,paso2:'Copiar en puntos',cant2:.7,paso3:'Ninguno',pieza:'Pirámide',material:'Degradé',mov:.7,reacc:.6,rx:20,esc:1},
 'Torre de anillos':{base:'Toro',paso1:'Espiral',cant1:.7,paso2:'Torcer',cant2:.35,paso3:'Ninguno',material:'Cromo',mov:.5,reacc:.5,rx:15,esc:1},
 'Grilla que sube':{base:'Cubo',paso1:'Grilla',cant1:.7,paso2:'Ninguno',paso3:'Ninguno',material:'Degradé',mov:.7,reacc:.8,rx:35,esc:1},
 'Fractal':{base:'Cubo',paso1:'Copiar en puntos',cant1:.6,paso2:'Copiar en puntos',cant2:.6,paso3:'Ninguno',pieza:'Cubo',material:'Degradé',mov:.5,reacc:.5,rx:25,esc:.8},
 'Espiral':{base:'Polígono',lados:6,paso1:'Extruir',cant1:.4,paso2:'Espiral',cant2:.9,paso3:'Ninguno',material:'Alambre',mov:.5,reacc:.5,rx:15,esc:1},
 'Se desarma':{base:'Esfera',paso1:'Subdividir',cant1:.5,paso2:'Desarmar',cant2:.7,paso3:'Ninguno',material:'Degradé',mov:1,reacc:.5,rx:20,esc:1},
 'Cristal':{base:'Esfera',paso1:'Ruido',cant1:.5,paso2:'Extruir',cant2:.25,paso3:'Ninguno',material:'Cromo',mov:.6,reacc:.5,rx:20,esc:1}};

/* ================= Mapping de esquinas: corner pin, per layer or on the whole output ================= */
/* homography that takes the unit square to the quad (TL, TR, BR, BL); the shader needs the inverse */
/* forward map, unit square to the four corners: [a b c d e f g h] of M = [a b c; d e f; g h 1] */
function pinForward(v){const [x0,y0,x1,y1,x2,y2,x3,y3]=v,dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,den=dx1*dy2-dx2*dy1;if(Math.abs(den)<1e-9)return null;
  const g=(sx*dy2-dx2*sy)/den,h=(dx1*sy-sx*dy1)/den;return [x1-x0+g*x1,x3-x0+h*x3,x0,y1-y0+g*y1,y3-y0+h*y3,y0,g,h];}
function pinInverse(v){const m=pinForward(v);if(!m)return null;const [a,b,c,d,e,f,g,h]=m;
  /* forward M = [a b c; d e f; g h 1]; inverse by adjugate */
  const A=e-f*h,B=c*h-b,C=b*f-c*e,D=f*g-d,E=a-c*g,F2=c*d-a*f,G=d*h-e*g,Hh=b*g-a*h,I=a*e-b*d;
  return new Float32Array([A,D,G,B,E,Hh,C,F2,I]);/* column-major for uniformMatrix3fv */}
function pinHTML(){return `<div class="fld" style="flex-basis:100%"><span>Esquinas</span><p class="note" style="margin:0">Arrastrá los cuatro puntos sobre el monitor hasta que la imagen calce con la pared, la tela o el objeto donde proyectás. Elegí <b>Solo en la salida en vivo</b> para que el monitor quede derecho.</p>
  <div class="acts2" style="margin:8px 0 0"><button class="btn" data-pin="reset">Volver al rectángulo</button></div></div>`;}
const pinTarget=()=>{if(OUT||S.tab==='fuente'||S.selU!=='esquinas')return null;const L=selLayer();return L&&L.fx.esquinas.on?L:null;};
function pinHandles(){if(OUT)return;const mon=$('#monitor');let box=$('#pinBox');const L=pinTarget();
  if(!L){if(box)box.hidden=true;return;}
  if(!box){box=document.createElement('div');box.id='pinBox';box.innerHTML=[0,1,2,3].map(i=>`<button class="pinh" data-pi="${i}" aria-label="Esquina ${i+1}"></button>`).join('');mon.append(box);bindPin(box);}
  box.hidden=false;const r=outRect(),mr=mon.getBoundingClientRect(),v=L.fx.esquinas.p.pin.v;
  box.querySelectorAll('.pinh').forEach((b,i)=>{b.style.left=(r.left-mr.left+v[i*2]*r.width)+'px';b.style.top=(r.top-mr.top+v[i*2+1]*r.height)+'px';});}
function bindPin(box){let d=null;
  box.addEventListener('pointerdown',e=>{const b=e.target.closest('.pinh');if(!b)return;e.preventDefault();b.setPointerCapture(e.pointerId);d={i:+b.dataset.pi,id:e.pointerId};});
  box.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const L=pinTarget();if(!L)return;const r=outRect(),v=L.fx.esquinas.p.pin.v.slice();L.fx.esquinas.p.pin.v=v;
    v[d.i*2]=+clamp((e.clientX-r.left)/r.width,-.5,1.5).toFixed(4);v[d.i*2+1]=+clamp((e.clientY-r.top)/r.height,-.5,1.5).toFixed(4);pinHandles();custom();refresh();});
  const end=()=>{d=null;};box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  addEventListener('resize',pinHandles);}

/* --- pointer on the monitor: drag to push the ink --- */
const touchTarget=()=>{const L=selLayer();return !OUT&&L&&L.vis&&L.type==='fluido'?L:null;};
if(!OUT){const cv=$('#out');let fd=null;
  cv.addEventListener('pointerdown',e=>{const L=touchTarget();if(!L||e.button!==0)return;e.preventDefault();
    cv.setPointerCapture(e.pointerId);const r=outRect();fd={L,id:e.pointerId,x:(e.clientX-r.left)/r.width,y:1-(e.clientY-r.top)/r.height};});
  cv.addEventListener('pointermove',e=>{if(!fd||e.pointerId!==fd.id)return;const r=outRect(),x=(e.clientX-r.left)/r.width,y=1-(e.clientY-r.top)/r.height,dx=x-fd.x,dy=y-fd.y;fd.x=x;fd.y=y;
    if(Math.hypot(dx,dy)<.001)return;const q=FLP.get(fd.L.id)||[];const pr=e.pointerType==='mouse'?1:(e.pressure>0?e.pressure*1.6:1);if(q.length<40)q.push({x,y,dx:dx*3500,dy:dy*3500,r:pr});FLP.set(fd.L.id,q);liveKick();});
  const end=e=>{if(fd&&e.pointerId===fd.id)fd=null;};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  $('#insp').addEventListener('click',e=>{const b=e.target.closest('[data-pin]');if(!b)return;e.stopImmediatePropagation();const L=selLayer();
    if(b.dataset.pin==='reset'){L.fx.esquinas.p.pin.v=[0,0,1,0,1,1,0,1];pinHandles();}
    buildInsp();custom();refresh();});}

/* --- the ink keeps moving while paused --- */
const liveLayer=L=>L.type==='fluido'&&inUse(L);
let vivoRaf=0;
function liveKick(){if(OUT||vivoRaf)return;vivoRaf=requestAnimationFrame(liveStep);}
function liveStep(){vivoRaf=0;if(S.playing||(AUD.mode==='live'&&AUD.an)||$('#veil')?.classList.contains('open'))return;const any=S.layers.some(liveLayer);
  if(!any)return;render(S.t);vivoRaf=requestAnimationFrame(liveStep);}
if(!OUT){setInterval(()=>{if(!S.playing&&S.layers.some(liveLayer))liveKick();},500);}

/* ================= how to use xekuoia (help window, both languages) ================= */
const HELP={
es:{title:'Cómo usar xekuoia',nav:[['h-que','Qué es'],['h-pantalla','La pantalla'],['h-primero','Tu primer loop'],['h-capas','Capas'],['h-efectos','Efectos y movimiento'],['h-sonido','Sonido'],['h-vivo','Tocar en vivo'],['h-guardar','Exportar y guardar'],['h-atajos','Atajos'],['h-seguridad','Seguridad y privacidad'],['h-acerca','Acerca de']],
body:`
<section id="h-que"><h3>Qué es</h3>
<p>xekuoia es un instrumento visual que corre en el navegador. Combinás capas (imágenes, videos, texto, objetos 3D, dibujos), les ponés efectos y las animás en un loop que podés exportar como video o proyectar en vivo. No hace falta instalar nada ni crear una cuenta.</p></section>

<section id="h-pantalla"><h3>La pantalla</h3>
<dl>
<dt>Barra superior</dt><dd>El nombre del proyecto, el Estilo (puntos de partida ya armados), el formato (9:16, 16:9 o 1:1), el tempo y la duración del loop, el idioma, grabar movimientos, Sonido, MIDI, Salida y pantalla completa.</dd>
<dt>Monitor</dt><dd>El resultado en vivo. Soltá acá tus archivos.</dd>
<dt>Transporte</dt><dd>Reproducir, la línea de tiempo del loop, Capturar cuadro y Exportar.</dd>
<dt>Banco</dt><dd>Tus archivos cargados (imágenes, videos, objetos 3D y el track de audio) y el campo para pegar enlaces de Giphy.</dd>
<dt>Panel</dt><dd>Arriba, las capas. Abajo, las familias de efectos y el inspector con las perillas de lo que tengas seleccionado. Sus bordes se arrastran para hacerlo más grande.</dd>
</dl></section>

<section id="h-primero"><h3>Tu primer loop</h3>
<ol class="steps">
<li>En <b>Empezar de</b> elegí <b>Fondo base (negro con logo)</b> para arrancar de cero, con el fondo negro y el patrón de xekuoia, y en el formato elegí <b>9:16</b> si es para un reel.</li>
<li>Tocá <b>+ Capa</b> y elegí <b>Fondo</b>. En el inspector elegí el estilo <b>Degradé</b> y tus colores.</li>
<li>Soltá una imagen o un video sobre el monitor. Entra como una capa de Media encima del fondo.</li>
<li>Tocá <b>+ Capa</b>, elegí <b>Texto</b>, escribí una frase y probá fuentes. En Aparición dejá <b>Palabra por palabra</b>.</li>
<li>Con el texto seleccionado, abrí la familia <b>Color</b> y prendé <b>Glow y halation</b> con el punto de la esquina del efecto.</li>
<li>Animá algo: tocá el nombre debajo de la perilla <b>Escala</b> del texto y elegí <b>Onda</b>. Ahora el texto respira con el loop.</li>
<li>Apretá <kbd>Espacio</kbd> para verlo andar. Cuando te guste, tocá <b>Exportar</b> y después <b>Guardar MP4</b>. Guardá también el proyecto con <kbd>Ctrl</kbd> <kbd>S</kbd> para poder seguirlo otro día.</li>
</ol></section>

<section id="h-capas"><h3>Capas</h3>
<p>La capa de arriba en la lista es la que se ve adelante. Arrastrá desde los seis puntos para cambiar el orden, usá el ojo para ocultarla y la cruz para borrarla. Cada capa tiene <b>Fusión</b> (cómo se mezcla con lo de abajo) y <b>Máscara</b> (verse solo donde la capa de abajo tiene forma o luz).</p>
<dl>
<dt>Fondo</dt><dd>Recortes, manchas, degradé o color sólido.</dd>
<dt>Media</dt><dd>Imágenes, videos y GIFs de Giphy.</dd>
<dt>Objeto 3D</dt><dd>Modelos OBJ, GLB o STL, y logos SVG que se extruyen solos. Se mueven arrastrando en el monitor; con <kbd>Shift</kbd> giran, con <kbd>Alt</kbd> rotan de costado y con la rueda se acercan. En Rotación automática elegís si gira o queda quieto. El material <b>Realista</b> usa los metales, relieves y luces del GLB. Si el modelo trae partes móviles, como la nave Cóndor, sus controles aparecen primero y las 8 perillas del controlador los mueven.</dd>
<dt>Dibujo</dt><dd>Pintá sobre el monitor con pincel, marcador, lápiz, aerosol o borrador. Con tableta, la presión cambia el grosor. Puede dibujarse solo durante el loop.</dd>
<dt>Nodos</dt><dd>Redes de líneas y puntos, como un logo en línea y punto. Trazá con el mouse o el lápiz de la tableta: las esquinas se vuelven nodos y los toques los suman de a uno. Elegís el tipo de trazo (curva, circuito, rayo, punteado), la forma de los nodos, la paleta y efectos como neón, plexo, chispas, explosión, copias y simetría de caleidoscopio. La presión del lápiz cambia el tamaño de cada nodo.</dd>
<dt>Tinta</dt><dd>Tinta líquida que empujás arrastrando el mouse o el lápiz sobre el monitor, o que se mueve sola al ritmo.</dd>
<dt>Forma 3D</dt><dd>Una forma 3D que se arma con pasos, como los Geometry Nodes de Blender. Elegí una base (círculo, polígono, cubo, esfera, toro o tu propio modelo) y hasta tres pasos: subdividir, extruir, copiar en puntos, espiral, grilla, torcer, ruido o desarmar. Las recetas son puntos de partida listos.</dd>
<dt>Forma de luz</dt><dd>Una forma 3D incandescente que ilumina la escena: bola, círculo, toro, infinito, triángulo, prisma, cristal o estrella. Con la capa elegida, las 8 perillas del controlador mueven, en orden: intensidad, color, reacción al sonido, tamaño, halo, rayos, movimiento y latido al tempo. La perilla de color arranca en el color de base, recorre todos los colores y al final se vuelve arcoíris.</dd>
<dt>Trama</dt><dd>Un patrón repetido: formas (círculos, hexágonos, estrellas, arcos…), texturas tipo Blender (Voronoi, grietas, ruido, mármol, madera, ladrillos…) o tu propio logo.</dd>
<dt>Texto</dt><dd>Tipografía cinética al ritmo, con fuentes incluidas o de Google Fonts.</dd>
<dt>Visualizador</dt><dd>Barras u ondas que dibujan el sonido.</dd>
</dl><p><b>Mapping de esquinas</b> (en la familia Distorsión) deforma una capa o toda la salida moviendo sus cuatro esquinas sobre el monitor, para calzar la imagen en una pared, una tela o un objeto. Con <b>Solo en la salida en vivo</b>, el monitor queda derecho y solo se deforma lo que va al proyector.</p></section>

<section id="h-efectos"><h3>Efectos y movimiento</h3>
<p>Cada capa tiene sus propios efectos, y la <b>Salida general</b> aplica efectos sobre todo junto. Están en cinco familias: Tiempo, Movimiento, Distorsión, Color y Textura. Un efecto se prende con el punto de su esquina y se ajusta con sus perillas.</p>
<p>Para transformar mucho una foto: <b>Caleidoscopio</b>, <b>Túnel infinito</b>, <b>Realimentación</b>, <b>Deformar con capa</b> (otra capa la derrite, aunque esté oculta), <b>Glitch de bloques</b>, <b>Escáner</b>, <b>Imagen en letras</b>, <b>Color ácido</b>, <b>Golpe al beat</b>, <b>Planeta</b>, <b>Derretir</b> y <b>Rayos de luz</b>. Se pueden combinar.</p>
<p>Cualquier perilla se puede animar: tocá el nombre que está debajo y elegí un modo.</p>
<dl>
<dt>Fijo</dt><dd>Queda donde la dejaste.</dd>
<dt>Rampa</dt><dd>Va de un valor a otro a lo largo del loop.</dd>
<dt>Onda</dt><dd>Va y viene, suave.</dd>
<dt>Pulso</dt><dd>Golpea con el tempo.</dd>
<dt>Audio</dt><dd>Sigue al sonido: todo, graves, medios o agudos.</dd>
</dl>
<p>Con <b>Grabar movimientos</b> (<kbd>G</kbd>) movés perillas mientras suena y quedan grabadas; las ves en la pestaña Automatización.</p></section>

<section id="h-sonido"><h3>Sonido</h3>
<p>En <b>Sonido</b> elegís de dónde escucha la app: un <b>Track</b> (suena y se incluye al exportar), la <b>Entrada en vivo</b> (micrófono o placa de audio) o el <b>Audio de la compu</b> (lo que esté sonando en la PC). Para que algo reaccione, poné una perilla en modo Audio y elegí la banda.</p></section>

<section id="h-vivo"><h3>Tocar en vivo</h3>
<dl>
<dt>MIDI</dt><dd>Conectá el controlador por USB y en <b>MIDI</b> tocá <b>Configurar mi controlador</b>. Las perillas mueven la capa o el efecto que tengas abierto, los pads prenden efectos, las teclas muestran una sola capa y los acordes intensifican los efectos.</dd>
<dt>Sin controlador</dt><dd>Con las teclas activadas en el panel MIDI, los números 1 a 9 del teclado muestran cada capa.</dd>
<dt>Escenas</dt><dd>Una escena es una foto del look: las capas, cuáles se ven, sus perillas y sus efectos. No guarda el tempo, el loop, el formato ni el sonido. Tenés 16 y se guardan dentro del proyecto.<br>Debajo del monitor, en <b>Pads</b>, pasá de <b>Editar</b> a <b>Escenas</b> (o apretá <kbd>M</kbd>): la barra muestra las 16 escenas en dos filas de 8, igual que los pads del controlador. <b>+ Guardar escena</b> guarda lo que se ve en el primer lugar libre; un casillero vacío también guarda con un clic. Pasando el mouse por una escena aparecen <b>Actualizar</b> (la reemplaza por lo que se ve) y <b>Borrar</b>.<br>Si cambiás algo después de cargar una escena, su casillero queda punteado y con un punto: tiene cambios sin guardar. Actualizala para no perderlos; si volvés a tocarla, vuelve a como estaba.<br>Con el controlador, en modo Escenas: pad vacío guarda, pad lleno va a esa escena, y mantener 1 segundo el pad de la escena que suena le guarda los cambios. Sin controlador, en modo Escenas el teclado hace lo mismo que los pads: <kbd>1</kbd> a <kbd>8</kbd> son las escenas 1 a 8 y <kbd>Q</kbd> a <kbd>I</kbd> las 9 a 16 (cada casillero muestra su tecla); el teclado numérico va de 1 a 9 y su <kbd>0</kbd> es la 10. Mantener la tecla también actualiza. En modo Editar los pads eligen familias y prenden efectos, como siempre. <kbd>Shift</kbd> + <kbd>1</kbd> a <kbd>8</kbd> también va a las escenas 1 a 8. <b>Transición</b> elige si cambia de golpe o se funde en 1 a 8 beats.<br><b>Empezar de</b> (arriba) no son escenas: son plantillas para arrancar y reemplazan todo.</dd>
<dt>Grabar el show</dt><dd><b>Grabar video</b> (junto a Capturar cuadro) registra lo que se ve en el monitor, con el sonido, mientras tocás, sin límite de largo. En Chrome o Edge elegís dónde guardarlo antes de empezar y se va escribiendo directo en el disco, así no llena la memoria y, si algo se corta, lo grabado hasta ahí queda en el archivo. Calidad Normal ocupa unos 2,8 GB por hora; Liviana, la mitad. No cambies de pestaña mientras grabás.</dd>
<dt>Salida</dt><dd>Abre una ventana para el proyector o una segunda pantalla. Llevala a esa pantalla y apretá <kbd>F</kbd> para verla completa.</dd>
</dl></section>

<section id="h-guardar"><h3>Exportar y guardar</h3>
<dl>
<dt>Exportar</dt><dd>Genera un MP4 del loop en Full HD, con el track si cargaste uno. Capturar cuadro guarda una imagen PNG.</dd>
<dt>Guardar</dt><dd>Siempre guarda el proyecto completo: escenas, capas y una copia de cada video, foto, tema y fuente. En el navegador baja un .zip, que se abre sin descomprimir. En la app de escritorio deja una carpeta en tu compu, y al volver a guardar actualiza la misma.</dd>
<dt>Abrir</dt><dd>Desde el botón del proyecto o soltando el archivo o la carpeta sobre el monitor. Abre con solo el Fondo a la vista (o en negro, si no tiene) y las demás capas ocultas, con sus efectos listos: lanzalas con el ojo, las teclas o las escenas.</dd>
</dl>
<p>Cada sesión empieza de cero: si cerrás la pestaña sin guardar, el trabajo se pierde. El punto naranja junto al nombre del proyecto avisa que hay cambios sin guardar.</p></section>

<section id="h-atajos"><h3>Atajos</h3>
<table class="keys"><tbody>
<tr><td><kbd>Espacio</kbd></td><td>Reproducir o pausar</td></tr>
<tr><td><kbd>G</kbd></td><td>Grabar movimientos</td></tr>
<tr><td><kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd> <kbd>T</kbd> <kbd>Y</kbd> <kbd>U</kbd> <kbd>I</kbd></td><td>Pestañas: la capa, Tiempo, Movimiento, Distorsión, Color, Textura, Activos y Automatización. Apretar otra vez la misma tecla pasa al siguiente efecto encendido de esa familia, y sus perillas quedan a mano.</td></tr>
<tr><td><kbd>M</kbd></td><td>Pads en modo Editar o Escenas</td></tr><tr><td><kbd>1</kbd> a <kbd>8</kbd>, <kbd>Q</kbd> a <kbd>I</kbd></td><td>En modo Escenas: escenas 1 a 16 (también el teclado numérico)</td></tr><tr><td><kbd>Shift</kbd> <kbd>1</kbd> a <kbd>8</kbd></td><td>Ir a una escena</td></tr>
<tr><td><kbd>F</kbd></td><td>Pantalla completa</td></tr>
<tr><td><kbd>1</kbd> a <kbd>9</kbd></td><td>Mostrar una sola capa (con las teclas activadas)</td></tr>
<tr><td><kbd>Ctrl</kbd> <kbd>S</kbd></td><td>Guardar proyecto</td></tr>
<tr><td><kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>S</kbd></td><td>Guardar una copia en otro lugar (app de escritorio)</td></tr>
<tr><td><kbd>Ctrl</kbd> <kbd>O</kbd></td><td>Abrir proyecto</td></tr>
<tr><td><kbd>Ctrl</kbd> <kbd>Z</kbd></td><td>Deshacer el último trazo de un dibujo o de una red de nodos</td></tr>
<tr><td><kbd>Esc</kbd></td><td>Cerrar paneles y ventanas</td></tr>
</tbody></table>
<p class="fine">En Mac, <kbd>Cmd</kbd> en lugar de <kbd>Ctrl</kbd>.</p></section>

<section id="h-seguridad" class="safe"><h3>Seguridad y privacidad</h3>
<dl>
<dt>Todo pasa en tu compu</dt><dd>Tus imágenes, videos, música, modelos y dibujos no se suben a ningún servidor. No hay cuentas, analíticas ni rastreo.</dd>
<dt>Cómo guarda el navegador</dt><dd>Mientras la pestaña está abierta, tus archivos viven en la memoria. Al cerrarla o recargarla no queda nada guardado de tu trabajo: para retomarlo, guardá el proyecto. Entre sesiones el navegador solo recuerda preferencias: idioma, tamaño de los paneles, pincel y la configuración de MIDI y teclas.</dd>
<dt>Qué sale a internet</dt><dd>Solo tres cosas: las fuentes de Google Fonts (Google ve tu dirección IP y qué fuente pediste), los GIFs de Giphy cuando pegás un enlace, y el exportador de video, que se descarga al exportar y se verifica con una huella antes de usarse. Si no hay conexión, la app te avisa.</dd>
<dt>Permisos</dt><dd>MIDI: solo lee notas y perillas, sin el permiso SysEx, así que nunca escribe ni reprograma tu controlador. Micrófono y audio de la compu: solo cuando los elegís; el sonido se analiza en el momento y no se graba ni se envía. Podés quitar cualquier permiso desde el candado junto a la dirección.</dd>
<dt>Proyectos de otras personas</dt><dd>Al abrir un proyecto, la app revisa cada valor antes de usarlo, así un archivo armado con mala intención no puede ejecutar código.</dd>
<dt>Un consejo</dt><dd>Usá tu copia original de xekuoia. Si Chrome alguna vez te pide “controlar y reprogramar dispositivos MIDI”, rechazalo: xekuoia nunca lo pide.</dd>
</dl></section>

<section id="h-acerca" class="about"><h3>Acerca de xekuoia</h3>
<p>xekuoia fue creado por <a href="https://www.instagram.com/giocasabona/" target="_blank" rel="noopener noreferrer">Gio Casabona</a>, fundador y desarrollador principal.</p>
<dl>
<dt>Sitio oficial</dt><dd><a href="https://xekuoia.com" target="_blank" rel="noopener noreferrer">xekuoia.com</a></dd>
<dt>Instagram</dt><dd><a href="https://www.instagram.com/xekuoia/" target="_blank" rel="noopener noreferrer">@xekuoia</a></dd>
<dt>Licencia</dt><dd>Código abierto bajo la licencia <a href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noopener noreferrer">GPL-3.0</a>: podés usarlo, estudiarlo y modificarlo, y cualquier versión modificada tiene que seguir siendo libre y mantener el crédito. El nombre y el logo de xekuoia no están incluidos en la licencia.</dd>
<dt>Código fuente</dt><dd><a href="https://github.com/xekuoia/xekuoia" target="_blank" rel="noopener noreferrer">github.com/xekuoia/xekuoia</a></dd>
<dt>Apoyar el desarrollo</dt><dd>xekuoia es gratis. Si te sirve y querés que siga creciendo, podés aportar desde <a href="https://github.com/sponsors/xekuoia" target="_blank" rel="noopener noreferrer">GitHub Sponsors</a>, una vez o todos los meses.</dd>
<dt>Problemas e ideas</dt><dd>Si algo no anda o tenés una mejora para próximas versiones, escribinos a <a href="mailto:info@xekuoia.com">info@xekuoia.com</a>.</dd>
</dl></section>`},
en:{title:'How to use xekuoia',nav:[['h-que','What it is'],['h-pantalla','The screen'],['h-primero','Your first loop'],['h-capas','Layers'],['h-efectos','Effects and motion'],['h-sonido','Sound'],['h-vivo','Playing live'],['h-guardar','Export and save'],['h-atajos','Shortcuts'],['h-seguridad','Security and privacy'],['h-acerca','About']],
body:`
<section id="h-que"><h3>What it is</h3>
<p>xekuoia is a visual instrument that runs in the browser. You combine layers (images, videos, text, 3D objects, drawings), add effects and animate them in a loop you can export as a video or project live. Nothing to install, no account needed.</p></section>

<section id="h-pantalla"><h3>The screen</h3>
<dl>
<dt>Top bar</dt><dd>The project name, Style (ready-made starting points), the format (9:16, 16:9 or 1:1), the tempo and loop length, language, record moves, Sound, MIDI, Output and full screen.</dd>
<dt>Monitor</dt><dd>The live result. Drop your files here.</dd>
<dt>Transport</dt><dd>Play, the loop timeline, Capture frame and Export.</dd>
<dt>Bank</dt><dd>Your loaded files (images, videos, 3D objects and the audio track) and the field for Giphy links.</dd>
<dt>Panel</dt><dd>Layers on top. Below, the effect families and the inspector with the knobs of whatever you selected. Drag its edges to make it bigger.</dd>
</dl></section>

<section id="h-primero"><h3>Your first loop</h3>
<ol class="steps">
<li>In <b>Start from</b> pick <b>None (black)</b> to start from zero, on a black canvas, and pick the <b>9:16</b> format for a reel.</li>
<li>Click <b>+ Layer</b> and choose <b>Background</b>. In the inspector pick the <b>Gradient</b> style and your colors.</li>
<li>Drop an image or a video on the monitor. It comes in as a Media layer above the background.</li>
<li>Click <b>+ Layer</b>, choose <b>Text</b>, type a phrase and try fonts. Leave Entrance on <b>Word by word</b>.</li>
<li>With the text selected, open the <b>Color</b> family and turn on <b>Glow and halation</b> with the dot in the effect’s corner.</li>
<li>Animate something: click the name under the text’s <b>Scale</b> knob and choose <b>Wave</b>. Now the text breathes with the loop.</li>
<li>Press <kbd>Space</kbd> to watch it run. When you like it, click <b>Export</b> and then <b>Save MP4</b>. Also save the project with <kbd>Ctrl</kbd> <kbd>S</kbd> so you can keep working another day.</li>
</ol></section>

<section id="h-capas"><h3>Layers</h3>
<p>The layer at the top of the list is the one in front. Drag from the six dots to reorder, use the eye to hide a layer and the cross to delete it. Each layer has <b>Blend</b> (how it mixes with what’s below) and <b>Mask</b> (show only where the layer below has shape or light).</p>
<dl>
<dt>Background</dt><dd>Cutouts, blobs, gradient or solid color.</dd>
<dt>Media</dt><dd>Images, videos and Giphy GIFs.</dd>
<dt>3D object</dt><dd>OBJ, GLB or STL models, and SVG logos that extrude on their own. Move them by dragging on the monitor; with <kbd>Shift</kbd> they turn, with <kbd>Alt</kbd> they roll and the wheel brings them closer. Auto rotation sets whether it spins or stays still. The <b>Realistic</b> material uses the metals, relief and lights in the GLB. If the model has moving parts, like the Cóndor ship, its controls come first and the 8 knobs of the controller move them.</dd>
<dt>Drawing</dt><dd>Paint on the monitor with brush, marker, pencil, spray or eraser. With a tablet, pressure changes the thickness. It can draw itself over the loop.</dd>
<dt>Nodes</dt><dd>Line-and-dot networks, like a line-and-dot logo. Draw with the mouse or the tablet pen: corners become nodes and taps add them one at a time. Pick the stroke (curve, circuit, lightning, dotted), the node shape, the palette and effects like neon, plexus, sparks, explosion, copies and kaleidoscope symmetry. Pen pressure changes the size of each node.</dd>
<dt>Ink</dt><dd>Liquid ink you push by dragging the mouse or the pen on the monitor, or that moves on its own to the beat.</dd>
<dt>3D Shape</dt><dd>A 3D shape built in steps, like Blender’s Geometry Nodes. Pick a base (circle, polygon, cube, sphere, torus or your own model) and up to three steps: subdivide, extrude, copy on points, spiral, grid, twist, noise or break apart. Recipes are ready-made starting points.</dd>
<dt>Pattern</dt><dd>A repeating pattern of shapes or of your own logo.</dd>
<dt>Text</dt><dd>Kinetic type on the beat, with built-in fonts or Google Fonts.</dd>
<dt>Visualizer</dt><dd>Bars or waves that draw the sound.</dd>
</dl><p><b>Corner mapping</b> (in the Distortion family) warps a layer or the whole output by moving its four corners on the monitor, to fit the image on a wall, a cloth or an object. With <b>Only on the live output</b>, the monitor stays straight and only what goes to the projector is warped.</p></section>

<section id="h-efectos"><h3>Effects and motion</h3>
<p>Each layer has its own effects, and the <b>Main output</b> applies effects over everything. They come in five families: Time, Motion, Distortion, Color and Texture. Turn an effect on with the dot in its corner and adjust it with its knobs.</p>
<p>To transform a photo a lot: <b>Kaleidoscope</b>, <b>Endless tunnel</b>, <b>Feedback</b>, <b>Deform with layer</b> (another layer melts it, even when hidden), <b>Block glitch</b>, <b>Scanner</b>, <b>Image in letters</b>, <b>Acid color</b>, <b>Beat hit</b>, <b>Planet</b>, <b>Melt</b> and <b>Light rays</b>. You can combine them.</p>
<p>Any knob can be animated: click the name underneath and choose a mode.</p>
<dl>
<dt>Fixed</dt><dd>Stays where you left it.</dd>
<dt>Ramp</dt><dd>Goes from one value to another over the loop.</dd>
<dt>Wave</dt><dd>Goes back and forth, smoothly.</dd>
<dt>Pulse</dt><dd>Hits on the tempo.</dd>
<dt>Audio</dt><dd>Follows the sound: all, lows, mids or highs.</dd>
</dl>
<p>With <b>Record moves</b> (<kbd>G</kbd>) you turn knobs while it plays and they get recorded; you’ll find them in the Automation tab.</p></section>

<section id="h-sonido"><h3>Sound</h3>
<p>In <b>Sound</b> you choose what the app listens to: a <b>Track</b> (plays and is included in the export), the <b>Live input</b> (microphone or audio interface) or <b>Computer audio</b> (whatever is playing on the PC). To make something react, set a knob to Audio mode and pick the band.</p></section>

<section id="h-vivo"><h3>Playing live</h3>
<dl>
<dt>MIDI</dt><dd>Plug the controller in by USB and in <b>MIDI</b> click <b>Set up my controller</b>. Knobs move the layer or effect you have open, pads turn effects on, keys show a single layer and chords push the effects harder.</dd>
<dt>No controller</dt><dd>With keys turned on in the MIDI panel, the number keys 1 to 9 show each layer.</dd>
<dt>Scenes</dt><dd>A scene is a snapshot of the look: the layers, which ones are visible, their knobs and their effects. It doesn’t keep the tempo, the loop, the format or the sound. You have 16 and they are saved inside the project.<br>Below the monitor, under <b>Pads</b>, switch from <b>Edit</b> to <b>Scenes</b> (or press <kbd>M</kbd>): the bar shows the 16 scenes in two rows of 8, just like the controller’s pads. <b>+ Save scene</b> saves what you see in the first free slot; clicking an empty slot saves too. Hovering a scene shows <b>Update</b> (replace it with what you see) and <b>Delete</b>.<br>If you change something after loading a scene, its slot turns dashed with a dot: it has unsaved changes. Update it to keep them; tapping it again brings it back as it was.<br>With the controller, in Scenes mode: an empty pad saves, a full pad goes to that scene, and holding the pad of the playing scene for 1 second saves its changes. Without a controller, in Scenes mode the keyboard does what the pads do: <kbd>1</kbd> to <kbd>8</kbd> are scenes 1 to 8 and <kbd>Q</kbd> to <kbd>I</kbd> are 9 to 16 (each slot shows its key); the numeric keypad goes 1 to 9 and its <kbd>0</kbd> is 10. Holding the key also updates. In Edit mode the pads pick families and switch effects, as always. <kbd>Shift</kbd> + <kbd>1</kbd> to <kbd>8</kbd> also goes to scenes 1 to 8. <b>Transition</b> picks a hard cut or a 1 to 8 beat fade.<br><b>Start from</b> (at the top) are not scenes: they are starting templates and replace everything.</dd>
<dt>Record the show</dt><dd><b>Record video</b> (next to Capture frame) captures what the monitor shows, with the sound, while you play, with no length limit. In Chrome or Edge you pick where to save it before starting and it’s written straight to disk, so it doesn’t fill memory and, if something cuts out, everything recorded up to then stays in the file. Normal quality takes about 2.8 GB per hour; Light, half. Don’t switch tabs while recording.</dd>
<dt>Output</dt><dd>Opens a window for the projector or a second screen. Move it to that screen and press <kbd>F</kbd> to fill it.</dd>
</dl></section>

<section id="h-guardar"><h3>Export and save</h3>
<dl>
<dt>Export</dt><dd>Makes a Full HD MP4 of the loop, with the track if you loaded one. Capture frame saves a PNG image.</dd>
<dt>Save project</dt><dd>A light file (.json) with layers, effects and animations. Your files aren’t inside: when you open it, the app asks you to drop them in again.</dd>
<dt>Save with files</dt><dd>A .zip with everything together, for another computer or as a backup.</dd>
<dt>Open</dt><dd>From the project button or by dropping the file on the monitor. It opens with only the Background showing (or black, if there is none) and the other layers hidden, effects ready: launch them with the eye, the keys or the scenes.</dd>
</dl>
<p>Every session starts fresh: if you close the tab without saving, the work is lost. The orange dot next to the project name means there are unsaved changes.</p></section>

<section id="h-atajos"><h3>Shortcuts</h3>
<table class="keys"><tbody>
<tr><td><kbd>Space</kbd></td><td>Play or pause</td></tr>
<tr><td><kbd>G</kbd></td><td>Record moves</td></tr>
<tr><td><kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd> <kbd>T</kbd> <kbd>Y</kbd> <kbd>U</kbd> <kbd>I</kbd></td><td>Tabs: the layer, Time, Motion, Distortion, Color, Texture, Active and Automation. Press the same key again to jump to the next effect that’s on in that family, with its knobs at hand.</td></tr>
<tr><td><kbd>M</kbd></td><td>Pads in Edit or Scenes mode</td></tr><tr><td><kbd>1</kbd> to <kbd>8</kbd>, <kbd>Q</kbd> to <kbd>I</kbd></td><td>In Scenes mode: scenes 1 to 16 (the numeric keypad too)</td></tr><tr><td><kbd>Shift</kbd> <kbd>1</kbd> to <kbd>8</kbd></td><td>Go to a scene</td></tr>
<tr><td><kbd>F</kbd></td><td>Full screen</td></tr>
<tr><td><kbd>1</kbd> to <kbd>9</kbd></td><td>Show a single layer (with keys turned on)</td></tr>
<tr><td><kbd>Ctrl</kbd> <kbd>S</kbd></td><td>Save project</td></tr>
<tr><td><kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>S</kbd></td><td>Save with files</td></tr>
<tr><td><kbd>Ctrl</kbd> <kbd>O</kbd></td><td>Open project</td></tr>
<tr><td><kbd>Ctrl</kbd> <kbd>Z</kbd></td><td>Undo the last stroke of a drawing or a node network</td></tr>
<tr><td><kbd>Esc</kbd></td><td>Close panels and windows</td></tr>
</tbody></table>
<p class="fine">On a Mac, <kbd>Cmd</kbd> instead of <kbd>Ctrl</kbd>.</p></section>

<section id="h-seguridad" class="safe"><h3>Security and privacy</h3>
<dl>
<dt>Everything happens on your computer</dt><dd>Your images, videos, music, models and drawings aren’t uploaded to any server. No accounts, analytics or tracking.</dd>
<dt>How the browser stores things</dt><dd>While the tab is open, your files live in memory. When you close or reload it, nothing of your work stays saved: to pick it up later, save the project. Between sessions the browser only remembers preferences: language, panel sizes, brush, and the MIDI and keys setup.</dd>
<dt>What goes out to the internet</dt><dd>Only three things: fonts from Google Fonts (Google sees your IP address and which font you asked for), Giphy GIFs when you paste a link, and the video exporter, which downloads when you export and is checked against a fingerprint before it runs. If you’re offline, the app tells you.</dd>
<dt>Permissions</dt><dd>MIDI: it only reads notes and knobs, without the SysEx permission, so it never writes to or reprograms your controller. Microphone and computer audio: only when you choose them; the sound is analyzed on the spot and isn’t recorded or sent anywhere. You can remove any permission from the padlock next to the address.</dd>
<dt>Other people’s projects</dt><dd>When you open a project, the app checks every value before using it, so a file built with bad intentions can’t run code.</dd>
<dt>One tip</dt><dd>Use your original copy of xekuoia. If Chrome ever asks to “control and reprogram MIDI devices”, say no: xekuoia never asks for that.</dd>
</dl></section>

<section id="h-acerca" class="about"><h3>About xekuoia</h3>
<p>xekuoia was created by <a href="https://www.instagram.com/giocasabona/" target="_blank" rel="noopener noreferrer">Gio Casabona</a>, founder and lead developer.</p>
<dl>
<dt>Official site</dt><dd><a href="https://xekuoia.com" target="_blank" rel="noopener noreferrer">xekuoia.com</a></dd>
<dt>Instagram</dt><dd><a href="https://www.instagram.com/xekuoia/" target="_blank" rel="noopener noreferrer">@xekuoia</a></dd>
<dt>License</dt><dd>Open source under the <a href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noopener noreferrer">GPL-3.0</a> license: you can use, study and modify it, and any modified version must stay free and keep the credit. The xekuoia name and logo are not covered by the license.</dd>
<dt>Source code</dt><dd><a href="https://github.com/xekuoia/xekuoia" target="_blank" rel="noopener noreferrer">github.com/xekuoia/xekuoia</a></dd>
<dt>Support development</dt><dd>xekuoia is free. If it helps you and you want it to keep growing, you can chip in through <a href="https://github.com/sponsors/xekuoia" target="_blank" rel="noopener noreferrer">GitHub Sponsors</a>, once or every month.</dd>
<dt>Issues and ideas</dt><dd>If something doesn’t work or you have an improvement for future versions, write to <a href="mailto:info@xekuoia.com">info@xekuoia.com</a>.</dd>
</dl></section>`}};
function drawHelp(){const h=HELP[LANG]||HELP.es,box=$('#helpBox');if(!box)return;
  $('#helpT').textContent=h.title;$('#helpNav').innerHTML=h.nav.map(([id,n])=>`<a href="#${id}" data-goto="${id}">${esc(n)}</a>`).join('');$('#helpBody').innerHTML=h.body;
  }
function openHelp(){drawHelp();const v=$('#help');v.classList.add('open');$('#helpBody').scrollTop=0;setTimeout(()=>$('#helpClose').focus(),30);}
function closeHelp(){const v=$('#help');if(!v.classList.contains('open'))return;v.classList.remove('open');$('#helpBtn').focus();}
if(!OUT){
  $('#helpBtn').addEventListener('click',openHelp);$('#helpClose').addEventListener('click',closeHelp);
  $('#help').addEventListener('click',e=>{if(e.target===e.currentTarget)closeHelp();const a=e.target.closest('[data-goto]');if(a){e.preventDefault();$('#'+a.dataset.goto)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#help').classList.contains('open'))closeHelp();});
}


/* ================= gentle notice for phones and browsers without full support ================= */
if(!OUT){(()=>{let seen=false;try{seen=localStorage.getItem('xekuoia-compat')==='1';}catch(e){}if(seen)return;
  const mobile=/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<820);
  const miss=[];if(!navigator.requestMIDIAccess)miss.push('midi');if(!('VideoEncoder' in window))miss.push('export');if(!gl)miss.push('gl');
  if(!mobile&&!miss.length)return;
  const msg=mobile?'xekuoia está pensada para la compu: en el celular la pantalla queda chica y no hay MIDI. Para usarla de verdad, abrila en Chrome o Edge desde una computadora.'
    :miss.includes('gl')?'Este navegador no puede dibujar los efectos. Abrí xekuoia en Chrome o Edge desde la compu.'
    :miss.length===2?'xekuoia funciona mejor en Chrome o Edge. En este navegador no van a andar el MIDI ni la exportación a video.'
    :miss[0]==='midi'?'xekuoia funciona mejor en Chrome o Edge. En este navegador no va a andar el controlador MIDI.':'xekuoia funciona mejor en Chrome o Edge. En este navegador puede fallar la exportación a video.';
  const el=document.createElement('div');el.className='compat';el.setAttribute('role','status');el.innerHTML=`<p>${esc(msg)}</p><button class="btn solid" type="button">Entendido</button>`;
  document.body.append(el);requestAnimationFrame(()=>el.classList.add('show'));
  el.querySelector('button').onclick=()=>{try{localStorage.setItem('xekuoia-compat','1');}catch(e){}el.classList.remove('show');setTimeout(()=>el.remove(),300);};})();}

/* ================= exporter library, checked against a fixed fingerprint before it runs =================
   it travels inside this same file (script#mbLib) so export works without internet; the CDN copy is only a fallback
   for views that do not allow running it from inside (same version, same fingerprint) */
const MB_URL='https://cdn.jsdelivr.net/npm/mediabunny@1.65.2/dist/bundles/mediabunny.min.mjs',MB_SRI='sha384-T8lmpVp710kO8OFEAS/UhBhlhU102lbCXVAGQN/ctafcLzmcPchyQNH1AAqJntUX';
let MBP=null;
async function loadLocalExporter(){const el=document.getElementById('mbLib');if(!el||!crypto?.subtle)return null;const src=el.textContent;
  const d=await crypto.subtle.digest('SHA-384',new TextEncoder().encode(src));const fp='sha384-'+btoa(String.fromCharCode(...new Uint8Array(d)));
  if(fp!==MB_SRI)return null;const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
  try{return await import(u);}catch(e){return null;}finally{URL.revokeObjectURL(u);}}
function loadRemoteExporter(){return new Promise((res,rej)=>{const sc=Object.assign(document.createElement('script'),{type:'module',src:MB_URL,integrity:MB_SRI,crossOrigin:'anonymous'});
  sc.onload=()=>import(MB_URL).then(res,rej);sc.onerror=()=>rej(new Error(navigator.onLine?'no se pudo verificar el exportador. Probá de nuevo más tarde':'no hay conexión a internet para cargar el exportador'));document.head.append(sc);});}
function loadExporter(){return MBP||=(async()=>{let mb=null;try{mb=await loadLocalExporter();}catch(e){}return mb||await loadRemoteExporter();})().catch(e=>{MBP=null;throw e;});}

/* ================= lighter copies of the videos =================
   with several video layers the cost is decoding: size and frames per second, not the weight of the file. This makes MP4 copies
   (long side up to 1920, 1280 or 960, 30 fps, no sound) inside the browser and swaps them in the bank. The original files are never touched */
const LITE={on:false,conv:null,stop:false};
const LITEW={1920:12e6,1280:7e6,960:2.5e6};
function liteBtns(){const b=$('#liteStop');if(!b)return;b.hidden=!LITE.on;for(const x of $('#liteQ').children)x.disabled=LITE.on;}
function swapClip(item,blob){const i=BIN.indexOf(item);if(i<0)return null;dropMedia(item);BIN.splice(i,1);
  const it=addClip(blob,item.name,item.id,()=>{refreshMedia();if(OUTS.size||childWin)post(clipMsg(it));});BIN.splice(BIN.indexOf(it),1);BIN.splice(i,0,it);return it;}
async function liteOne(MB,item,max,say){
  const input=new MB.Input({formats:MB.ALL_FORMATS,source:new MB.BlobSource(item.blob)});
  try{const tr=await input.getPrimaryVideoTrack();if(!tr)return null;
    const w=await tr.getDisplayWidth(),h=await tr.getDisplayHeight(),st=await tr.computePacketStats(120),codec=await tr.getCodec(),k=Math.min(1,max/Math.max(w,h)),fps=st.averagePacketRate;
    if(await tr.canBeTransparent())return null;
    if(k===1&&fps<=31&&codec==='avc'&&st.averageBitrate<=LITEW[max]*1.6)return null;
    const ev=x=>Math.max(2,Math.round(x*k/2)*2),width=ev(w),height=ev(h),vc=await MB.getFirstEncodableVideoCodec(['avc','vp9'],{width,height});if(!vc)throw new Error('codec');
    const output=new MB.Output({format:new MB.Mp4OutputFormat({fastStart:'in-memory'}),target:new MB.BufferTarget()});
    const conv=LITE.conv=await MB.Conversion.init({input,output,tracks:'primary',copy:false,showWarnings:false,audio:{discard:true},
      video:{width,height,fit:'fill',codec:vc,bitrate:LITEW[max],keyFrameInterval:1,allowTransformationMetadata:false,...(fps>31?{frameRate:30}:{})}});
    if(!conv.isValid)throw new Error('codec');
    conv.onProgress=say;if(LITE.stop)return null;await conv.execute();
    const buf=output.target.buffer;if(!buf||!buf.byteLength)throw new Error('codec');
    if(k===1&&fps<=31&&codec==='avc'&&buf.byteLength>=item.size)return null;
    const f=new File([buf],item.name,{type:'video/mp4'});INMEM.add(f);return f;
  }finally{LITE.conv=null;input.dispose?.();}}
async function liteAll(max,only,info=$('#liteInfo')){if(LITE.on||!LITEW[max])return;const vids=(only||BIN).filter(b=>b.kind==='video'&&!b.remote&&b.blob&&BIN.includes(b));
  if(!vids.length){info.textContent='No hay videos cargados todavía.';return;}
  if(REC.on){toast('Detené la grabación del show antes de aligerar.');return;}
  if(!('VideoEncoder' in window)){info.textContent='Este navegador no puede codificar video. Abrí la app en Chrome o Edge en la compu.';return;}
  if(!only)pause();LITE.on=true;LITE.stop=false;liteBtns();const undo=[];let bad=0;
  try{const MB=await loadExporter();
    for(let i=0;i<vids.length&&!LITE.stop;i++){const item=vids[i],n=`Video ${i+1} de ${vids.length}`;info.textContent=n;
      try{const f=await liteOne(MB,item,max,p=>{info.textContent=`${n}: ${Math.round(p*100)} %`;});if(f&&!LITE.stop){const old=item.blob,it=swapClip(item,f);if(it)undo.push([it.id,old,item.hash]);}}
      catch(e){if(!LITE.stop)bad++;}}
    info.textContent=(LITE.stop?'Cancelado. ':'')+(undo.length?`Videos aligerados: ${undo.length}. Guardá el proyecto para conservarlos.`:LITE.stop?'':bad?'':'Tus videos ya están livianos.')+(bad?` No se pudieron convertir: ${bad}.`:'');
    if(undo.length)toast('Listo, tus videos quedaron más livianos.',{label:'Volver a los originales',fn:()=>{for(const [id,old] of undo){const it=BIN.find(b=>b.id===id);if(it)swapClip(it,old);}info.textContent='Volviste a los videos originales.';}});
  }catch(e){info.textContent='No se pudo aligerar: '+(e.message||e)+'.';}
  finally{LITE.on=false;liteBtns();}}
/* a heavy video that has just been loaded: a card offers the light copy there and then, without stopping what is playing */
const HEAVY={items:[],why:''};
async function heavyWhy(MB,b){const input=new MB.Input({formats:MB.ALL_FORMATS,source:new MB.BlobSource(b.blob)});
  try{const tr=await input.getPrimaryVideoTrack();if(!tr||await tr.canBeTransparent())return '';const w=await tr.getDisplayWidth(),h=await tr.getDisplayHeight(),st=await tr.computePacketStats(120),m=Math.max(w,h),r=[];
    if(m>1920)r.push(m>=3800?'4K':`${w} × ${h}`);if(st.averagePacketRate>31)r.push(`${Math.round(st.averagePacketRate)} cuadros por segundo`);if(!r.length&&st.averageBitrate>25e6)r.push(mb(b.size));return r.join(', ');}
  catch(e){return '';}finally{input.dispose?.();}}
async function heavyCheck(items){items=items.filter(b=>b.kind==='video'&&b.blob);if(OUT||!items.length||!('VideoEncoder' in window))return;
  let MB;try{MB=await loadExporter();}catch(e){return;}
  for(const b of items){const why=await heavyWhy(MB,b);if(why&&BIN.includes(b)){HEAVY.items.push(b);HEAVY.why=why;}}heavyDraw();}
function heavyDraw(){if(LITE.on)return;HEAVY.items=HEAVY.items.filter(b=>BIN.includes(b));const n=HEAVY.items.length,el=$('#heavy');el.classList.toggle('open',!!n);if(!n)return;
  $('#heavyT').textContent=n===1?`Video pesado: ${HEAVY.items[0].name}`:`Videos pesados: ${n}`;
  $('#heavyP').textContent=(n===1?`Es ${HEAVY.why}. `:'')+'Con varias capas puede trabar la salida. La copia liviana no lleva sonido y tu original no se toca.';$('#heavyA').hidden=false;$('#heavyX').textContent='Dejar así';}
async function heavyGo(max){if(LITE.on){toast('Ya se están aligerando otros videos. Esperá a que termine.');return;}if(REC.on){toast('Detené la grabación del show antes de aligerar.');return;}
  const l=HEAVY.items;HEAVY.items=[];$('#heavyT').textContent='Aligerando';$('#heavyA').hidden=true;$('#heavyX').textContent='Cancelar';const info=$('#heavyP');info.textContent='';
  await liteAll(max,l,info);const bad=/No se pud/.test(info.textContent);if(bad)toast(info.textContent);$('#heavy').classList.remove('open');heavyDraw();}
if(!OUT){$('#heavyA').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b)heavyGo(+b.dataset.w);});
  $('#heavyX').addEventListener('click',()=>{if($('#heavyA').hidden){LITE.stop=true;LITE.conv?.cancel().catch(()=>{});}else{HEAVY.items=[];heavyDraw();}});}
if(!OUT){$('#liteQ')?.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b)liteAll(+b.dataset.w);});
  $('#liteStop')?.addEventListener('click',()=>{LITE.stop=true;LITE.conv?.cancel().catch(()=>{});});}

/* ================= projects: media cache, save, open, relink ================= */
const PROJ={name:'Proyecto sin nombre',folder:null,miss:[]};
/* the desktop app saves to a folder; the browser downloads a .zip. Both always carry every file */
const DESK=location.protocol==='app:';
/* files that could not be found when opening and are still in use: they stay in the project, so they are asked for again instead of vanishing */
const usedClips=()=>new Set(clipIds([...S.layers,...SCN.slots.flatMap(s=>s?s.state.layers:[])]));
function missList(){const ids=usedClips();return PROJ.miss.filter(m=>!m.done&&(m.audio?!abuf:ids.has(m.id)&&!BIN.some(b=>b.id===m.id)));}
const IDB={db:null,put(k,v){return this._put(k,v);},get(k){return this._get(k);},_open(){if(this.db)return this.db;this.db=new Promise((res,rej)=>{try{const r=indexedDB.open('xekuoia',1);r.onupgradeneeded=()=>r.result.createObjectStore('media');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);}catch(e){rej(e);}});return this.db;},
  async _put(k,v){const db=await this._open();return new Promise((res,rej)=>{const tx=db.transaction('media','readwrite');tx.objectStore('media').put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);});},
  async _get(k){const db=await this._open();return new Promise((res,rej)=>{const r=db.transaction('media').objectStore('media').get(k);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});},
  async _del(k){const db=await this._open();return new Promise((res,rej)=>{const tx=db.transaction('media','readwrite');tx.objectStore('media').delete(k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});},
  async _keys(){const db=await this._open();return new Promise((res,rej)=>{const r=db.transaction('media').objectStore('media').getAllKeys();r.onsuccess=()=>res(r.result||[]);r.onerror=()=>rej(r.error);});}};
async function hashFile(f,name){try{const part=f.size>2e6?new Blob([f.slice(0,1e6),f.slice(f.size-1e6)]):f;const d=await crypto.subtle.digest('SHA-256',await part.arrayBuffer());
  return 'h'+[...new Uint8Array(d)].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('')+'-'+f.size;}catch(e){return 'n'+(name||f.name||'archivo')+'-'+f.size;}}
let cacheWarned=false;
/* disk care: files over BIG are not copied into the browser; when the browser gives us a handle to the original file
   (drag and drop or the system file picker), only that tiny handle is kept, and after a crash the file is reopened from its place */
const BIG=300*1048576,FH=new WeakMap();
function cacheMedia(hash,blob,name){if(OUT||!hash||!blob)return;const h=FH.get(blob),big=blob.size>BIG;
  if(big&&!h){IDB._del(hash).catch(()=>{});return;}
  const rec={name,type:blob.type,size:blob.size};if(!big)rec.blob=blob;if(h)rec.handle=h;
  IDB.put(hash,rec).catch(()=>{if(!cacheWarned){cacheWarned=true;toast('El navegador no tiene lugar para recordar tus archivos. Guardá el proyecto para no perderlos.');}});}
/* reopen a file from its handle without asking, when the browser already allows it */
async function fromHandle(h,ask){try{if(!h||typeof h.getFile!=='function'||h.kind!=='file')return null;
  let st=await h.queryPermission({mode:'read'});if(st!=='granted'&&ask)st=await h.requestPermission({mode:'read'});if(st!=='granted')return null;
  const f=await h.getFile();FH.set(f,h);return f;}catch(e){return null;}}
function binManifest(){return [...BIN.map(b=>({id:b.id,name:b.name,kind:b.kind,size:b.size||0,type:b.type||'',hash:b.hash||'',url:b.remote?b.url:undefined,thumb:b.thumb||undefined})),
  ...missList().filter(m=>!m.audio).map(({id,name,kind,size,type,hash,url,file,thumb})=>({id,name,kind,size,type,hash,url,file:file||undefined,thumb}))];}
let binT;
function saveBin(){markDirty();}
/* unsaved changes: a dot on the project button, a guard before replacing the project, the browser's own warning on close */
let DIRTY=false,READY=false;
function markDirty(){if(!OUT&&READY)RESCUE.due=true;if(OUT||!READY||DIRTY)return;DIRTY=true;$('#projBtn')?.classList.add('dirty');}
function markClean(){DIRTY=false;if(READY)rescueDrop();$('#projBtn')?.classList.remove('dirty');}
let GUARD=null;
function guard(next){if(!DIRTY){next();return;}GUARD=next;$('#unsaved').classList.add('open');setTimeout(()=>$('#unsZip').focus(),50);}
function closeGuard(){GUARD=null;$('#unsaved').classList.remove('open');}
async function guardGo(save){const next=GUARD;closeGuard();if(save){const ok=await save();if(ok===false)return;}if(next)next();}
function readBin(){try{return JSON.parse(localStorage.getItem('xekuoia-bin')||'null');}catch(e){return null;}}
function resetBin(){for(const b of BIN)dropMedia(b);BIN.length=0;}
/* bring media back: from memory, a bundle, the browser cache or the web; returns what is still missing */
const FILERE=/^media\/[^\\/:*?"<>|]{1,120}$/;
const cleanMedia=m=>m&&typeof m==='object'&&Number.isInteger(+m.id)&&+m.id>0&&+m.id<1e6?{id:+m.id,name:String(m.name||'archivo').slice(0,120),kind:m.kind==='video'?'video':m.kind==='model'?'model':'image',size:Number.isFinite(+m.size)?+m.size:0,
  type:/^(image|video|audio|model)\/[\w.+-]+$/.test(m.type)?m.type:'',hash:/^[\w:.\/-]{1,200}$/.test(m.hash)?m.hash:'',url:typeof m.url==='string'&&/^https:\/\//.test(m.url)?m.url:undefined,file:typeof m.file==='string'&&FILERE.test(m.file)?m.file:'',thumb:typeof m.thumb==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(m.thumb)?m.thumb:undefined}:null;
/* files that come with the project (from its .zip or its folder), by file name; older ones were named by their hash */
function fromBundle(bundle,m){for(const k of [m.file?m.file.slice(6):'',m.hash,m.name])if(k&&Object.hasOwn(bundle,k))return asMedia(bundle[k],m);return null;}
function asMedia(b,m){const f=new File([b],m.name,{type:m.type||b.type||''}),h=FH.get(b);if(h)FH.set(f,h);return f;}
async function restoreMedia(items,audio,bundle={},keep=[]){
  const missing=[];items=(Array.isArray(items)?items:[]).slice(0,2000).map(cleanMedia).filter(Boolean);
  audio=audio&&typeof audio==='object'&&typeof audio.hash==='string'?{name:String(audio.name||'track').slice(0,120),hash:audio.hash.slice(0,200),size:+audio.size||0,file:typeof audio.file==='string'&&FILERE.test(audio.file)?audio.file:''}:null;
  for(const m of items){
    const mem=keep.find(b=>b.hash&&b.hash===m.hash&&b.blob);
    if(mem){addMedia(mem.blob,m.name,m.id,refreshMedia,{hash:m.hash,noCache:true},m.kind);continue;}
    if(m.url){addClipUrl(m.kind,m.url,m.name,m.id,ok=>{if(!ok&&!OUT)PROJ.miss.push({...m,audio:false,fh:null});refreshMedia();});continue;}
    const b=fromBundle(bundle,m);if(b){addMedia(b,m.name,m.id,refreshMedia,{hash:m.hash},m.kind);continue;}
    let rec=null;try{rec=m.hash?await IDB.get(m.hash):null;}catch(e){}
    if(rec&&rec.blob){addMedia(rec.blob,m.name,m.id,refreshMedia,{hash:m.hash,noCache:true},m.kind);continue;}
    const hf=rec&&rec.handle?await fromHandle(rec.handle):null;
    if(hf){addMedia(hf,m.name,m.id,refreshMedia,{hash:m.hash,noCache:true},m.kind);continue;}
    missing.push({...m,audio:false,fh:rec&&rec.handle||null});
  }
  if(audio&&audio.hash){
    if(AHASH===audio.hash&&abuf){}
    else{const own=fromBundle(bundle,audio);let blob=own,rec=null;if(!blob){try{rec=await IDB.get(audio.hash);}catch(e){}if(rec)blob=rec.blob||(rec.handle?await fromHandle(rec.handle):null);}
      if(blob)await loadAudio(blob,{hash:audio.hash,name:audio.name,noCache:!own,quiet:true});else missing.push({...audio,audio:true,kind:'audio',fh:rec&&rec.handle||null});}}
  for(const m of items)if(m.id>=binId)binId=m.id+1;
  saveBin();return missing;
}
function refreshMedia(){buildBin();buildLayers();if(S.tab==='fuente')buildInsp();syncVideos();refresh();}
function projectData(){return {app:'xekuoia',format:1,name:PROJ.name,saved:new Date().toISOString(),state:JSON.parse(JSON.stringify(serial(),(k,v)=>k==='_g'?undefined:v)),
  view:{selL:S.selL,tab:S.tab,selU:S.selU},sceneXf:SCN.xf,scenes:sceneData(),media:binManifest(),audio:abuf&&AHASH?{name:aname,hash:AHASH,size:ABLOB?.size||0}:(m=>m?{name:m.name,hash:m.hash,size:m.size,file:m.file||undefined}:null)(missList().find(m=>m.audio))};}
const projSlug=()=>(PROJ.name||'proyecto').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'proyecto';
/* minimal ZIP (stored, no compression: video and audio are already compressed) */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(u8){let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=CRCT[(c^u8[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
const dosNow=()=>{const d=new Date();return [d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1,Math.max(0,d.getFullYear()-1980)<<9|d.getMonth()+1<<5|d.getDate()];};
/* data: bytes, or a Blob that comes with its crc already worked out (it is not read into memory). Over 4 GB it uses the ZIP64 fields, which Windows and Mac also open */
function makeZip(entries,LIM=0xFFFFFFFE){const enc=new TextEncoder(),parts=[],cen=[],[tm,dt]=dosNow(),M=0xFFFFFFFF;let off=0;
  const x64=v=>{const d=new DataView(new ArrayBuffer(v.length?4+8*v.length:0));if(v.length){d.setUint16(0,1,true);d.setUint16(2,8*v.length,true);v.forEach((n,i)=>d.setBigUint64(4+8*i,BigInt(n),true));}return d.buffer;};
  for(const e of entries){const nm=enc.encode(e.name),d=e.data,len=d.size??d.length,crc=e.crc??crc32(d),bl=len>LIM,bo=off>LIM,xh=x64(bl?[len,len]:[]),xc=x64([...(bl?[len,len]:[]),...(bo?[off]:[])]),ver=bl||bo?45:20,h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,ver,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,crc,true);h.setUint32(18,bl?M:len,true);h.setUint32(22,bl?M:len,true);h.setUint16(26,nm.length,true);h.setUint16(28,xh.byteLength,true);
    parts.push(h.buffer,nm,xh,d);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,ver,true);c.setUint16(6,ver,true);c.setUint16(8,0x0800,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);c.setUint32(16,crc,true);
    c.setUint32(20,bl?M:len,true);c.setUint32(24,bl?M:len,true);c.setUint16(28,nm.length,true);c.setUint16(30,xc.byteLength,true);c.setUint32(42,bo?M:off,true);cen.push(c.buffer,nm,xc);off+=30+nm.length+xh.byteLength+len;}
  const n=entries.length,cs=cen.reduce((a,b)=>a+(b.byteLength??b.length),0),big=off>LIM,tail=[];
  if(big){const z=new DataView(new ArrayBuffer(76));z.setUint32(0,0x06064b50,true);z.setBigUint64(4,44n,true);z.setUint16(12,45,true);z.setUint16(14,45,true);z.setBigUint64(24,BigInt(n),true);z.setBigUint64(32,BigInt(n),true);z.setBigUint64(40,BigInt(cs),true);z.setBigUint64(48,BigInt(off),true);
    z.setUint32(56,0x07064b50,true);z.setBigUint64(64,BigInt(off+cs),true);z.setUint32(72,1,true);tail.push(z.buffer);}
  const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,n,true);end.setUint16(10,n,true);end.setUint32(12,cs,true);end.setUint32(16,big?M:off,true);
  return new Blob([...parts,...cen,...tail,end.buffer],{type:'application/zip'});}
async function readZip(file){const buf=new Uint8Array(await file.arrayBuffer()),dv=new DataView(buf.buffer),out={};let e=-1;
  for(let i=buf.length-22;i>=Math.max(0,buf.length-70000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break;}if(e<0)throw new Error('zip');
  let p=dv.getUint32(e+16,true);const n=Math.min(dv.getUint16(e+10,true),400),dec=new TextDecoder();
  for(let k=0;k<n;k++){if(dv.getUint32(p,true)!==0x02014b50)break;const method=dv.getUint16(p+10,true),size=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
    const name=dec.decode(buf.subarray(p+46,p+46+nl)),start=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);let data=buf.subarray(start,start+size);
    if(start+size>buf.length)throw new Error('zip');
    if(method===8)data=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    out[name]=data;p+=46+nl+xl+cl;}
  return out;}
async function crcBlob(b,step){let c=0xFFFFFFFF;for(let o=0;o<b.size;o+=8388608){const u=new Uint8Array(await b.slice(o,o+8388608).arrayBuffer());for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);step&&step(u.length);}return (c^0xFFFFFFFF)>>>0;}
/* opens a project .zip without loading it whole: each file is a piece of the original */
async function openZip(f){const out=Object.create(null),blank=[],T=Math.max(0,f.size-70000),tail=new DataView(await f.slice(T).arrayBuffer());let e=-1;
  for(let i=tail.byteLength-22;i>=0;i--)if(tail.getUint32(i,true)===0x06054b50){e=i;break;}if(e<0)throw new Error('zip');
  let n=tail.getUint16(e+10,true),cs=tail.getUint32(e+12,true),co=tail.getUint32(e+16,true);const M=0xFFFFFFFF;
  if((n===65535||cs===M||co===M)&&e>=20&&tail.getUint32(e-20,true)===0x07064b50){const at=Number(tail.getBigUint64(e-12,true)),z=new DataView(await f.slice(at,at+56).arrayBuffer());if(z.byteLength<56||z.getUint32(0,true)!==0x06064b50)throw new Error('zip');n=Number(z.getBigUint64(32,true));cs=Number(z.getBigUint64(40,true));co=Number(z.getBigUint64(48,true));}
  n=Math.min(n,2000);if(co+cs>f.size||cs>5e7)throw new Error('zip');
  const cb=await f.slice(co,co+cs).arrayBuffer(),dv=new DataView(cb),dec=new TextDecoder();let p=0;
  for(let k=0;k<n&&p+46<=cb.byteLength;k++){if(dv.getUint32(p,true)!==0x02014b50)break;const method=dv.getUint16(p+10,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true);let size=dv.getUint32(p+20,true),lo=dv.getUint32(p+42,true);
    const name=dec.decode(new Uint8Array(cb,p+46,nl)).replace(/\\/g,'/');
    if(size===M||lo===M)for(let q=p+46+nl,qe=q+xl;q+4<=qe;){const id=dv.getUint16(q,true),l=dv.getUint16(q+2,true);let v=q+4;if(id===1){const next=()=>{if(v+8>q+4+l)throw new Error('zip');const x=Number(dv.getBigUint64(v,true));v+=8;return x;};
      if(dv.getUint32(p+24,true)===M)next();if(size===M)size=next();if(lo===M)lo=next();break;}q+=4+l;}
    p+=46+nl+xl+cl;
    const lh=new DataView(await f.slice(lo,lo+30).arrayBuffer());if(lh.byteLength<30||lh.getUint32(0,true)!==0x04034b50)throw new Error('zip');
    const at=lo+30+lh.getUint16(26,true)+lh.getUint16(28,true);if(at+size>f.size)throw new Error('zip');if(!size)continue;let b=f.slice(at,at+size);
    if(method===8)b=await new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();else if(method!==0)continue;
    if(name==='media/')blank.push(b);else out[name]=b;}
  return {files:out,blank};}
/* names that Windows, Mac and Linux accept, with the right extension, so the media folder can be opened with any player */
const EXT={'video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov','video/x-matroska':'mkv','video/x-m4v':'m4v','image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif','image/svg+xml':'svg','audio/mpeg':'mp3','audio/wav':'wav','audio/x-wav':'wav','audio/ogg':'ogg','audio/mp4':'m4a','audio/x-m4a':'m4a','audio/aac':'aac','audio/flac':'flac','model/x-xekuoia-obj':'xkobj','font/woff2':'woff2'};
function mediaFile(name,type,used){const m=/^(.*)\.([A-Za-z0-9]{1,5})$/.exec(name)||[0,name,''];
  const ext=EXT[type]||m[2].toLowerCase()||'bin',base=m[1].normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w ()-]+/g,'-').replace(/^[-. ]+|[-. ]+$/g,'').slice(0,60).trim()||'archivo';
  let n=/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(base)?base+'-':base,k=2,f=`${n}.${ext}`;while(used.has(f.toLowerCase()))f=`${n} (${k++}).${ext}`;used.add(f.toLowerCase());return 'media/'+f;}
/* the first copy that can still be read: the one in use, the one kept by the browser, the original in its place, the one in the project folder */
async function mediaBlob(b,m){const ok=async f=>{try{if(f&&f.size){await f.slice(f.size-1).arrayBuffer();return f;}}catch(e){}return null;};
  let f=await ok(b);if(f)return f;let rec=null;try{rec=m.hash&&await IDB.get(m.hash);}catch(e){}
  f=await ok(rec&&rec.blob)||await ok(rec&&rec.handle&&await fromHandle(rec.handle));if(f||!PROJ.folder)return f;
  try{const md=await PROJ.folder.getDirectoryHandle('media');for await(const h of md.values())if(h.kind==='file'){const x=await h.getFile();if(x.size===m.size&&await hashFile(x,'')===m.hash)return x;}}catch(e){}return null;}
/* a clip that came from a link is downloaded, so the project doesn't need internet */
async function linkBlob(m){try{const f=await fetch(m.url,{credentials:'omit',referrerPolicy:'no-referrer'});if(!f.ok)return null;const b=await f.blob();return b.size&&(m.kind==='video'?/^video\//:/^image\//).test(b.type)?b:null;}catch(e){return null;}}
/* Google fonts travel too: the latin files, as they come */
const FONTF=new Map();
async function fontBlob(name){if(FONTF.has(name))return FONTF.get(name);const r=await gfCss(name),u=r.css&&[...r.css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)\s]+\.woff2)\)/g)].pop();if(!u)return null;
  try{const f=await fetch(u[1],{credentials:'omit',referrerPolicy:'no-referrer'});if(!f.ok)return null;const b=new Blob([await f.arrayBuffer()],{type:'font/woff2'});FONTF.set(name,b);return b;}catch(e){return null;}}
async function openFonts(list,bundle){for(const x of (Array.isArray(list)?list:[]).slice(0,30)){if(!x||typeof x.name!=='string'||!FONTNAME.test(x.name)||typeof x.file!=='string'||!FILERE.test(x.file)||FONTF.has(x.name)||BUILTIN_FONTS.includes(x.name))continue;
    const k=x.file.slice(6),b=Object.hasOwn(bundle,k)?bundle[k]:null;if(!b||b.size>2e7)continue;
    try{const buf=await b.arrayBuffer(),ff=new FontFace(x.name,buf);await ff.load();document.fonts.add(ff);FONTF.set(x.name,new Blob([buf],{type:'font/woff2'}));if(!FONTS[x.name])FONTS[x.name]='400';if(!FONT_LIST.includes(x.name))FONT_LIST.push(x.name);}catch(e){}}}
/* the project and the files it needs, each with its name inside media/ */
async function projectPack(){for(const b of BIN)if(b.blob&&!b.hash)b.hash=await hashFile(b.blob,b.name);
  const data=projectData(),files=[],miss=[],used=new Set(),seen=new Map(),all=[...data.media,...(data.audio?[data.audio]:[])];
  for(const m of all){const au=m===data.audio;let b;
    if(m.url){b=await linkBlob(m);if(b){m.size=b.size;m.type=b.type;m.hash=await hashFile(b,m.name);delete m.url;}}else b=await mediaBlob(au?ABLOB:BIN.find(x=>x.id===m.id)?.blob,m);
    if(!b){miss.push(m.name);if(!PROJ.miss.some(x=>!x.done&&(au?x.audio:x.id===m.id)))PROJ.miss.push({...m,audio:au,kind:au?'audio':m.kind,fh:null});continue;}
    if(m.hash&&seen.has(m.hash)){m.file=seen.get(m.hash);continue;}
    m.file=mediaFile(m.name,m.type||b.type,used);seen.set(m.hash,m.file);files.push({name:m.file,data:b,id:m.id});}
  data.fonts=[];for(const n of S.gfonts){const b=await fontBlob(n);if(!b){miss.push('fuente '+n);continue;}const file=mediaFile('fuente '+n,'font/woff2',used);data.fonts.push({name:n,file});files.push({name:file,data:b});}
  return {data,files,miss,total:files.reduce((a,f)=>a+f.data.size,0)};}
/* saved, but something is not inside: say what and offer to look for it. The project stays marked as unsaved */
function missNote(miss){const l=PROJ.miss.filter(m=>!m.done&&miss.includes(m.name));toast(`Se guardó, pero ${miss.length===1?'falta':'faltan'}: ${miss.slice(0,4).join(', ')}${miss.length>4?` y ${miss.length-4} más`:''}.`,l.length?{label:'Buscar',fn:()=>openRelink(l)}:undefined);}
const LEEME='Este es un proyecto de xekuoia (https://xekuoia.com/app).\r\n\r\nPara abrirlo: en xekuoia, tocá el nombre del proyecto, arriba a la izquierda, y elegí "Abrir proyecto". También podés soltar el .zip o la carpeta sobre el monitor.\r\n\r\nNo hace falta descomprimir el .zip. Si lo descomprimís, abrí la carpeta entera: project.json busca tus archivos en la carpeta media.\r\n';
let SAVING=false;
async function saveProjectZip(){if(SAVING)return false;SAVING=true;
  try{toast('Armando el paquete…');const {data,files,miss,total}=await projectPack();
    let done=0;for(const f of files)f.crc=await crcBlob(f.data,n=>{done+=n;if(total>5e7)toast(`Armando el paquete… ${Math.round(done/total*100)} %`);});
    const enc=new TextEncoder();
    await saveFile(`${projSlug()}.xekuoia.zip`,makeZip([{name:'project.json',data:enc.encode(JSON.stringify(data))},{name:'LEEME.txt',data:enc.encode(LEEME)},...files]),toast);
    if(miss.length){missNote(miss);return false;}markClean();
  }catch(e){toast('No se pudo armar el paquete: un archivo dejó de estar disponible. Si estaba en un pendrive, conectalo.');return false;}finally{SAVING=false;}}
/* a project as a folder: project.json and media/ next to it. Saving again writes only what changed */
const canFolder=()=>typeof window.showDirectoryPicker==='function'&&window.self===window.top;
const DIRKEY='~carpeta';
async function saveProjectFolder(copy){if(SAVING)return false;let dir=null,ask=copy;
  const usable=async d=>{try{if(!d||typeof d.values!=='function')return false;if(await d.queryPermission({mode:'readwrite'})!=='granted'&&await d.requestPermission({mode:'readwrite'})!=='granted')return false;await d.values().next();return true;}catch(e){return false;}};
  try{if(!copy&&PROJ.folder){if(await usable(PROJ.folder))dir=PROJ.folder;else ask=true;}
    if(!dir){let where=null;if(!ask)try{const d=await IDB._get(DIRKEY);if(await usable(d))where=d;}catch(e){}
      if(!where){if(!copy)toast('Elegí dónde guardar tus proyectos. Te lo pregunto solo esta vez.');where=await showDirectoryPicker({id:'xekuoia-proyectos',mode:'readwrite',startIn:'documents'});if(!copy)IDB._put(DIRKEY,where).catch(()=>{});}
      for(let k=1;k<100&&!dir;k++){const n=projSlug()+(k>1?'-'+k:'');try{await where.getDirectoryHandle(n);continue;}catch(e){if(e.name==='TypeMismatchError')continue;if(e.name!=='NotFoundError')throw e;}
        dir=await where.getDirectoryHandle(n,{create:true});}}
  }catch(e){if(e&&e.name==='AbortError')return false;toast('No se pudo usar esa carpeta. Probá con otra, por ejemplo dentro de Documentos.');return false;}
  if(!dir)return false;SAVING=true;
  try{toast('Guardando en la carpeta…');const {data,files,miss,total}=await projectPack(),md=await dir.getDirectoryHandle('media',{create:true});let done=0;
    const put=async(d,n,b)=>{const w=await(await d.getFileHandle(n,{create:true})).createWritable();try{await w.write(b);await w.close();}catch(e){try{await w.abort();}catch(x){}throw e;}};
    /* a name that is taken by a different file gets another one: what is in the folder is never written over */
    for(const f of files){let n=f.name.slice(6),same=false;const base=n;for(let k=2;k<100;k++){let old=null;try{old=await(await md.getFileHandle(n)).getFile();}catch(e){}if(!old)break;
        if(old.size===f.data.size&&await hashFile(old,'')===await hashFile(f.data,'')){same=true;break;}n=base.replace(/(\.\w+)$/,` v${k}$1`);}
      if(n!==base)for(const m of [...data.media,...(data.audio?[data.audio]:[])])if(m.file===f.name)m.file='media/'+n;
      if(!same)await put(md,n,f.data);
      /* the big ones, which the browser doesn't copy, are used from the project folder from now on, not from where they were */
      if(!copy&&f.data.size>BIG){const h=await md.getFileHandle(n),x=asMedia(await h.getFile(),{name:f.data.name||n,type:f.data.type});FH.set(x,h);const b=f.id?BIN.find(b=>b.id===f.id):null;if(b){b.blob=x;cacheMedia(b.hash,x,b.name);}else if(f.data===ABLOB){ABLOB=x;cacheMedia(AHASH,x,aname);}}
      done+=f.data.size;if(total>5e7)toast(`Guardando en la carpeta… ${Math.round(done/total*100)} %`);}
    await put(dir,'project.json',JSON.stringify(data));await put(dir,'LEEME.txt',LEEME);if(!copy)PROJ.folder=dir;
    if(miss.length){missNote(miss);return false;}if(!copy)markClean();toast(copy?`Copia guardada en la carpeta ${dir.name}.`:`Proyecto guardado en la carpeta ${dir.name}.`);
  }catch(e){toast(e&&e.name==='QuotaExceededError'?'No hay lugar en ese disco para guardar el proyecto.':'No se pudo guardar en la carpeta. Fijate que haya lugar y que el disco siga conectado.');return false;}finally{SAVING=false;}}
const saveProject=()=>DESK&&canFolder()?saveProjectFolder():saveProjectZip();
/* in the desktop app, the system dialog with the .json and .zip files; what was chosen arrives as a drop (see desktop/main.js) */
async function pickProject(){const ask=window.xekuoiaPC?.pickProject;if(!ask)return openProjectFolder();let got=false;
  const drop=e=>{e.preventDefault();e.stopImmediatePropagation();if(e.type!=='drop')return;got=true;const f=e.dataTransfer.files[0],hp=e.dataTransfer.items[0]?.getAsFileSystemHandle();
    (async()=>{const h=await hp;if(h&&h.kind==='directory'){toast('Abriendo el proyecto…');openProjectList(await walkDir(h),h);}else if(f&&isProjectFile(f))openProjectFile(f);else toast('Ese archivo no es un proyecto de xekuoia.');})().catch(()=>toast('No se pudo abrir ese proyecto. Arrastrá su carpeta sobre el monitor.'));};
  const ev=['dragenter','dragover','drop'];for(const t of ev)addEventListener(t,drop,true);let r='no';
  try{r=await ask();if(r==='ok'&&!got)await new Promise(f=>setTimeout(f,400));}catch(e){}finally{for(const t of ev)removeEventListener(t,drop,true);}
  if(r&&!got)openProjectFolder();}
const openProject=()=>DESK?guard(pickProject):guard(()=>$('#openIn').click());
/* every file of a folder, two levels down */
async function walkDir(dir,depth=0,path='',out=[]){for await(const h of dir.values()){if(out.length>=2000)break;
  if(h.kind==='directory'){if(depth<2)await walkDir(h,depth+1,path+h.name+'/',out);}else if(!/^\.|\.crswap$/.test(h.name))try{const file=await h.getFile();FH.set(file,h);out.push({path:path+h.name,file});}catch(e){}}return out;}
const isProjJson=p=>/(^|\/)(project|[^/]*\.xekuoia)\.json$/i.test(p);
function bundleOf(list,pj){const at=pj.path.slice(0,pj.path.lastIndexOf('/')+1),b=Object.create(null);for(const x of list)if(x!==pj&&x.path.startsWith(at))b[x.path.slice(x.path.lastIndexOf('/')+1)]=x.file;return b;}
async function openProjectList(list,folder){const deep=x=>x.path.split('/').length,pjs=list.filter(x=>isProjJson(x.path)).sort((a,b)=>deep(a)-deep(b)),pj=pjs[0];
  if(pjs[1]&&deep(pj)>1&&deep(pjs[1])===deep(pj)){toast('Ahí hay varios proyectos. Abrí la carpeta de uno.');return;}
  if(!pj){const z=list.find(x=>/\.xekuoia\.zip$/i.test(x.path));if(z){await openProjectFile(z.file);return;}toast('En esa carpeta no hay un proyecto de xekuoia.');return;}
  let data;try{data=JSON.parse(await pj.file.text());}catch(e){toast('Ese archivo no es un proyecto de xekuoia.');return;}
  if(await openProjectData(data,bundleOf(list,pj))&&folder&&!pj.path.includes('/'))PROJ.folder=folder;}
async function openProjectFolder(){if(!canFolder()){$('#openDirIn').click();return;}
  let d,at=null;try{at=await IDB._get(DIRKEY);}catch(e){}
  try{try{d=await showDirectoryPicker(at?{startIn:at}:{id:'xekuoia-proyectos',startIn:'documents'});}catch(e){if(!at||!e||e.name==='AbortError')throw e;d=await showDirectoryPicker({startIn:'documents'});}}catch(e){if(e&&e.name!=='AbortError')$('#openDirIn').click();return;}
  toast('Abriendo el proyecto…');openProjectList(await walkDir(d),d);}
const isProjectFile=f=>/\.xekuoia\.(json|zip)$/i.test(f.name)||/\.zip$/i.test(f.name)||(f.type==='application/json'||/\.json$/i.test(f.name));
/* a project opens ready to play live: only the Fondo shows (or plain black if it has none) and every other layer waits hidden,
   effects untouched. Only for opening a file: undo and session rescue bring the layers back exactly as they were */
function curtain(st){const ls=(Array.isArray(st.layers)?st.layers:[]).filter(l=>l&&typeof l==='object'&&SRC.includes(l.type)),fs=ls.filter(l=>l.type==='fondo');
  const base=fs.find(l=>l.vis!==false)||fs[0];let n=0;for(const l of ls){if(l!==base)n++;l.vis=l===base;}return n;}
async function openProjectFile(f){
  let data,bundle=Object.create(null);
  try{if(/\.zip$/i.test(f.name)||f.type.includes('zip')){const z=await openZip(f),list=Object.keys(z.files).map(path=>({path,file:z.files[path]})),pj=list.filter(x=>isProjJson(x.path)).sort((a,b)=>a.path.length-b.path.length)[0];if(!pj)throw new Error('x');
      data=JSON.parse(await pj.file.text());bundle=bundleOf(list,pj);
      /* packages from before 23/12/2026 could lose the names of some files; they come in the order of the list */
      if(z.blank.length&&Array.isArray(data?.media))for(const m of data.media)if(m&&!m.hash&&!m.url&&!m.file&&z.blank.length){m.hash='r'+z.blank.length;bundle[m.hash]=z.blank.shift();}}
    else data=JSON.parse(await f.text());}
  catch(e){toast('Ese archivo no es un proyecto de xekuoia.');return;}
  await openProjectData(data,bundle);
}
async function openProjectData(data,bundle){
  if(!data||typeof data!=='object'||data.app!=='xekuoia'||!data.state||typeof data.state!=='object'){toast('Ese archivo no es un proyecto de xekuoia.');return false;}
  const prev=projectData(),keep=BIN.slice(),hid=curtain(data.state);
  await openFonts(data.fonts,bundle);await applyProject(data,bundle,keep);
  toast(`Proyecto abierto: ${PROJ.name}.${hid?' Las capas están ocultas: lanzalas con el ojo o las teclas.':''}`,{label:'Deshacer',fn:()=>applyProject(prev,{},BIN.slice())});return true;
}
async function applyProject(data,bundle={},keep=[]){
  closeHola();pause();for(const sh of SHEETS())closeSheet(sh);const hold=keep.map(b=>({hash:b.hash,blob:b.blob}));
  for(const b of BIN)dropMedia(b,false);BIN.length=0;
  PROJ.folder=null;PROJ.miss=[];hydrate(data.state,true);PROJ.name=typeof data.name==='string'&&data.name.trim()?data.name.slice(0,60):'Proyecto sin nombre';
  const v=data.view||{};S.selL=layerById(v.selL)?v.selL:(S.layers[S.layers.length-1]?.id||'master');S.tab=v.tab||'fuente';S.selU=v.selU||'grano';
  const L=selLayer();if(S.tab==='fuente'){if(L.type==='master')S.tab='tiempo';else S.selU=L.type;}
  if(!data.audio){abuf=null;ENVB=null;ENV=null;AHASH='';ABLOB=null;aname='';}
  loadScenes(data.scenes,data.sceneXf);afterStructural();updateProjBtn();
  const missing=await restoreMedia(data.media,data.audio,bundle,hold);
  for(const b of keep)if(!BIN.some(x=>x.url===b.url))URL.revokeObjectURL(b.url);
  refreshMedia();buildBin();if(OUTS.size||childWin)sendAll();markClean();
  PROJ.miss.push(...missing);if(missing.length)openRelink(missing);mediaTidy();
}
function newProject(){const prev=projectData(),keep=BIN.slice();resetBin();abuf=null;ENVB=null;ENV=null;AHASH='';ABLOB=null;aname='';stopLive();PROJ.folder=null;PROJ.miss=[];PROJ.name='Proyecto sin nombre';
  clearScenes();S.fmt='16:9';blankScene(true);buildBin();drawSound();updateProjBtn();markClean();mediaTidy();
  toast('Proyecto nuevo.',{label:'Deshacer',fn:()=>applyProject(prev,{},keep)});}
/* relink missing files */
const RELINK={open:false,items:[],note:''};
function openRelink(items){RELINK.open=true;RELINK.items=items;RELINK.note='';drawRelink();$('#relink').classList.add('open');}
function closeRelink(){RELINK.open=false;$('#relink').classList.remove('open');}
const mb=n=>n?(n/1048576).toFixed(n<1048576*10?1:0).replace('.',',')+' MB':'';
function drawRelink(){const left=RELINK.items.filter(m=>!m.done);
  $('#relinkBody').innerHTML=`<p>${left.length?`Faltan ${left.length===1?'1 archivo':left.length+' archivos'} de este proyecto. Elegí la carpeta donde están, por ejemplo la del proyecto: los busca adentro y los conecta solos. También podés soltarlos acá.`:'Listo: todos los archivos están reconectados.'}</p>${RELINK.note&&left.length?`<p class="rnote" role="alert">${esc(RELINK.note)}</p>`:''}
   <ul class="rlist">${RELINK.items.map(m=>`<li class="${m.done?'ok':''}">${m.thumb?`<img src="${esc(m.thumb)}" alt="">`:`<span class="ph">${m.audio?'♪':''}</span>`}<span><b>${esc(m.name)}</b><small>${m.done?'Reconectado':(m.audio?'Track de audio':m.kind==='video'?'Video':m.kind==='model'?'Objeto 3D':'Imagen')+(m.size?', '+mb(m.size):'')}</small></span></li>`).join('')}</ul>`;
  $('#relinkPick').hidden=!left.length;$('#relinkPerm').hidden=!left.some(m=>m.fh);$('#relinkDir').hidden=!left.length;$('#relinkClose').textContent=left.length?'Seguir sin estos archivos':'Cerrar';}
/* the permission has to be asked for right on the click, for all the files at once: after the first wait the browser no longer accepts it */
async function relinkPerm(){const todo=RELINK.items.filter(m=>!m.done&&m.fh),asked=todo.map(m=>{try{return m.fh.requestPermission({mode:'read'}).catch(()=>'');}catch(e){return Promise.resolve('');}});let n=0,gone=0;
  for(let i=0;i<todo.length;i++){const m=todo[i];let f=null;try{if(await asked[i]==='granted'){f=await m.fh.getFile();FH.set(f,m.fh);}else f=await fromHandle(m.fh);}catch(e){gone++;}
    if(f){relinkOne(m,f);n++;}}
  const left=RELINK.items.filter(m=>!m.done&&m.fh).length;
  RELINK.note=!left?'':gone===left?'Esos archivos ya no están donde estaban: se movieron, se borraron o falta conectar el disco. Elegí la carpeta donde están ahora.':'El navegador no dio permiso para abrirlos. Elegí la carpeta donde están.';
  relinkEnd(n);}
function relinkOne(m,f){const b=asMedia(f,{name:m.name,type:m.type||f.type});m.done=true;if(m.audio)loadAudio(b,{name:m.name,quiet:true});else addMedia(b,m.name,m.id,refreshMedia,{},m.kind);}
function relinkEnd(n){drawRelink();if(n)refreshMedia();if(RELINK.items.every(m=>m.done))setTimeout(closeRelink,900);}
/* by the name in the project folder, by name and size, and last by content, in case they were renamed */
async function relinkFiles(files){let n=0;const left=()=>RELINK.items.filter(m=>!m.done);RELINK.note='';
  for(const m of left()){const f=(m.file&&files.find(x=>x.name===m.file.slice(6)))||(m.hash&&files.find(x=>x.name===m.hash))||files.find(x=>x.name===m.name&&(!m.size||x.size===m.size));if(f){relinkOne(m,f);n++;}}
  for(const m of left())if(/^h/.test(m.hash)&&m.size)for(const x of files)if(x.size===m.size&&await hashFile(x,'')===m.hash){relinkOne(m,x);n++;break;}
  for(const m of left()){const f=files.find(x=>x.name===m.name);if(f){relinkOne(m,f);n++;}}
  if(left().length)RELINK.note=n?'Conecté '+(n===1?'1 archivo':n+' archivos')+'. Los que quedan no están ahí.':'Ahí no está ninguno de los archivos que faltan.';
  relinkEnd(n);}
async function relinkFolder(){if(!canFolder()){$('#relinkDirIn').click();return;}
  let d;try{d=await showDirectoryPicker({id:'xekuoia-media'});}catch(e){if(e&&e.name!=='AbortError')$('#relinkDirIn').click();return;}
  RELINK.note='Buscando en la carpeta…';drawRelink();relinkFiles((await walkDir(d)).map(x=>x.file));}
function updateProjBtn(){const b=$('#projName');if(b)b.textContent=PROJ.name;}
if(!OUT){
  $('#projBtn').addEventListener('click',e=>{const sh=$('#projSheet');if(sh.classList.contains('open'))closeSheet(sh);else{$('#projNameIn').value=PROJ.name;openSheet(sh,e.currentTarget);drawDisk();}});
  $('#diskFree').addEventListener('click',diskFree);
  const openProj=()=>{const sh=$('#projSheet');if(sh.classList.contains('open'))return;$('#projNameIn').value=PROJ.name;openSheet(sh,$('#diskLbl'));drawDisk();};
  $('#diskLbl').addEventListener('click',openProj);$('#diskLbl').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProj();}});
  $('#projNameIn').addEventListener('input',e=>{PROJ.name=e.target.value.trim()||'Proyecto sin nombre';updateProjBtn();persist();});
  $('#saveProj').addEventListener('click',saveProject);$('#saveCopy').addEventListener('click',()=>saveProjectFolder(true));
  if(DESK){$('#saveHow').textContent='Guarda en tu compu una carpeta con el proyecto, todas sus escenas y una copia de cada video, foto, tema y fuente que usa. No depende de los originales.';$('#saveCopyOpt').hidden=false;$('#openDir').textContent='Abrir proyecto';$('#openProj').hidden=true;$('#openProj').before($('#openDir'));}
  $('#openDir').addEventListener('click',()=>{closeSheet($('#projSheet'));guard(DESK?pickProject:openProjectFolder);});
  const listOf=e=>{const l=[...e.target.files].map(file=>({path:(file.webkitRelativePath||file.name).split('/').slice(1).join('/')||file.name,file}));e.target.value='';return l;};
  $('#openDirIn').addEventListener('change',e=>{const l=listOf(e);if(l.length)openProjectList(l,null);});
  $('#relinkDirIn').addEventListener('change',e=>{const l=listOf(e);if(l.length)relinkFiles(l.map(x=>x.file));});
  $('#relinkDir').addEventListener('click',relinkFolder);
  $('#openIn').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)openProjectFile(f);});
  $('#openProj').addEventListener('click',()=>{closeSheet($('#projSheet'));guard(()=>$('#openIn').click());});
  $('#newProj').addEventListener('click',()=>{closeSheet($('#projSheet'));guard(newProject);});
  $('#unsZip').addEventListener('click',()=>guardGo(saveProject));
  $('#unsDiscard').addEventListener('click',()=>guardGo(null));
  $('#unsCancel').addEventListener('click',closeGuard);
  addEventListener('beforeunload',e=>{if(DIRTY){e.preventDefault();e.returnValue='';}});
  $('#relinkIn').addEventListener('change',e=>{relinkFiles([...e.target.files]);e.target.value='';});
  $('#relinkClose').addEventListener('click',closeRelink);$('#relinkPerm').addEventListener('click',relinkPerm);
  document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase();
    if(k==='s'){e.preventDefault();e.shiftKey&&DESK?saveProjectFolder(true):saveProject();}else if(k==='o'){e.preventDefault();openProject();}});
}
async function restoreSession(){const man=readBin();if(!man)return;const missing=await restoreMedia(man.items,man.audio);refreshMedia();
  PROJ.miss=missing;if(missing.length)toast(`Faltan ${missing.length===1?'1 archivo':missing.length+' archivos'} de la sesión anterior.`,{label:'Reconectar',fn:()=>openRelink(missing)});}

/* ================= welcome: once per browser (or computer, in the desktop app), and never over a session to recover ================= */
const HOLA_KEY='xekuoia-bienvenida';
function openHola(){$('#hola').classList.add('open');setTimeout(()=>$('#hola').focus({preventScroll:true}),50);}
function closeHola(){$('#hola')?.classList.remove('open');}
/* it is marked as seen when it shows; where nothing can be remembered it would come back every time, so it doesn't show */
function holaFirst(){try{if(localStorage.getItem(HOLA_KEY)==='1')return;localStorage.setItem(HOLA_KEY,'1');if(localStorage.getItem(HOLA_KEY)!=='1')return;}catch(e){return;}
  if(!DIRTY&&!document.querySelector('.veil.open,.sheet.open'))openHola();}
if(!OUT){
  $('#holaNew').addEventListener('click',()=>{closeHola();if(DIRTY||BIN.length||PROJ.folder)guard(newProject);});
  $('#holaOpen').addEventListener('click',openProject);
  /* the app is underneath: its keys wait, except to open a project */
  addEventListener('keydown',e=>{const h=$('#hola');if(!h.classList.contains('open')||document.querySelector('.veil.open:not(#hola)'))return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='o')return;e.stopPropagation();
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s')e.preventDefault();
    if(e.key==='Escape')closeHola();
    else if(e.key==='Enter'&&!document.activeElement?.closest('#hola button')){e.preventDefault();$('#holaNew').click();}
    else if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('#holaNew')?$('#holaOpen'):$('#holaNew')).focus();}},true);
  /* files dropped on it go to the app, so it steps aside */
  addEventListener('drop',e=>{if(hasFiles(e))closeHola();},true);
}

/* ================= rescue: autosave, so a crash or a graphics reset doesn't cost the show ================= */
const RESCUE={due:false,busy:null},RESCUE_KEY='~rescate';
function rescueSave(now,force){if(OUT||!READY||(!DIRTY&&!force))return Promise.resolve();if(!now&&!RESCUE.due)return Promise.resolve();
  if(RESCUE.busy)return RESCUE.busy.then(()=>rescueSave(now,force));RESCUE.due=false;
  let rec;try{rec={v:1,at:Date.now(),data:projectData(),live:AUD.mode==='live'&&AUD.an?{dev:AUD.devId||''}:null};}catch(e){return Promise.resolve();}
  return RESCUE.busy=IDB._put(RESCUE_KEY,rec).catch(()=>{}).finally(()=>{RESCUE.busy=null;});}
function rescueDrop(){RESCUE.due=false;return IDB._del(RESCUE_KEY).catch(()=>{});}
const keptHashes=()=>[...BIN.map(b=>b.hash),AHASH,...PROJ.miss.filter(m=>!m.done).map(m=>m.hash)].filter(Boolean);
async function mediaPrune(){try{const ks=await IDB._keys(),keep=keptHashes();for(const k of ks)if(k[0]!=='~'&&!keep.includes(k))await IDB._del(k);}catch(e){}}
/* after a file is removed or the project changes, drop the copies nobody uses (after the undo window) */
let tidyT;function mediaTidy(){if(OUT)return;clearTimeout(tidyT);tidyT=setTimeout(()=>{mediaPrune().then(()=>{diskMeter();if($('#projSheet')?.classList.contains('open'))drawDisk();});},8000);}
/* disk meter in the Project sheet, and a button to free the copies (handles to the original files stay, they weigh nothing) */
const gb=n=>n>=1073741824?(n/1073741824).toFixed(1).replace('.',',')+' GB':n>=1048576?Math.round(n/1048576)+' MB':n>0?'menos de 1 MB':'nada';
async function diskUse(){let n=0;try{for(const k of await IDB._keys()){if(k[0]==='~')continue;const r=await IDB._get(k);if(r&&r.blob&&r.blob.size)n+=r.blob.size;}}catch(e){}return n;}
async function drawDisk(){const el=$('#diskUse');if(!el)return;const n=await diskUse();el.textContent=gb(n);$('#diskFree').disabled=!n;}
async function diskFree(){const before=await diskUse();if(!before)return;
  try{for(const k of await IDB._keys()){if(k[0]==='~')continue;const r=await IDB._get(k);if(!r||!r.blob)continue;
    if(r.handle)await IDB._put(k,{name:r.name,type:r.type,size:r.size||r.blob.size,handle:r.handle});else await IDB._del(k);}}catch(e){}
  await drawDisk();diskMeter();toast(`Listo: se liberaron ${gb(before)}. Si algo se cuelga, la app te va a pedir que vuelvas a abrir esos archivos.`);}
async function rescueOffer(){let rec=null;try{rec=await IDB._get(RESCUE_KEY);}catch(e){holaFirst();return;}
  let auto=false;try{auto=sessionStorage.getItem('xekuoia-auto')==='1';sessionStorage.removeItem('xekuoia-auto');}catch(e){}
  const ok=rec&&typeof rec==='object'&&rec.data&&typeof rec.data==='object'&&rec.data.app==='xekuoia'&&rec.data.state&&typeof rec.data.state==='object'&&Array.isArray(rec.data.state.layers);
  if(!ok){if(rec)rescueDrop();mediaPrune();holaFirst();return;}
  RESCUE.rec=rec;if(auto){rescueApply();return;}
  $('#rescue').classList.add('open');setTimeout(()=>$('#rescYes').focus(),50);}
async function rescueApply(){const rec=RESCUE.rec;RESCUE.rec=null;$('#rescue').classList.remove('open');if(!rec)return;
  await applyProject(rec.data,{},BIN.slice());markDirty();await rescueSave(true,true);mediaPrune();
  const dev=rec.live&&typeof rec.live==='object'&&typeof rec.live.dev==='string'&&rec.live.dev.length<300?rec.live.dev:null;
  if(dev!==null)toast('Sesión recuperada. Tocá Escuchar para volver a tomar el sonido en vivo.',{label:'Escuchar',fn:()=>startLive(dev||undefined)});else toast('Sesión recuperada.');}
function rescueDiscard(){RESCUE.rec=null;$('#rescue').classList.remove('open');rescueDrop();mediaPrune();}
if(!OUT){
  $('#rescYes').addEventListener('click',rescueApply);$('#rescNo').addEventListener('click',rescueDiscard);
  setInterval(()=>{if(!RESCUE.due||RESCUE.busy)return;if(window.requestIdleCallback)requestIdleCallback(()=>rescueSave(),{timeout:1500});else rescueSave();},4000);
  addEventListener('pagehide',()=>{rescueSave(true);});
}

/* ================= live quality: the load meter and automatic resolution ================= */
const LOAD={ema:16.7,slow:0,last:0,shown:0,out:null};
function vivoApply(){setRes(baseRes());resetAllFB();refresh();}
function drawVivo(){const b=$('#vivoQ');if(!b)return;for(const x of b.querySelectorAll('[data-q]'))x.setAttribute('aria-pressed',String(x.dataset.q===VIVO.q));}
/* the meters next to Carga: Disco (what xekuoia keeps on the disk, against what the browser allows) and Video (graphics memory, estimated) */
const fmtB=n=>n>=1073741824?(n/1073741824).toFixed(1).replace('.',',')+' GB':Math.round(n/1048576)+' MB';
function vramNow(){let n=Math.max(0,VRAM.bytes);for(const c of document.querySelectorAll('canvas'))if(c.width*c.height>4e4)n+=c.width*c.height*4;
  for(const b of BIN)if(b.kind==='video'&&b.el&&!b.el.paused&&b.el.videoWidth)n+=b.el.videoWidth*b.el.videoHeight*1.5*6;return n;}
const VBUDGET=(()=>{let r='';try{const x=gl&&gl.getExtension('WEBGL_debug_renderer_info');r=String(x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl?gl.getParameter(gl.RENDERER):'');}catch(e){}
  return (/NVIDIA|GeForce|Radeon(?! Graphics)|RTX|GTX/i.test(r)?4:/Apple M\d (Pro|Max|Ultra)/i.test(r)?6:/Apple/i.test(r)?3:/Intel|UHD|Iris|Mali|Adreno|PowerVR|Radeon Graphics/i.test(r)?1.5:2)*1073741824;})();
const METER={disk:null};
function meter(el,frac,txt){const lvl=frac<.6?'':frac<.85?'mid':'hi';el.className='lp mt '+lvl;el.hidden=false;el.querySelector('s').style.width=Math.max(frac>0?3:0,Math.min(100,frac*100)).toFixed(1)+'%';const v=el.querySelector('u');if(v.textContent!==txt)v.textContent=txt;}
function drawMeters(){if(OUT)return;const v=$('#vramLbl');if(v){const o=LOAD.out&&Date.now()-LOAD.out.at<6000?LOAD.out.vr||0:0,n=vramNow()+o;meter(v,n/VBUDGET,fmtB(n));}
  const d=$('#diskLbl');if(d&&METER.disk)meter(d,METER.disk.quota?METER.disk.usage/METER.disk.quota:0,fmtB(METER.disk.usage));}
async function diskMeter(){if(OUT||!navigator.storage?.estimate)return;try{const e=await navigator.storage.estimate();METER.disk={usage:+e.usage||0,quota:+e.quota||0};drawMeters();}catch(e){}}
if(!OUT){setTimeout(diskMeter,1500);setInterval(diskMeter,4000);}
function drawLoad(){drawMeters();const el=$('#loadLbl');if(!el||OUT)return;const o=LOAD.out&&Date.now()-LOAD.out.at<6000?LOAD.out.ema:0,e=Math.max(LOAD.ema,o);
  const lvl=e<24?'':e<40?'mid':'hi';el.className='lp '+lvl;el.hidden=false;el.innerHTML=`<b></b>${lvl==='hi'?'Carga alta':lvl==='mid'?'Carga media':'Carga baja'}`;}
function loadLoop(now){if(LOAD.last&&document.visibilityState==='visible'){const d=now-LOAD.last;
    if(d<2000){LOAD.ema+=(Math.min(d,250)-LOAD.ema)*.05;const live=OUT||document.fullscreenElement||mirrorOn();
      if(live&&VIVO.q==='auto'&&VIVO.auto>.5&&LOAD.ema>42&&!REC.on&&!SIMFIX){LOAD.slow+=Math.min(d,250);if(LOAD.slow>3000){VIVO.auto=VIVO.auto>.75?.75:.5;LOAD.slow=0;LOAD.ema=20;vivoApply();
        if(!OUT)toast('La compu venía exigida: bajé la resolución para que no se trabe.');}}else LOAD.slow=0;}}
  LOAD.last=now;if(now-LOAD.shown>600){LOAD.shown=now;drawLoad();}requestAnimationFrame(loadLoop);}
requestAnimationFrame(loadLoop);
addEventListener('storage',e=>{if(e.key==='xekuoia-vivo'&&VIVOQ.includes(e.newValue)){VIVO.q=e.newValue;VIVO.auto=1;vivoApply();drawVivo();}});
function drawTope(){const b=$('#topeQ');if(b)for(const x of b.children)x.setAttribute('aria-pressed',String(x.dataset.n===TOPE.v));}
addEventListener('storage',e=>{if(e.key==='xekuoia-tope-video'&&TOPES.includes(e.newValue)){TOPE.v=e.newValue;drawTope();if(OUT)outSyncVideos(false);else syncVideos();}});
if(!OUT){drawTope();$('#topeQ')?.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b||!TOPES.includes(b.dataset.n))return;TOPE.v=b.dataset.n;try{localStorage.setItem('xekuoia-tope-video',TOPE.v);}catch(err){}drawTope();syncVideos();});}
if(!OUT){drawVivo();$('#vivoQ')?.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b||!VIVOQ.includes(b.dataset.q))return;VIVO.q=b.dataset.q;VIVO.auto=1;
  try{localStorage.setItem('xekuoia-vivo',VIVO.q);}catch(err){}drawVivo();vivoApply();});}

/* ================= installable: own window, no tabs or bookmarks, and it opens without internet (only on the web, never from a file) ================= */
if(!OUT&&window.self===window.top&&'serviceWorker' in navigator&&(/(^|\.)xekuoia\.com$/.test(location.hostname)||location.hostname==='localhost')){
  document.head.append(Object.assign(document.createElement('link'),{rel:'manifest',href:'manifest.webmanifest'}));
  navigator.serviceWorker.register('sw.js').catch(()=>{});let ask=null;const b=$('#instBtn');
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;if(b)b.hidden=false;});
  addEventListener('appinstalled',()=>{ask=null;if(b)b.hidden=true;toast('xekuoia quedó instalada. Buscala entre tus programas.');});
  b?.addEventListener('click',()=>{ask?.prompt();});}

/* ================= i18n: Spanish source → English ================= */
const DICT={"Te damos la bienvenida":"Welcome","Tocá imágenes.":"Play images.","Componé en vivo.":"Compose live.","Un instrumento visual libre: sumá fotos, videos, texto y dibujos, y tocalos con el teclado, un controlador MIDI o tu música.":"A free visual instrument: add photos, videos, text and drawings, and play them with your keyboard, a MIDI controller or your music.","Gratis, open source, hecho en Bariloche":"Free, open source, made in Bariloche","Ver la bienvenida":"Show the welcome screen","Planeta":"Planet","Curva la imagen hasta volverla un planeta":"Bends the image into a planet","Agujero":"Hole","Derretir":"Melt","La imagen se cae en hilos":"The image drips down in strands","Cae y vuelve":"Falls and returns","Abajo":"Down","Arriba":"Up","Hilos":"Strands","Desparejo":"Unevenness","Rayos de luz":"Light rays","La luz de la imagen se dispara en rayos":"The light in the image bursts into rays","Oscurecer":"Darken","Realimentación":"Feedback","Estelas que se alejan y cambian de color en cada vuelta":"Trails that drift away and change color on every pass","Qué deja estela":"What leaves a trail","Colores":"Colors","Bordes":"Edges","Cambio de color":"Color shift","Tinte":"Tint","Ondulación":"Ripple","Túnel infinito":"Endless tunnel","Enrolla la imagen en un túnel que avanza":"Rolls the image into a moving tunnel","Avance":"Travel","Torsión":"Twist","Centro oscuro":"Dark center","Escáner":"Scanner","Una línea recorre la imagen y la estira hasta el borde":"A line sweeps the image and stretches it to the edge","Recorrido":"Path","Ida":"One way","Ida y vuelta":"Back and forth","Línea de luz":"Light line","Caleidoscopio":"Kaleidoscope","Espejos: mandala, mitades o mosaico":"Mirrors: mandala, halves or tiles","Espejo doble":"Double mirror","Centro X":"Center X","Centro Y":"Center Y","Deformar con capa":"Deform with layer","Otra capa empuja y derrite esta imagen":"Another layer pushes and melts this image","Deformar con":"Deform with","La misma imagen":"The image itself","Vidrio":"Glass","Empuje":"Push","Podés ocultar la otra capa con el ojo: igual sigue deformando.":"You can hide the other layer with the eye: it keeps deforming.","Color ácido":"Acid color","Bandas de color que circulan según la luz":"Color bands that cycle with the light","Escalones":"Steps","Contorno":"Outline","Fuego":"Fire","Tóxico":"Toxic","Golpe al beat":"Beat hit","Cambia toda la imagen en cada golpe del tempo":"Changes the whole image on every hit of the tempo","Negativo":"Negative","Blanco y negro":"Black and white","Destello":"Flash","Apagón":"Blackout","Congelar":"Freeze","Variado":"Mixed","Cada":"Every","Duración":"Duration","Sigue el tempo y nunca pasa de tres destellos por segundo. Aun así, avisá al público que hay luces intermitentes.":"It follows the tempo and never goes over three flashes per second. Even so, warn the audience about flashing lights.","Glitch de bloques":"Block glitch","Corta la imagen en franjas y bloques corridos al ritmo":"Cuts the image into strips and blocks that shift on the beat","Cambia cada":"Changes every","Corrimiento":"Shift","Franjas":"Strips","Bloques":"Blocks","Imagen en letras":"Image in letters","Escribe la imagen con letras":"Writes the image with letters","Con":"With","Letras xekuoia":"xekuoia letters","Signos":"Symbols","Ceros y unos":"Ones and zeros","Texto propio":"Your text","De la imagen":"From the image","Color de las letras":"Letter color","Fondo negro":"Black background","Posición":"Position",
'Ocultar':'Hide','. Después tocá':'. Then tap','en la ventanita de Chrome. Solo se usa el sonido.':'in Chrome’s small window. Only the sound is used.','Tocá Ocultar en la ventanita de Chrome que avisa que compartís la pantalla. Se va y la música sigue.':'Tap Hide in the small Chrome window that says you are sharing your screen. It goes away and the music keeps going.','Compartiste una pestaña y por eso Chrome muestra la barra. Para sacarla, compartí de nuevo y elegí Pantalla completa.':'You shared a tab, so Chrome shows its bar. To remove it, share again and pick Entire screen.','Compartir de nuevo':'Share again','Encontré tu cable virtual.':'Found your virtual cable.','Avanzado: usar un cable virtual':'Advanced: use a virtual cable','Si no querés compartir la pantalla cada vez, en Windows podés instalar un cable de audio virtual, gratis:':'If you’d rather not share the screen every time, on Windows you can install a free virtual audio cable:','Instalá VB-Cable como administrador y reiniciá la compu:':'Install VB-Cable as administrator and restart your computer:','Poné la música en otro navegador (Edge, por ejemplo) o en Spotify, y dale play.':'Play the music in another browser (Edge, for example) or in Spotify.','En Windows, abrí Sonido, Mezclador de volumen, y en esa app elegí la salida CABLE Input.':'In Windows, open Sound, Volume mixer, and set that app’s output to CABLE Input.','Volvé acá y tocá el botón. Para escucharla, prendé Escuchar por los parlantes.':'Come back here and tap the button. To hear it, turn on Monitor through speakers.','Buscar el cable':'Find the cable','Listo: estás usando el cable virtual.':'Done: you are using the virtual cable.','No encuentro CABLE Output. Revisá que VB-Cable esté instalado, reiniciá la compu y probá de nuevo.':'Can’t find CABLE Output. Check that VB-Cable is installed, restart your computer and try again.','¿Mismo video o uno nuevo?':'Same video or a new one?','¿Misma imagen o una nueva?':'Same image or a new one?','Mismo video':'Same video','Misma imagen':'Same image','Cargar otro video':'Load another video','Cargar otra imagen':'Load another image','Duplicar capa':'Duplicate layer','Duplicar (Ctrl+D)':'Duplicate (Ctrl+D)','Copia lista con los mismos efectos. Elegí el archivo nuevo (o uno de la galería).':'Copy ready with the same effects. Pick the new file (or one from the gallery).','Fondo de base: queda siempre debajo y no se apaga con las teclas. Para dejar solo negro, elegí':'Base background: it always stays at the bottom and the keys never switch it off. To leave it plain black, pick','. Para sacarlo, tocá el ojo de la capa Fondo.':'. To remove it, tap the eye on the Background layer.','Patrón':'Pattern','Patrón de':'Pattern of','Logo xekuoia':'xekuoia logo','Texto del patrón':'Pattern text','Imagen del patrón':'Pattern image','Color del patrón':'Pattern colour','Opacidad del patrón':'Pattern opacity','Separación':'Spacing','Color de base, con o sin patrón':'Base colour, with or without a pattern','Fondo base (negro con logo)':'Base background (black with logo)','Fondo nuevo abajo de todo, en negro con el logo. Elegí Sólido para dejarlo solo negro.':'New background at the very bottom, black with the logo. Pick Solid to leave it plain black.','Fondo base: negro con el logo. Sumá capas con + Capa o soltá archivos en el monitor.':'Base background: black with the logo. Add layers with + Layer or drop files on the monitor.','Capa nueva abajo, para no tapar lo que se ve.':'New layer added at the bottom, so it doesn’t cover what’s showing.','Fondo nuevo abajo de todo, para no tapar lo que se ve.':'New background added at the very bottom, so it doesn’t cover what’s showing.','Subir arriba de todo':'Move to the top','Capa nueva.':'New layer.','Pad vacío: guarda lo que se ve. Pad lleno: va a esa escena. Mantené el pad de la escena que suena para guardarle los cambios. Sin controlador, usá las teclas 1 a 8 y Q a I (o el teclado numérico).':'Empty pad: saves what you see. Full pad: goes to that scene. Hold the pad of the playing scene to save its changes. Without a controller, use keys 1 to 8 and Q to I (or the numeric keypad).','Sin plantilla':'No template','Elegir preset':'Choose preset','Ninguno (negro)':'None (black)','Pad vacío guarda · lleno va · mantenelo para actualizar':'Empty pad saves · full goes · hold to update','Pad o tecla vacía guarda · llena va · mantenela para actualizar':'Empty pad or key saves · full goes · hold to update','Empezar de':'Start from','Plantillas para arrancar: reemplazan todo lo que hay. No son tus escenas.':'Starting templates: they replace everything. They are not your scenes.','+ Guardar escena':'+ Save scene','Guardar lo que se ve ahora en el primer lugar libre':'Save what you see now in the first free slot','Las 16 escenas están llenas. Actualizá o borrá una.':'All 16 scenes are full. Update or delete one.','Qué hacen los pads':'What the pads do','Pads':'Pads','Editar':'Edit','Los pads eligen familias y prenden efectos (tecla M para cambiar)':'The pads pick families and switch effects (key M to change)','Los pads 1 a 16 van a las escenas (tecla M para cambiar)':'Pads 1 to 16 go to the scenes (key M to change)','Pad vacío: guarda lo que se ve. Pad lleno: va a esa escena. Mantené el pad de la escena que suena para guardarle los cambios.':'Empty pad: saves what you see. Full pad: goes to that scene. Hold the pad of the playing scene to save its changes.','Modo Escenas: los pads 1 a 16 van a las escenas.':'Scenes mode: pads 1 to 16 go to the scenes.','Modo Editar: los pads eligen familias y prenden efectos.':'Edit mode: the pads pick families and switch effects.','Actualizar con lo que se ve ahora':'Update with what you see now','Borrar':'Delete','Disparan las escenas 1 a 16':'Fire scenes 1 to 16','Modo Escenas':'Scenes mode','Guardar escena':'Save scene',
'Color 1':'Color 1',
'Brillo':'Glow',
'Forma de luz':'Light shape','Bola de luz':'Light ball','Bola':'Ball','Infinito':'Infinity','Triángulo':'Triangle','Prisma':'Prism','Estrella':'Star','Una forma 3D incandescente que alumbra y late con la música':'A glowing 3D shape that lights up and beats with the music','Color de base':'Base color','Halo':'Halo','Rayos':'Rays','Latido al tempo':'Tempo beat',
'Tinta':'Ink',
'Tinta y fluido que se empujan con el mouse, el lápiz o el ritmo':'Ink and fluid pushed with the mouse, the pen or the beat',
'Una forma 3D que se arma con pasos, como los nodos de Blender':'A 3D shape built in steps, like Blender nodes','Forma 3D':'3D Shape','Polígono':'Polygon','Cubo':'Cube','Esfera':'Sphere','Toro':'Torus','Paso 1':'Step 1','Paso 2':'Step 2','Paso 3':'Step 3','Subdividir':'Subdivide','Extruir':'Extrude','Copiar en puntos':'Copy on points','Espiral':'Spiral','Grilla':'Grid','Torcer':'Twist','Desarmar':'Break apart','Pieza para copiar':'Piece to copy','Pirámide':'Pyramid','Lados':'Sides','Recetas':'Recipes','Flor de picos':'Spike flower','Erizo':'Urchin','Torre de anillos':'Ring tower','Grilla que sube':'Rising grid','Fractal':'Fractal','Se desarma':'Falls apart','Cristal':'Crystal','Subí un objeto 3D (OBJ, GLB, STL o un logo SVG). Si tiene muchos polígonos, se simplifica solo.':'Upload a 3D object (OBJ, GLB, STL or an SVG logo). If it has many polygons, it gets simplified automatically.',
'La empujan':'Pushed by',
'Mouse y lápiz':'Mouse and pen',
'El ritmo':'The beat',
'Arcoíris':'Rainbow',
'Tamaño de la gota':'Drop size',
'Fuerza':'Force',
'Se apaga':'Fades',
'Remolinos':'Swirls',
'Espesor':'Thickness',

'Crece desde':'Grows from',
'Patrón':'Pattern',
'Coral':'Coral',
'Laberinto':'Maze',
'Células':'Cells',
'Huellas':'Fingerprints',
'Ondas':'Ripples',
'Sembrar':'Seed',
'Al empezar el loop':'When the loop starts',
'Siempre':'Always',
'Transparente':'Transparent',
'Escala del patrón':'Pattern scale',
'Contraste':'Contrast',
'Mapping de esquinas':'Corner mapping',
'Croma':'Chroma key','Quita el fondo verde o de un color parejo':'Removes a green or other even-coloured background','Color del fondo':'Background colour','Ver':'View','Resultado':'Result','Máscara':'Mask','Tolerancia':'Tolerance','Quitar reflejo':'Remove spill','Achicar borde':'Shrink edge',
'Tomar del monitor':'Pick from monitor','Quitar fondo (croma)':'Remove background (chroma key)','Ajustar croma':'Adjust chroma key','Quitar fondo':'Remove background','Este video parece tener fondo de croma.':'This video seems to have a chroma screen background.','Estos videos parecen tener fondo de croma.':'These videos seem to have a chroma screen background.','Estos clips parecen tener fondo de croma.':'These clips seem to have a chroma screen background.','Esta imagen parece tener fondo de croma.':'This image seems to have a chroma screen background.','Buscar el color':'Find the colour','Detectar el fondo':'Detect background','Tocá el fondo en el monitor. Esc para cancelar.':'Tap the background on the monitor. Esc to cancel.',
'No encontré un color parejo en los bordes. Tocá «Tomar del monitor» y tocá el fondo.':'I could not find an even colour along the edges. Use «Pick from monitor» and tap the background.',
'Tocá adentro del monitor, sobre el fondo de la capa.':'Tap inside the monitor, on the layer’s background.','Ahí la capa está vacía. Tocá sobre el fondo del video.':'The layer is empty there. Tap on the video’s background.',
'En la salida general el croma borra ese color de todo. Suele andar mejor prendido en la capa del video.':'On the main output the chroma key removes that colour from everything. It usually works better on the video layer.',
'Mové las cuatro esquinas para calzar la imagen en el escenario':'Move the four corners to fit the image on stage',
'Esquinas':'Corners',
'Dónde':'Where',
'Monitor y salida':'Monitor and output',
'Solo en la salida en vivo':'Only on the live output',
'Este navegador no puede calcular la tinta. Usá Chrome o Edge en la compu.':'This browser can’t compute ink. Use Chrome or Edge on a computer.',
'Arrastrá los cuatro puntos sobre el monitor hasta que la imagen calce con la pared, la tela o el objeto donde proyectás. Elegí':'Drag the four dots on the monitor until the image fits the wall, cloth or object you project on. Choose',
'para que el monitor quede derecho.':'to keep the monitor straight.',
'Volver al rectángulo':'Back to rectangle',
'para sumarla.':'to add it.',
'Nodos':'Nodes','Paleta':'Palette','Redes de líneas y puntos dibujadas con el lápiz':'Line-and-dot networks drawn with the pen','Red':'Network','Trazo':'Stroke','Línea':'Line','Circuito':'Circuit','Rayo':'Lightning','Punteada':'Dotted','Guiones':'Dashed','Doble':'Double','Nodo':'Node','Anillo':'Ring','Diamante':'Diamond','Cruz':'Cross','Ninguno':'None','Un color':'One color','Dos colores':'Two colors','Simetría':'Symmetry','Se arma en el loop':'Builds over the loop','Se arma y se desarma':'Builds and comes apart','Destellos':'Flashes','Tamaño de nodo':'Node size','Neón':'Neon','Plexo':'Plexus','Chispas':'Sparks','Vibración':'Vibration','Explosión':'Explosion','Copias':'Copies','Reacción al sonido':'Sound reaction','Herramienta':'Tool','Trazar':'Draw','Mover nodos':'Move nodes','Borrar nodos':'Erase nodes','Red al azar':'Random network','Red borrada.':'Network cleared.','Red neón':'Neon network','Trazá una línea sobre el monitor y sus esquinas se vuelven nodos. Tocá para sumar nodos uno a uno, encadenados; tocá el último otra vez o apretá':'Draw a line on the monitor and its corners become nodes. Tap to add nodes one by one, chained; tap the last one again or press','para cortar la cadena. Con tableta, la presión cambia el tamaño del nodo y la punta de atrás borra.':'to end the chain. With a tablet, pressure changes the node size and the back of the pen erases.',
'Entendido':'Got it','xekuoia está pensada para la compu: en el celular la pantalla queda chica y no hay MIDI. Para usarla de verdad, abrila en Chrome o Edge desde una computadora.':'xekuoia is made for computers: on a phone the screen is too small and there’s no MIDI. To really use it, open it in Chrome or Edge on a computer.',
'Este navegador no puede dibujar los efectos. Abrí xekuoia en Chrome o Edge desde la compu.':'This browser can’t draw the effects. Open xekuoia in Chrome or Edge on a computer.',
'xekuoia funciona mejor en Chrome o Edge. En este navegador no van a andar el MIDI ni la exportación a video.':'xekuoia works best in Chrome or Edge. In this browser MIDI and video export won’t work.',
'xekuoia funciona mejor en Chrome o Edge. En este navegador no va a andar el controlador MIDI.':'xekuoia works best in Chrome or Edge. In this browser the MIDI controller won’t work.',
'xekuoia funciona mejor en Chrome o Edge. En este navegador puede fallar la exportación a video.':'xekuoia works best in Chrome or Edge. In this browser video export may fail.',
'Apoyar':'Support','Apoyar xekuoia en GitHub Sponsors':'Support xekuoia on GitHub Sponsors',
'Cómo usar':'How to use','Cómo usar xekuoia':'How to use xekuoia','Cerrar ayuda':'Close help','Secciones de la ayuda':'Help sections',
'Rotación automática':'Auto rotation','Gira':'Spins','Quieto':'Still','Pos Z':'Pos Z','Audio de la compu':'Computer audio','Sonando':'Playing','Usar audio de la compu':'Use computer audio','Usando el audio de la compu.':'Using the computer audio.',
'Se dejó de compartir el audio de la compu.':'Computer audio sharing stopped.','Se canceló o Chrome no dio permiso para compartir.':'It was cancelled or Chrome didn’t allow sharing.',
'Dentro de Claude el navegador no deja capturar el audio de la compu. Usá xekuoia.html abierto con Chrome.':'Inside Claude the browser won’t capture the computer audio. Use xekuoia.html opened in Chrome.',
'No llegó sonido. Al compartir, activá Compartir audio del sistema; en Windows aparece al elegir Pantalla completa. En Mac, Chrome solo comparte el audio de una pestaña: elegí la pestaña donde suena la música.':'No sound came through. When sharing, turn on Share system audio; on Windows it shows up when you pick Entire screen. On Mac, Chrome only shares a tab’s audio: pick the tab where the music plays.',
'Este navegador no puede capturar el audio de la compu. Usá Chrome o Edge.':'This browser can’t capture the computer audio. Use Chrome or Edge.',
'La exportación sale sin audio y sin reacción al sonido: para un video con esa música, subí el track.':'The export comes out with no audio and no sound reaction: for a video with that music, upload the track.',
'Lo que esté sonando en tu compu: Spotify, YouTube o cualquier programa. Chrome te va a pedir compartir la pantalla: elegí':'Whatever is playing on your computer: Spotify, YouTube or any app. Chrome will ask you to share the screen: pick',
'Pantalla completa':'Entire screen','y activá':'and turn on','Compartir audio del sistema':'Share system audio','. Solo se usa el sonido.':'. Only the sound is used.',
'Arrastrá el objeto en el monitor para moverlo. Con':'Drag the object on the monitor to move it. With','lo girás, con':'you turn it, with','lo rotás de costado y con la rueda del mouse lo acercás o alejás.':'you roll it, and the mouse wheel brings it closer or farther.',
'Dibujo':'Drawing','Trazos a mano alzada':'Freehand strokes','Fija':'Still','Se dibuja en el loop':'Draws itself over the loop','Se dibuja y se borra':'Draws and erases itself','Temblor':'Wobble',
'Pincel':'Brush','Marcador':'Marker','Lápiz':'Pencil','Aerosol':'Spray','Borrador':'Eraser','Tamaño del pincel':'Brush size','Opacidad del pincel':'Brush opacity','Deshacer trazo':'Undo stroke','Borrar todo':'Clear all','Dibujo borrado.':'Drawing cleared.',
'Dibujá directo sobre el monitor. Con una tableta, la presión del lápiz cambia el grosor y la punta de atrás borra.':'Draw right on the monitor. With a tablet, pen pressure changes the thickness and the back end erases.','deshace.':'undoes.',
'Profundidad':'Depth','Modelo 3D o logo SVG extruido':'3D model or extruded SVG logo','Logo 3D creado a partir del SVG.':'3D logo made from the SVG.','Usar como imagen plana':'Use as a flat image',
'Ese SVG no se puede leer.':'That SVG can’t be read.','Ese SVG no tiene formas con relleno. Si tiene texto, convertilo a contornos; si usa solo trazos, pasalos a formas.':'That SVG has no filled shapes. If it has text, convert it to outlines; if it only uses strokes, turn them into shapes.',
'Subí un archivo OBJ, GLB, STL o un logo en SVG. Si el OBJ tiene materiales, subilo junto con su .mtl y sus texturas.':'Upload an OBJ, GLB, STL or an SVG logo. If the OBJ has materials, upload it together with its .mtl and textures.',
'Objeto 3D':'3D object','Modelo OBJ, GLB o STL':'OBJ, GLB or STL model','Modelo':'Model','Material':'Material','Original':'Original','Realista':'Realistic','Color de luces':'Light color','Color de motores':'Engine color','Con esta capa elegida, las 8 perillas del controlador MIDI mueven estas partes.':'With this layer selected, the 8 knobs of the MIDI controller move these parts.','Motores':'Engines','Iluminación':'Lights','Alas':'Wings','Collar':'Collar','Toberas':'Nozzles','Pico':'Beak','Blindaje':'Armor','Cromo':'Chrome','Alambre':'Wireframe','Puntos':'Points','Color 2':'Color 2',
'Grosor':'Thickness','Giro X':'Rotate X','Giro Y':'Rotate Y','Giro Z':'Rotate Z','Vueltas por loop':'Turns per loop','Perspectiva':'Perspective','Luz':'Light','Intensidad de luz':'Light intensity','+ Subir modelo':'+ Upload model','3D':'3D',
'Subí un archivo OBJ, GLB o STL. Si el OBJ tiene materiales, subilo junto con su .mtl y sus texturas.':'Upload an OBJ, GLB or STL file. If the OBJ has materials, upload it together with its .mtl and textures.',
'El .mtl va junto con su .obj: soltalos a la vez.':'The .mtl goes with its .obj: drop them together.','Objeto 3D cargado.':'3D object loaded.',
'Ese modelo está comprimido (Draco o Meshopt). Exportalo de nuevo sin compresión.':'That model is compressed (Draco or Meshopt). Export it again without compression.',
'Ese .gltf usa archivos aparte. Exportalo como .glb, que lleva todo junto en un solo archivo.':'That .gltf uses separate files. Export it as .glb, which keeps everything in one file.',
'Ese modelo es demasiado pesado. Probá con una versión con menos polígonos.':'That model is too heavy. Try a version with fewer polygons.','Ese archivo no tiene ninguna forma que se pueda dibujar.':'That file has no shape that can be drawn.',
'Este navegador no puede dibujar objetos 3D: necesita WebGL 2.':'This browser can’t draw 3D objects: it needs WebGL 2.',
'Proyecto':'Project','Proyecto sin nombre':'Untitled project','Nombre':'Name','Nombre del proyecto':'Project name','Guardar proyecto':'Save project','Guardar con archivos (.zip)':'Save with files (.zip)',
'Un archivo liviano, de pocos KB, con capas, efectos, animaciones y estilos. Tus videos, imágenes y música no van adentro: al abrirlo, los volvés a soltar.':'A light file, a few KB, with layers, effects, animations and styles. Your videos, images and music aren’t inside: when you open it, you drop them in again.',
'Todo junto en un paquete para llevarlo a otra compu o guardarlo de respaldo. Pesa lo que pesen tus archivos.':'Everything in one package, to take to another computer or keep as a backup. It weighs as much as your files.',
'Abrir proyecto':'Open project','Proyecto nuevo':'New project','Proyecto nuevo.':'New project.',
'Si cerrás la pestaña sin guardar, la app te ofrece recuperar la sesión al volver a abrirla. Para retomar este trabajo cuando quieras, guardalo acá. También podés soltar un proyecto sobre el monitor para abrirlo.':'If you close the tab without saving, the app offers to recover the session when you open it again. To pick this work up whenever you want, save it here. You can also drop a project on the monitor to open it.',
'Este proyecto no está guardado':'This project isn’t saved','Si seguís, se pierden los cambios. Para volver a abrir esta sesión más adelante, guardala antes.':'If you continue, your changes are lost. To open this session again later, save it first.',
'Guardar con archivos':'Save with files','No guardar':'Don’t save','Cancelar':'Cancel','Hay cambios sin guardar':'Unsaved changes',
'Proyecto (Ctrl+S guarda, Ctrl+O abre)':'Project (Ctrl+S saves, Ctrl+O opens)','Reconectar archivos':'Relink files','Seguir sin estos archivos':'Continue without these files','Elegir archivos':'Choose files','Reconectar':'Relink','Reconectado':'Relinked',
'Listo: todos los archivos están reconectados.':'Done: all files are relinked.','Ninguno coincide por nombre con los archivos que faltan.':'None of them match the missing files by name.',
'Ese archivo no es un proyecto de xekuoia.':'That file isn’t a xekuoia project.','Armando el paquete…':'Building the package…',
'El paquete supera los 4 GB. Guardá el proyecto liviano y llevá los archivos aparte.':'The package is over 4 GB. Save the light project and carry the files separately.',
'El navegador no tiene lugar para recordar tus archivos. Guardá el proyecto para no perderlos.':'The browser has no room to remember your files. Save the project so you don’t lose them.',
'Track de audio':'Audio track',
'¿Ajustar el proyecto al track?':'Fit the project to the track?','Dejar como está':'Leave it as is','Ajustar':'Fit','El máximo es 10:00.':'The maximum is 10:00.','Si los igualás, el loop termina junto con la canción y no la corta a mitad de camino. Después lo podés cambiar con ♪ junto al loop.':'If you match them, the loop ends with the song instead of cutting it halfway. You can change it later with ♪ next to the loop.','Estilo':'Style','Tempo':'Tempo','Loop':'Loop','Capturar cuadro (PNG)':'Capture frame (PNG)','Antes de empezar elegís dónde guardarlo, y el video se va escribiendo directo en el disco: no ocupa memoria y, si algo se corta, lo grabado hasta ese momento queda en el archivo.':'Before starting you pick where to save it, and the video is written straight to disk: it uses no memory and, if something cuts out, everything recorded up to then stays in the file.','Si el disco se llena, la grabación se detiene sola y guarda lo que tenía.':'If the disk fills up, recording stops on its own and keeps what it had.','No cambies de pestaña ni minimices esta ventana mientras grabás.':'Don’t switch tabs or minimize this window while recording.','Si algo se corta antes de detener, se pierde.':'If something cuts out before you stop, it’s lost.','Para shows largos usá xekuoia.com/app en Chrome o Edge: ahí se graba directo al disco.':'For long shows use xekuoia.com/app in Chrome or Edge: there it records straight to disk.','Grabar el show':'Record the show','Grabar video':'Record video','Grabar lo que se ve mientras tocás':'Record what you see while you play','Graba lo que se ve en el monitor, con el sonido, mientras tocás. Sirve para registrar el show entero.':'Records what the monitor shows, with the sound, while you play. Use it to capture the whole show.','Calidad':'Quality','Liviana':'Light','Alta':'High','Grabar también el sonido':'Record the sound too','El de la entrada en vivo.':'From the live input.','El del track cargado.':'From the loaded track.','Todavía no hay sonido cargado.':'No sound loaded yet.','Empezar a grabar':'Start recording','Detener y guardar':'Stop and save','Detener':'Stop','Grabando el show directo al disco.':'Recording the show straight to disk.','Grabando el show.':'Recording the show.','Grabando. Dale Play para que se mueva.':'Recording. Press Play to get it moving.','Detené la grabación del show antes de exportar.':'Stop the show recording before exporting.','Este navegador no puede grabar video. Usá Chrome o Edge.':'This browser can’t record video. Use Chrome or Edge.','No se pudo empezar a grabar.':'Couldn’t start recording.','No se pudo abrir el archivo en el disco: se graba en la memoria del navegador.':'Couldn’t open the file on disk: recording to browser memory.','No se pudo seguir escribiendo el archivo (¿disco lleno?). Lo grabado hasta acá quedó guardado.':'Couldn’t keep writing the file (disk full?). Everything up to here is saved.','Se llegó al máximo de memoria para grabar (2 GB). Se detiene y se guarda.':'Reached the 2 GB recording memory limit. Stopping and saving.','La grabación ya ocupa 1,5 GB de memoria. A los 2 GB se detiene y se guarda sola.':'The recording is using 1.5 GB of memory. At 2 GB it stops and saves on its own.','La grabación se cortó por un error del navegador. Se guarda lo que había.':'The browser stopped the recording with an error. Saving what was there.','El archivo quedó guardado hasta donde se pudo escribir.':'The file is saved up to where it could be written.','Elegí una capa para ver su fuente.':'Pick a layer to see its source.','MIDI apagado.':'MIDI off.','Encender MIDI':'Turn MIDI on','Apagar MIDI':'Turn MIDI off','Reconectar':'Reconnect','Si el controlador dejó de responder, lo desconecta y lo vuelve a conectar':'If the controller stopped responding, this disconnects and reconnects it','MIDI apagado. El controlador ya no mueve nada.':'MIDI off. The controller no longer moves anything.','MIDI reconectado.':'MIDI reconnected.','MIDI encendido. Conectá el controlador por USB.':'MIDI on. Plug the controller in by USB.','Mientras está apagado, el controlador no mueve nada. El teclado de la compu sigue funcionando.':'While it’s off, the controller doesn’t move anything. The computer keyboard still works.','Escenas':'Scenes','Corte':'Cut','Shift + 1 a 8':'Shift + 1 to 8','Guardar':'Save','Transición':'Transition','Transición entre escenas':'Transition between scenes','Guardar lo que se ve ahora en un casillero':'Save what you see now into a slot','Disparan las escenas 1 a 8':'Fire scenes 1 to 8','Elegí un casillero para guardar lo que se ve ahora.':'Pick a slot to save what you see now.','1 beat':'1 beat','2 beats':'2 beats','4 beats':'4 beats','8 beats':'8 beats','Ajustar el loop al largo del track':'Fit the loop to the track length','Grabar movimientos':'Record moves','Grabar movimientos (G)':'Record moves (G)','Sonido':'Sound','Salida':'Output','Pantalla completa':'Full screen','Monitor':'Monitor',
'Soltá tus archivos':'Drop your files','Cada imagen o video entra como capa nueva. La música marca el pulso.':'Each image or video comes in as a new layer. Music sets the pulse.',
'Reproducir':'Play','Pausar':'Pause','Posición en el loop':'Loop position','Capturar cuadro':'Capture frame','Exportar':'Export','Banco de media':'Media bank','Capas y efectos':'Layers and effects',
'Capas':'Layers','+ Capa':'+ Layer','Familias de efectos':'Effect families','Formato del lienzo':'Canvas format','Idioma':'Language',
'Salida en vivo':'Live output','Copia el monitor cuadro por cuadro, sin demora.':'Copies the monitor frame by frame, with no delay.','Una segunda ventana que muestra solo el lienzo, sincronizada con todo lo que hacés acá. Ideal para el proyector o una pantalla externa.':'A second window that shows only the canvas, in sync with everything you do here. Made for a projector or an external screen.',
'Ninguna salida conectada.':'No output connected.','Ninguna salida conectada todavía.':'No output connected yet.','Abrí la salida.':'Open the output.','Arrastrá esa ventana a la pantalla del proyector.':'Drag that window to the projector screen.',
'Hacé clic sobre ella o tocá F para pantalla completa.':'Click it or press F for full screen.',
'Abrir salida en otra ventana':'Open output in another window','Copiar enlace':'Copy link','Una salida conectada.':'One output connected.',
'De dónde escucha xekuoia para lo audio-reactivo: el modo Audio de las perillas y la capa Visualizador.':'Where xekuoia listens for anything audio-reactive: the knobs’ Audio mode and the Visualizer layer.',
'Todo':'All','Graves':'Lows','Medios':'Mids','Agudos':'Highs','Track de audio':'Audio track','Subí una canción: suena por los parlantes, mueve todo lo audio-reactivo y se incluye al exportar.':'Upload a song: it plays through the speakers, drives everything audio-reactive and is included when you export.',
'Subir track':'Upload track','Cambiar track':'Change track','Volver al track':'Back to the track','Entrada en vivo':'Live input','El micrófono de la compu o tu placa de audio (Focusrite y similares). Ideal para tocar en vivo.':'Your computer mic or your audio interface (Focusrite and similar). Made for playing live.',
'Usar entrada en vivo':'Use live input','Cambiar entrada':'Change input','Desconectar':'Disconnect','Escuchar por los parlantes':'Monitor through speakers','Apagado evita acoples si usás micrófono.':'Keep it off to avoid feedback with a mic.',
'Con entrada en vivo, la exportación sale sin audio y sin reacción al sonido: para un video de tu canción, subí el track.':'With live input, exports have no audio and no sound reaction: for a video of your song, upload the track.',
'Sin sonido todavía. Lo audio-reactivo queda en reposo.':'No sound yet. Audio-reactive parts stay still.','Entrada de audio':'Audio input','Track':'Track',
'Dentro de Claude el navegador no da acceso al micrófono ni a la placa de audio. Usá xekuoia.html abierto con Chrome desde tu compu.':'Inside Claude the browser blocks the microphone and the audio interface. Use xekuoia.html opened in Chrome on your computer.',
'El navegador no dio permiso. Tocá el ícono a la izquierda de la dirección, permití el micrófono y probá de nuevo.':'The browser denied permission. Click the icon left of the address bar, allow the microphone and try again.',
'No encuentro ninguna entrada de audio conectada.':'No audio input found.','Este navegador no permite entradas de audio.':'This browser doesn’t support audio inputs.',
'Pidiendo acceso a tus dispositivos MIDI…':'Requesting access to your MIDI devices…','Este navegador no tiene MIDI. Usá Chrome o Edge en la compu.':'This browser has no MIDI. Use Chrome or Edge on a computer.',
'Dentro de Claude el navegador bloquea el acceso a MIDI: la app corre en un marco protegido.':'Inside Claude the browser blocks MIDI: the app runs in a protected frame.',
'Chrome no dio permiso para MIDI. Tocá el ícono a la izquierda de la dirección, permití dispositivos MIDI y recargá.':'Chrome denied MIDI access. Click the icon left of the address bar, allow MIDI devices and reload.',
'Descargar xekuoia para la compu':'Download xekuoia for your computer',
'La versión descargada es esta misma app en un archivo. Abrila con Chrome desde tu compu, aceptá el permiso de MIDI y tu controlador funciona directo. Ahí también podés abrir la salida para el proyector.':'The download is this same app in one file. Open it in Chrome on your computer, accept the MIDI permission and your controller works right away. You can open the projector output from there too.',
'Igual podés tocar con el teclado de la compu: las teclas 1 a 9 muestran cada capa y apretar varias juntas funciona como acorde.':'You can still play with your computer keyboard: keys 1 to 9 show each layer, and pressing several works as a chord.',
'MIDI habilitado. Conectá el controlador por USB.':'MIDI enabled. Plug your controller in via USB.','Configurar mi controlador':'Set up my controller','Aprender un control':'Learn a control','Terminar de aprender':'Stop learning',
'Tu controlador':'Your controller','Preparado para Launchkey Mini. Cualquier otra perilla que muevas se suma sola.':'Ready for Launchkey Mini. Any other knob you move is added automatically.',
'Sin perillas':'No knobs','sin pads':'no pads','1 perilla':'1 knob','1 pad':'1 pad',
'Perillas y faders':'Knobs and faders','Mueven las perillas en pantalla':'Move the on-screen knobs','Nada':'Nothing','Pads':'Pads','1 a 8 eligen la familia, 9 a 16 prenden sus efectos':'1 to 8 pick the family, 9 to 16 toggle its effects','Prenden y apagan los efectos de la familia abierta':'Toggle the effects of the open family','Lo que llega del controlador':'What the controller sends','Tocá un pad o mové una perilla.':'Hit a pad or turn a knob.','Los pads muestran capas, pero las teclas están desactivadas en MIDI.':'Pads show layers, but keys are turned off in MIDI.',
'Mueven perillas según la fuerza':'Move knobs by velocity','Muestran capas y acordes':'Show layers and chords','Teclas':'Keys','Rueda de modulación y pitch bend':'Mod wheel and pitch bend','Mueven las perillas 1 y 2':'Move knobs 1 and 2','Intensifican los efectos':'Intensify the effects',
'Las perillas siempre controlan las primeras perillas del efecto que tengas abierto. Si tu controlador no tiene perillas, poné pads o teclas en "según la fuerza": cuanto más fuerte tocás, más alto el valor.':'Knobs always control the first knobs of the effect you have open. If your controller has no knobs, set pads or keys to “by velocity”: the harder you hit, the higher the value.',
'Las teclas muestran una sola capa':'Keys show a single layer','Do, Re, Mi… eligen la capa 1, 2, 3 de la lista (también las teclas 1 a 9 de la compu), sin contar el Fondo. Un acorde muestra varias capas juntas.':'C, D, E… pick layer 1, 2, 3 in the list (so do keys 1 to 9 on your computer), not counting the Background. A chord shows several layers together.',
'Al soltar la tecla':'On key release','La capa queda sola hasta la próxima tecla.':'The layer stays solo until the next key.','Vuelven a verse las capas que estaban.':'The previous layers come back.','Mantener':'Hold','Mientras se aprieta':'While pressed',
'Los acordes intensifican los efectos':'Chords intensify the effects','Con 2 o más teclas, todos los efectos encendidos suben de intensidad según cuántas teclas y qué tan fuerte.':'With 2 or more keys, every active effect gets stronger depending on how many keys and how hard.','Cuánto':'Amount',
'Mapeos aprendidos':'Learned mappings','Ninguno. Tocá "Aprender un control", hacé clic en una perilla, una placa, un ojo de capa o el play, y después mové el control de tu controlador.':'None. Tap “Learn a control”, click a knob, a tile, a layer eye or play, then move a control on your controller.','Quitar mapeo':'Remove mapping',
'Paso 1 de 2: perillas y faders':'Step 1 of 2: knobs and faders','Paso 2 de 2: pads':'Step 2 of 2: pads',
'Mové cada perilla o fader de tu controlador, de a uno y en orden. Hasta 8. La rueda de modulación y el pitch bend también se detectan.':'Move each knob or fader on your controller, one at a time and in order. Up to 8. The mod wheel and pitch bend are detected too.',
'Tocá cada pad de a uno y en orden. Hasta 16. No toques las teclas del piano.':'Hit each pad one at a time and in order. Up to 16. Don’t play the piano keys.','Esperando…':'Waiting…','Rueda o pitch bend':'Wheel or pitch bend',
'Siguiente':'Next','No tengo perillas':'I have no knobs','Terminar':'Finish','No tengo pads':'I have no pads','Cancelar':'Cancel','Controlador configurado. Podés cambiar qué hace cada parte abajo.':'Controller set up. You can change what each part does below.',
'Hacé clic en lo que quieras controlar. Escape para terminar.':'Click what you want to control. Escape to finish.','Ahora mové un control o tocá un pad del controlador.':'Now move a control or hit a pad on the controller.','Para una perilla usá una perilla del controlador, no un pad.':'For a knob, use a knob on the controller, not a pad.',
'(capa borrada)':'(deleted layer)','Reproducir o pausar':'Play or pause',
'Salida general':'Main output','Sin efectos':'No effects','Sin efectos sobre todo':'No effects on everything','con máscara':'masked','apagada':'off','Tecla para mostrar solo esta capa':'Key to show only this layer',
'Fondo':'Background','Media':'Media','Elegí qué mostrar':'Choose what to show','Subir nuevo':'Upload new','Sin media':'No media','Media cargada':'Loaded media','Video':'Video','Imagen':'Image','La capa arranca transparente. Elegí algo de lo que ya cargaste o subí uno nuevo.':'The layer starts transparent. Pick something you already loaded or upload a new one.','La capa arranca transparente. Subí una imagen o un video.':'The layer starts transparent. Upload an image or a video.','Capa de media nueva, transparente. Elegí qué mostrar en la galería.':'New media layer, transparent. Choose what to show in the gallery.','Trama':'Pattern','Texto':'Text','Visualizador':'Visualizer',
'Tiempo':'Time','Movimiento':'Motion','Distorsión':'Distortion','Color':'Color','Textura':'Texture','Activos':'Active','Automatización':'Automation',
'Esta capa no tiene efectos encendidos. Elegí una familia y prendé uno con el punto de su esquina.':'This layer has no active effects. Pick a family and turn one on with the dot in its corner.',
'Mostrar capa':'Show layer','En la salida general':'On the main output',
'Esta capa se ve solo donde la capa de abajo tiene forma; la de abajo deja de verse.':'This layer shows only where the layer below has shape; the layer below is hidden.',
'Esta capa se ve solo donde la capa de abajo tiene luz; la de abajo deja de verse.':'This layer shows only where the layer below is bright; the layer below is hidden.',
'Clip':'Clip','Sin clips. Soltá una imagen o un video en el monitor.':'No clips. Drop an image or a video on the monitor.','+ Subir imagen':'+ Upload image',
'Elegí o subí una imagen. Un logo en PNG con fondo transparente funciona muy bien.':'Pick or upload an image. A PNG logo with a transparent background works great.',
'Formas y color de base':'Shapes and base color','Recortes':'Cutouts','Manchas':'Blobs','Degradé':'Gradient','Sólido':'Solid','Base':'Base','Color 2':'Color 2','Color 3':'Color 3','Color 4':'Color 4','Tamaño':'Size','Borde':'Edge','Ángulo':'Angle',
'Fusión':'Blend','Normal':'Normal','Pantalla':'Screen','Multiplicar':'Multiply','Superponer':'Overlay','Sumar':'Add','Diferencia':'Difference','Máscara':'Mask','Ninguna':'None',
'Alfa de la capa de abajo':'Alpha of the layer below','Luma de la capa de abajo':'Luma of the layer below','Opacidad':'Opacity',
'Imagen o video del banco':'Image or video from the bank','Ajuste':'Fit','Cubrir':'Cover','Contener':'Contain','Escala':'Scale','Giro':'Rotation','Pos X':'Pos X','Pos Y':'Pos Y','Velocidad':'Speed',
'Patrón repetido':'Repeating pattern','Forma':'Shape','Círculos':'Circles','Líneas':'Lines','Cruces':'Crosses','Rombos':'Diamonds','Imagen':'Image','Anillos':'Rings','Cuadrados':'Squares','Triángulos':'Triangles','Hexágonos':'Hexagons','Estrellas':'Stars','Zigzag':'Zigzag','Arcos':'Arcs','Diagonales':'Diagonals','Voronoi':'Voronoi','Mosaico':'Mosaic','Grietas':'Cracks','Burbujas':'Bubbles','Ruido':'Noise','Crestas':'Ridges','Mármol':'Marble','Madera':'Wood','Bandas':'Bands','Magia':'Magic','Ladrillos':'Bricks','Damero':'Checker','Gabor':'Gabor','Estática':'Static','Formas':'Shapes','Texturas':'Textures','Dibujar con imagen':'Draw with image','No':'No',
'Forma de la imagen':'Image shape','Forma invertida':'Inverted shape','Teñir la imagen':'Tint the image','Sí':'Yes','Columnas':'Columns','Ola':'Wave','Desfase':'Offset',
'Tipografía cinética al ritmo':'Kinetic type on the beat','Fuente':'Font','Aparición':'Entrance','Palabra por palabra':'Word by word','Acumular palabras':'Build up words','Todo junto':'All at once','Sombra':'Shadow','Beats':'Beats','Interletra':'Tracking',
'Barras, círculo u onda que siguen el sonido':'Bars, circle or wave that follow the sound','Barras':'Bars','Círculo':'Circle','Onda':'Wave','Espejo':'Mirror','Altura':'Height','Grosor':'Thickness','Sensibilidad':'Sensitivity',
'Rampa de tiempo':'Time ramp','Acelera y frena; cuadros a mano':'Speeds up and slows down; hand-drawn frame rates','Cuadros':'Frames','Fluido':'Smooth','Rampa':'Ramp','Ciclos':'Cycles',
'Eco':'Echo','Realimentación: estelas y túneles':'Feedback: trails and tunnels','Persistencia':'Persistence','Zoom':'Zoom',
'Desfase temporal':'Time displacement','Cada zona muestra otro instante':'Each area shows a different moment','Dirección':'Direction','Vertical':'Vertical','Horizontal':'Horizontal','Radial':'Radial','Cantidad':'Amount',
'Cámara':'Camera','Zoom al beat, barridos y sacudida':'Beat zoom, whip pans and shake','Barrido':'Whip pan','Golpe':'Punch','Barrido cada':'Whip every','Estela':'Trail','Sacudida':'Shake','Inclinación':'Tilt',
'Desenfoque':'Blur','Motion blur direccional o radial':'Directional or radial motion blur','Tipo':'Type','Direccional':'Directional',
'Ondula la imagen':'Ripples the image','Intensidad':'Intensity','Frecuencia':'Frequency','Vueltas':'Loops','Turbulencia':'Turbulence','Desplazamiento líquido':'Liquid displacement',
'Ojo de pez':'Fisheye','Compensación óptica':'Optics compensation','Curvatura':'Curvature','Bloques arrastrados del cuadro anterior':'Blocks dragged from the previous frame','Bloque':'Block',
'Estira los píxeles claros':'Stretches the bright pixels','Umbral':'Threshold','Largo':'Length','Separa los canales de color':'Splits the color channels',
'Mapa de degradé':'Gradient map','Duotono o tritono por luz':'Duotone or tritone by luminance','Sombras':'Shadows','Luces':'Highlights','Mezcla':'Mix','Balance':'Balance',
'Alto contraste':'High contrast','Nivel':'Level','Suavidad':'Softness','Glow y halation':'Glow and halation','Brillo y halo rojo de película':'Glow and red film halo','Radio':'Radius',
'Grano fílmico':'Film grain','Grano, temblor y viñeta':'Grain, boil and vignette','Formato':'Format','Grano':'Grain','Temblor':'Boil','Viñeta':'Vignette',
'Semitono':'Halftone','Trama de puntos de imprenta':'Print dot screen','Ordenado tipo Bayer':'Bayer ordered','Niveles':'Levels','Píxel':'Pixel','Pixelado y posterizado':'Pixelate and posterize',
'Analógico':'Analog','VHS o tubo CRT':'VHS or CRT tube','Fugas de luz':'Light leaks','Light leaks y quemado de película':'Light leaks and film burn','Tono':'Tone','Quemado':'Burn',
'Fijo':'Fixed','Pulso':'Pulse','Audio':'Audio','Grabado':'Recorded','Hasta':'To','Curva':'Curve','Salida suave':'Ease out','Entrada y salida':'Ease in-out','Lineal':'Linear','Arranque lento':'Slow start',
'Queda donde está la perilla.':'Stays where the knob is.','Va del valor de la perilla al valor final a lo largo del loop.':'Goes from the knob value to the end value across the loop.',
'Sube y baja en ciclos enteros: el loop no salta.':'Rises and falls in whole cycles: the loop doesn’t jump.','Golpea en cada beat del tempo.':'Hits on every beat of the tempo.',
'Sigue el sonido en la banda elegida.':'Follows the sound in the chosen band.','Elegí una fuente en Sonido: un track o la entrada en vivo.':'Pick a source in Sound: a track or live input.',
'Repite lo que moviste con la grabación activa.':'Repeats what you moved while recording.','Borrar grabación':'Clear recording','Animación de la perilla':'Knob animation',
'Todavía no hay nada animado. Tocá el nombre debajo de una perilla para darle Rampa, Onda, Pulso o Audio, o activá Grabar movimientos y girá perillas mientras corre el loop.':'Nothing is animated yet. Tap the name under a knob to give it Ramp, Wave, Pulse or Audio, or turn on Record moves and turn knobs while the loop plays.',
'Personalizado':'Custom','Analógico 16 mm':'Analog 16 mm','Líquido cromo':'Liquid chrome','Tipografía cinética':'Kinetic type','Túnel':'Tunnel','Loop gouache':'Gouache loop',
'Cuadrado':'Square','Cargar archivos':'Load files','O arrastralos desde tu compu al monitor: cada uno entra como capa.':'Or drag them from your computer onto the monitor: each one comes in as a layer.',
'Pegar enlace de Giphy o de un video':'Paste a Giphy or video link','Enlace de Giphy o de un video':'Giphy or video link','Agregar':'Add','Video':'Video',
'Preparando…':'Preparing…','Preparando el codificador…':'Preparing the encoder…','Sumando la música…':'Adding the music…','Cerrando el archivo…':'Finishing the file…','Guardar MP4':'Save MP4','Cerrar':'Close',
'Este navegador no puede codificar video. Abrí la app en Chrome o Edge en la compu.':'This browser can’t encode video. Open the app in Chrome or Edge on a computer.','ningún códec de video disponible en este navegador':'no video codec available in this browser',
'No se guardó. Podés volver a intentarlo.':'Not saved. You can try again.','Ya hay un aviso abierto; esperá un momento.':'A prompt is already open; wait a moment.',
'No se pudo guardar en esta vista. Abrí el artefacto en claude.ai desde la compu.':'Couldn’t save in this view. Open the artifact on claude.ai from a computer.',
'Esta vista no permite guardar archivos. Abrí el artefacto en claude.ai desde el navegador de la compu.':'This view can’t save files. Open the artifact on claude.ai in a computer browser.','No se pudo capturar el cuadro.':'Couldn’t capture the frame.',
'Tu sesión anterior se cerró sin guardar':'Your last session closed without saving',
'¿Querés seguir donde estabas? Vuelven las capas, las escenas y los archivos.':'Want to pick up where you left off? Layers, scenes and files come back.',
'Empezar de cero':'Start fresh',
'Recuperar sesión':'Recover session',
'La placa de video se reinició':'The graphics card restarted',
'Tu sesión quedó guardada. Cuando la placa vuelva, la página se recarga sola y sigue donde estabas.':'Your session is saved. When the card comes back, the page reloads by itself and picks up where you were.',
'Recargar ahora':'Reload now',
'Sesión recuperada.':'Session recovered.',
'Abrir desde su lugar':'Open from where they are','Disco':'Disk',
'Lo que ocupa xekuoia en el disco, sobre el límite que le da el navegador. Clic: ver y liberar espacio.':'What xekuoia takes up on the disk, out of the limit the browser gives it. Click: see and free up space.',
'Memoria de la placa de video que usa xekuoia (estimada). Si se pone roja, quitá videos o bajá la Calidad en vivo en Salida.':'Graphics card memory xekuoia uses (estimated). If it turns red, remove videos or lower Live quality in Output.','Copias para recuperar la sesión si algo se cuelga:':'Copies to recover the session if something crashes:','nada':'nothing','menos de 1 MB':'less than 1 MB','Liberar espacio':'Free up space',
'Los videos de más de 300 MB no se copian: se vuelven a abrir desde su archivo, así que dejá conectado el disco o pendrive donde están. Las copias de lo que ya no usás se borran solas.':'Videos over 300 MB are not copied: they are reopened from their file, so keep the drive or USB stick they are on connected. Copies of what you no longer use are deleted on their own.',
'No se pudo abrir 1 archivo. Si está en un disco externo o pendrive, conectalo y tocá de nuevo, o elegilo a mano.':'Could not open 1 file. If it is on an external drive or USB stick, connect it and tap again, or pick it by hand.',
'Sesión recuperada. Tocá Escuchar para volver a tomar el sonido en vivo.':'Session recovered. Tap Listen to pick up the live sound again.',
'Escuchar':'Listen',
'Calidad en vivo':'Live quality','Guardar una copia en otro lugar':'Save a copy somewhere else','Guardar una copia en otro lugar (app de escritorio)':'Save a copy somewhere else (desktop app)','Descarga un .zip con el proyecto, todas sus escenas y cada video, foto, tema y fuente que usa. Se abre así como está, sin descomprimir.':'Downloads a .zip with the project, all its scenes and every video, photo, track and font it uses. It opens as it is, no need to unzip.','Guarda en tu compu una carpeta con el proyecto, todas sus escenas y una copia de cada video, foto, tema y fuente que usa. No depende de los originales.':'Saves a folder on your computer with the project, all its scenes and a copy of every video, photo, track and font it uses. It doesn’t depend on the originals.','Otra carpeta igual de completa, por ejemplo en un pendrive para llevarla a otra compu.':'Another folder, just as complete, for example on a USB stick to take to another computer.','No se pudo abrir ese proyecto. Arrastrá su carpeta sobre el monitor.':'That project could not be opened. Drag its folder onto the monitor.','Abrir una carpeta':'Open a folder','Elegí dónde guardar tus proyectos. Te lo pregunto solo esta vez.':'Choose where to save your projects. I only ask this once.','Ahí hay varios proyectos. Abrí la carpeta de uno.':'There are several projects there. Open the folder of one of them.','Buscar':'Find','Siempre guarda el proyecto completo: escenas, capas y una copia de cada video, foto, tema y fuente. En el navegador baja un .zip, que se abre sin descomprimir. En la app de escritorio deja una carpeta en tu compu, y al volver a guardar actualiza la misma.':'It always saves the whole project: scenes, layers and a copy of every video, photo, track and font. In the browser it downloads a .zip, which opens without unzipping. In the desktop app it leaves a folder on your computer, and saving again updates the same one.','Elegir la carpeta':'Choose the folder','Guardando en la carpeta…':'Saving in the folder…','Abriendo el proyecto…':'Opening the project…','Buscando en la carpeta…':'Looking in the folder…','No se pudo armar el paquete: un archivo dejó de estar disponible. Si estaba en un pendrive, conectalo.':'The package could not be made: a file is no longer available. If it was on a USB stick, plug it in.','No se pudo usar esa carpeta. Probá con otra, por ejemplo dentro de Documentos.':'That folder could not be used. Try another one, for example inside Documents.','No se pudo guardar en la carpeta. Fijate que haya lugar y que el disco siga conectado.':'Could not save in the folder. Check that there is room and that the disk is still plugged in.','En esa carpeta no hay un proyecto de xekuoia.':'There is no xekuoia project in that folder.','El navegador no dio permiso para abrirlos. Elegí la carpeta donde están.':'The browser did not allow opening them. Choose the folder where they are.','Ahí no está ninguno de los archivos que faltan.':'None of the missing files are there.','Instalar xekuoia':'Install xekuoia','xekuoia quedó instalada. Buscala entre tus programas.':'xekuoia is installed. Find it among your programs.','Videos a la vez':'Videos at once','Sin tope':'No limit','Solo en vivo. Si prendés uno más, el que lleva más tiempo queda quieto como una foto, y sus efectos siguen. Al apagar otro, vuelve a correr.':'Live only. If you switch on one more, the one that has been running longest holds still like a photo, and its effects keep going. When you switch another off, it runs again.','Procesa los videos por su cuenta y exige el doble. Para que copie el monitor, abrila con el botón desde xekuoia.com/app y dejá esta ventana a la vista.':'It processes the videos on its own and works twice as hard. To make it copy the monitor, open it with the button from xekuoia.com/app and keep this window in view.','Aligerar videos':'Lighten videos','Ultraliviano':'Ultra light','Usar versión liviana':'Use a light version','Dejar así':'Leave as is','Aligerando':'Lightening','Ya se están aligerando otros videos. Esperá a que termine.':'Other videos are being lightened. Wait until it finishes.','Con varias capas de video, lo que más exige a la compu es el tamaño y los cuadros por segundo de cada una. Esto pasa los videos cargados a copias livianas, a 30 cuadros y sin sonido. Ultraliviano (540p) pierde algo de detalle: va bien para fondos o con muchos efectos encima. Tus archivos originales no se tocan.':'With several video layers, what strains the computer most is the size and frame rate of each one. This turns your loaded videos into light copies, at 30 frames per second and without sound. Ultra light (540p) loses some detail: it works well for backgrounds or with many effects on top. Your original files are not touched.','No hay videos cargados todavía.':'No videos loaded yet.','Detené la grabación del show antes de aligerar.':'Stop the show recording before lightening.','Tus videos ya están livianos.':'Your videos are already light.','Listo, tus videos quedaron más livianos.':'Done, your videos are lighter now.','Volver a los originales':'Back to the originals','Volviste a los videos originales.':'You are back to the original videos.',
'Automática':'Automatic',
'Completa':'Full',
'Mitad':'Half',
'Vale para la pantalla completa y la salida. En Automática, si la compu no da abasto, baja sola la resolución para que no se trabe.':'Applies to fullscreen and the output. On Automatic, if the computer can’t keep up, it lowers the resolution by itself so it doesn’t freeze.',
'El audio suena solo en esta ventana. Abierta con el botón, la salida copia el monitor cuadro por cuadro: se ve lo mismo y sin demora. Abierta desde un enlace copiado, se dibuja por su cuenta, con la calidad que elijas acá.':'Audio plays only in this window. Opened with the button, the output copies the monitor frame by frame: it shows the same thing with no delay. Opened from a copied link, it draws on its own, at the quality you pick here.',
'Carga baja':'Low load',
'Carga media':'Medium load',
'Carga alta':'High load',
'La compu venía exigida: bajé la resolución para que no se trabe.':'The computer was struggling: I lowered the resolution so it doesn’t freeze.',
'La salida venía exigida: bajó la resolución para que no se trabe.':'The output was struggling: it lowered its resolution so it doesn’t freeze.',
'Esta vista no permite pantalla completa. Abrí el artefacto en su propia pestaña.':'This view doesn’t allow full screen. Open the artifact in its own tab.','Este navegador no tiene WebGL 2: los efectos no van a funcionar.':'This browser has no WebGL 2: effects won’t work.',
'Grabando: girá perillas y quedan en el loop.':'Recording: turn knobs and they stay in the loop.','Grabación lista: dale play y girá perillas.':'Recording armed: press play and turn knobs.','Deshacer':'Undo',
'Ese archivo no se puede usar. Probá con imagen, video o audio.':'That file can’t be used. Try an image, video or audio.','No se pudo leer ese audio. Probá con MP3 o WAV.':'Couldn’t read that audio. Try MP3 or WAV.',
'El navegador bloqueó la ventana. Permití ventanas emergentes para esta página.':'The browser blocked the window. Allow pop-ups for this page.','Enlace copiado. Pegalo en una ventana nueva.':'Link copied. Paste it in a new window.',
'Los enlaces de YouTube no funcionan acá. Usá un enlace de Giphy o soltá el video como archivo.':'YouTube links don’t work here. Use a Giphy link or drop the video in as a file.',
'Pegar enlace de Giphy':'Paste a Giphy link','Enlace de Giphy':'Giphy link','Nombre o enlace de Google Fonts':'Google Fonts name or link','Fuente de Google Fonts':'Google Fonts font','Agregar fuente':'Add font',
'No hay conexión a internet. Conectate a una red wifi o de datos para traer fuentes de Google Fonts y GIFs de Giphy.':'No internet connection. Connect to a wifi or data network to bring in Google Fonts and Giphy GIFs.',
'Te quedaste sin conexión a internet. Giphy y Google Fonts no van a cargar hasta que vuelvas a conectarte.':'You lost your internet connection. Giphy and Google Fonts won’t load until you reconnect.',
'Escribí el nombre de una fuente, por ejemplo Space Grotesk, o pegá su enlace de Google Fonts.':'Type a font name, like Space Grotesk, or paste its Google Fonts link.',
'No pude conectarme con Google Fonts. Revisá tu conexión a internet.':'Couldn’t reach Google Fonts. Check your internet connection.','No pude descargar esa fuente. Revisá tu conexión a internet.':'Couldn’t download that font. Check your internet connection.',
'Lienzo vacío. Sumá capas con + Capa o soltá archivos en el monitor.':'Empty canvas. Add layers with + Layer or drop files on the monitor.','Arrastrá para cambiar el ancho':'Drag to change the width','Arrastrá para cambiar el alto':'Drag to change the height',
'No reconozco ese enlace de Giphy. Copiá el enlace del GIF (giphy.com/gifs/…) o el de "Copiar enlace del GIF".':'I don’t recognize that Giphy link. Copy the GIF link (giphy.com/gifs/…) or use “Copy GIF link”.',
'Eso no parece un enlace.':'That doesn’t look like a link.','Ese enlace no lleva directo a una imagen o un video. Probá con un enlace de Giphy o uno que termine en .mp4, .webm, .png o .jpg.':'That link doesn’t point straight to an image or a video. Try a Giphy link or one ending in .mp4, .webm, .png or .jpg.',
'Dentro de Claude el navegador bloquea imágenes y videos de otros sitios. Los enlaces funcionan en la versión para la compu.':'Inside Claude the browser blocks images and videos from other sites. Links work in the computer version.',
'GIF cargado como imagen fija. Para que se mueva, usá el enlace de Giphy o un MP4.':'GIF loaded as a still image. To make it move, use the Giphy link or an MP4.',
'No se pudo cargar ese enlace: el sitio no permite usarlo desde otra página o no es un archivo directo.':'Couldn’t load that link: the site doesn’t allow use from other pages, or it isn’t a direct file.',
'Salida de xekuoia':'xekuoia output','Esperando a la ventana principal…':'Waiting for the main window…','Conectada. Clic o F para pantalla completa.':'Connected. Click or press F for full screen.',
'No encuentro la ventana principal. Dejá xekuoia abierto en otra pestaña de este mismo navegador y recargá esta.':'Can’t find the main window. Keep xekuoia open in another tab of this same browser and reload this one.',
'Do':'C','Re':'D','Mi':'E','Fa':'F','Sol':'G','La':'A','Si':'B','Do#':'C#','Re#':'D#','Fa#':'F#','Sol#':'G#','La#':'A#','Disolver':'Dissolve'
};
const T_=x=>{const r=trCore(x);return r==null?x:r;};
const PATS=[[/^Partes de (.+)$/,m=>`Parts of ${m[1]}`],[/^Parte (\d)$/,m=>`Part ${m[1]}`],[/^Video pesado: (.+)$/,m=>`Heavy video: ${m[1]}`],[/^Videos pesados: (\d+)$/,m=>`Heavy videos: ${m[1]}`],[/^(?:Es (.+)\. )?Con varias capas puede trabar la salida\. La copia liviana no lleva sonido y tu original no se toca\.$/,m=>(m[1]?`It is ${m[1].replace('cuadros por segundo','frames per second')}. `:'')+'With several layers it can make the output stutter. The light copy has no sound and your original is not touched.'],[/^Video (\d+) de (\d+)(: \d+ %)?$/,m=>`Video ${m[1]} of ${m[2]}${m[3]||''}`],[/^(Cancelado\. )?Videos aligerados: (\d+)\. Guardá el proyecto para conservarlos\.(?: No se pudieron convertir: (\d+)\.)?$/,m=>`${m[1]?'Canceled. ':''}Videos lightened: ${m[2]}. Save the project to keep them.${m[3]?` Could not convert: ${m[3]}.`:''}`],[/^(.+) · cable virtual$/,m=>`${m[1]} · virtual cable`],[/^Cargado en esta capa: (.+)$/,m=>`Loaded in this layer: ${m[1]}`],[/^Listo: el fondo es (#[0-9a-f]{6})\.$/,m=>`Done: the background is ${m[1]}.`],[/^(\d)\. (Subdividir|Extruir|Copiar en puntos|Espiral|Grilla|Torcer|Ruido|Desarmar)$/,m=>`${m[1]}. ${T_(m[2])}`],[/^Listo: se liberaron (.+)\. Si algo se cuelga, la app te va a pedir que vuelvas a abrir esos archivos\.$/,m=>`Done: ${m[1].replace('menos de','less than')} freed. If something crashes, the app will ask you to open those files again.`],[/^No se pudieron abrir (\d+) archivos\. Si están en un disco externo o pendrive, conectalo y tocá de nuevo, o elegilos a mano\.$/,m=>`Could not open ${m[1]} files. If they are on an external drive or USB stick, connect it and tap again, or pick them by hand.`],[/^Escena (\d+) actualizada\.$/,m=>`Scene ${m[1]} updated.`],[/^(\d+) de 16 guardadas$/,m=>`${m[1]} of 16 saved`],[/^Escena (\d+), con cambios$/,m=>`Scene ${m[1]}, changed`],[/^Sonando: escena (\d+)$/,m=>`Playing: scene ${m[1]}`],[/^Escena (\d+), modificada$/,m=>`Scene ${m[1]}, modified`],[/^Escena (\d+), con cambios sin guardar\. Clic: volver a como estaba\.$/,m=>`Scene ${m[1]}, with unsaved changes. Click: bring it back as it was.`],[/^Escena (\d+)\. Clic: ir\.$/,m=>`Scene ${m[1]}. Click: go.`],[/^Actualizar la escena (\d+) con lo que se ve$/,m=>`Update scene ${m[1]} with what you see`],[/^Borrar la escena (\d+)$/,m=>`Delete scene ${m[1]}`],[/^Pad (\d+): guarda la escena (\d+)$/,m=>`Pad ${m[1]}: saves scene ${m[2]}`],[/^Pad (\d+): mantenelo 1 segundo para actualizar la escena (\d+)$/,m=>`Pad ${m[1]}: hold it 1 second to update scene ${m[2]}`],
 [/^Pad (\d+): abre (.+)$/,m=>`Pad ${m[1]}: opens ${T_(m[2])}`],[/^Pad (\d+): no hay pestaña (\d+)$/,m=>`Pad ${m[1]}: there is no tab ${m[2]}`],[/^Pad (\d+): elegí una familia con los pads 1 a 8$/,m=>`Pad ${m[1]}: pick a family with pads 1 to 8`],
 [/^Pad (\d+): (.+) tiene (\d+) efectos$/,m=>`Pad ${m[1]}: ${T_(m[2])} has ${m[3]} effects`],
 [/^Nota (\d+), canal (\d+) → (.+)$/,m=>`Note ${m[1]}, channel ${m[2]} → ${trCore(m[3])??m[3]}`],[/^CC (\d+) = (\d+), canal (\d+)$/,m=>`CC ${m[1]} = ${m[2]}, channel ${m[3]}`],
 [/^Nota (\d+) \(canal (\d+)\) → (.+)$/,m=>`Note ${m[1]} (channel ${m[2]}) → ${trCore(m[3])??m[3]}`],[/^CC (\d+) → (.+)$/,m=>`CC ${m[1]} → ${trCore(m[2])??m[2]}`],
 [/^Pad (\d+): (prende|apaga) (.+)$/,m=>`Pad ${m[1]}: turns ${m[2]==='prende'?'on':'off'} ${T_(m[3])}`],[/^Pad (\d+): (muestra|oculta) la capa (\d+)$/,m=>`Pad ${m[1]}: ${m[2]==='muestra'?'shows':'hides'} layer ${m[3]}`],
 [/^Pad (\d+): no hay capa (\d+) para elegir \(hay (\d+)\)\.$/,m=>`Pad ${m[1]}: there is no layer ${m[2]} to select (there are ${m[3]}).`],[/^Pad (\d+): hay 8 escenas, usá los pads 1 a 8\.$/,m=>`Pad ${m[1]}: there are 8 scenes, use pads 1 to 8.`],
 [/^Pad (\d+): escena (\d+)$/,m=>`Pad ${m[1]}: scene ${m[2]}`],[/^Pad (\d+): perilla (\d+)$/,m=>`Pad ${m[1]}: knob ${m[2]}`],[/^Pad (\d+): muestra la capa (\d+)$/,m=>`Pad ${m[1]}: shows layer ${m[2]}`],
 [/^Pad (\d+): no hay capa (\d+) \(hay (\d+)\)\.$/,m=>`Pad ${m[1]}: there is no layer ${m[2]} (there are ${m[3]}).`],[/^Pad (\d+): (sin efecto|sin acción)$/,m=>`Pad ${m[1]}: ${m[2]==='sin efecto'?'no effect':'no action'}`],
 [/^la lee como tecla del piano(\. Si es un pad, tocá Configurar mi controlador)?$/,m=>`read as a piano key${m[1]?'. If it is a pad, click Set up my controller':''}`],
 [/^Esquina (\d)$/,m=>`Corner ${m[1]}`],
 [/^(\d+) nodos? y (\d+) líneas?\.$/,m=>`${m[1]} node${m[1]==='1'?'':'s'} and ${m[2]} line${m[2]==='1'?'':'s'}.`],
 [/^Usar el color (#[0-9a-f]+)$/i,m=>`Use color ${m[1]}`],
 [/^(\d+) objetos 3D nuevos\.$/,m=>`${m[1]} new 3D objects.`],
 [/^No pude leer (.+)\. Probá con OBJ, GLB o STL\.$/,m=>`Couldn’t read ${m[1]}. Try OBJ, GLB or STL.`],
 [/^Fuente agregada: (.+)\.$/,m=>`Font added: ${m[1]}.`],
 [/^No encontré "(.+)" en Google Fonts\. Revisá cómo se escribe o pegá el enlace de la fuente\.$/,m=>`Couldn’t find "${m[1]}" on Google Fonts. Check the spelling or paste the font’s link.`],
 [/^Faltan (1 archivo|\d+ archivos) de este proyecto\. Elegí la carpeta.*$/,m=>`${m[1]==='1 archivo'?'1 file is':m[1].replace(' archivos',' files are')} missing from this project. Choose the folder where they are, for example the project’s: it looks inside and connects them. You can also drop them here.`],
 [/^Conecté (1 archivo|\d+ archivos)\. Los que quedan no están ahí\.$/,m=>`Connected ${m[1].replace('archivos','files').replace('archivo','file')}. The rest are not there.`],[/^Proyecto guardado en la carpeta (.+)\.$/,m=>`Project saved in the folder ${m[1]}.`],[/^Guardando en la carpeta… (\d+ %)$/,m=>`Saving in the folder… ${m[1]}`],[/^Armando el paquete… (\d+ %)$/,m=>`Building the package… ${m[1]}`],[/^Se guardó, pero (?:falta|faltan): (.+?)(?: y (\d+) más)?\.(Buscar)?$/,m=>`Saved, but missing: ${m[1]}${m[2]?` and ${m[2]} more`:''}.`],[/^Copia guardada en la carpeta (.+)\.$/,m=>`Copy saved in the folder ${m[1]}.`],[/^Ese archivo lo (?:usa la escena|usan las escenas) (.+)\. Para quitarlo, primero sacalo de ahí\.$/,m=>`That file is used by scene ${m[1]}. To remove it, take it out of there first.`],
 [/^Faltan (1 archivo|\d+ archivos) de la sesión anterior\.$/,m=>`${m[1]==='1 archivo'?'1 file is':m[1].replace(' archivos',' files are')} missing from the last session.`],
 [/^Proyecto abierto: (.+)\. Las capas están ocultas: lanzalas con el ojo o las teclas\.$/,m=>`Project opened: ${m[1]}. Layers are hidden: launch them with the eye or the keys.`],
 [/^Proyecto abierto: (.+)\.$/,m=>`Project opened: ${m[1]}.`],
 [/^(Video|Imagen|Track de audio), ([\d,]+) MB$/,m=>`${T_(m[1])}, ${m[2].replace(',','.')} MB`],
 [/^(\d+) efectos?$/,m=>`${m[1]} effect${m[1]==='1'?'':'s'}`],
 [/^(\d+) efectos? sobre todo$/,m=>`${m[1]} effect${m[1]==='1'?'':'s'} on everything`],
 [/^(\d+) perillas$/,m=>`${m[1]} knobs`],[/^(\d+) pads$/,m=>`${m[1]} pads`],
 [/^(\d+) salidas conectadas\.$/,m=>`${m[1]} outputs connected.`],
 [/^Capa (\d+) de (\d+)$/,m=>`Layer ${m[1]} of ${m[2]}`],
 [/^En (.+)$/,m=>`On ${T_(m[1])}`],
 [/^Beat (\d+) de (\d+)$/,m=>`Beat ${m[1]} of ${m[2]}`],
 [/^Cuadro (\d+) de (\d+)$/,m=>`Frame ${m[1]} of ${m[2]}`],
 [/^Listo: ([\d,]+) MB, (\w+)( con audio)?\.$/,m=>`Done: ${m[1].replace(',','.')} MB, ${m[2]}${m[3]?' with audio':''}.`],
 [/^(\d+) × (\d+), 30 cuadros por segundo, ([\d,]+) s, (\d+) capas?(, con música)?\.$/,m=>`${m[1]} × ${m[2]}, 30 frames per second, ${m[3].replace(',','.')} s, ${m[4]} layer${m[4]==='1'?'':'s'}${m[5]?', with music':''}.`],
 [/^Capa eliminada: (.+)\.$/,m=>`Layer deleted: ${T_(m[1])}.`],[/^Capa duplicada: (.+)$/,m=>`Layer duplicated: ${T_(m[1])}`],[/^Duplicar (.+)$/,m=>`Duplicate ${T_(m[1])}`],[/^La copia de “(.+)” mantiene todos sus efectos\. Podés dejarle el mismo (video|archivo) o cambiarlo por otro\.$/,m=>`The copy of “${m[1]}” keeps all its effects. You can keep the same ${m[2]==='video'?'video':'file'} or swap it for another one.`],[/^Capa nueva: (.+)$/,m=>`New layer: ${T_(m[1])}`],[/^(\d+) capas nuevas de media\.$/,m=>`${m[1]} new media layers.`],
 [/^Track cargado: (.+)\. El proyecto sigue en (\d+:[\d.]+)\.$/,m=>`Track loaded: ${m[1]}. The project stays at ${m[2]}.`],[/^El track dura (\d+:[\d.]+) y el proyecto, (\d+:[\d.]+)\.$/,m=>`The track lasts ${m[1]} and the project ${m[2]}.`],[/^Ajustar a (\d+:[\d.]+)$/,m=>`Fit to ${m[1]}`],
 [/^Track cargado: (.+)$/,m=>`Track loaded: ${m[1]}`],[/^Entrada en vivo: (.+)$/,m=>`Live input: ${m[1]}`],[/^Track: (.+)$/,m=>`Track: ${m[1]}`],
 [/^Guardado como (.+)\.$/,m=>`Saved as ${m[1]}.`],[/^Descargado: (.+)\.$/,m=>`Downloaded: ${m[1]}.`],
 [/^No se pudo exportar: (.+)\.$/,m=>`Couldn’t export: ${T_(m[1])}.`],[/^No se pudo abrir la entrada \((.+)\)\.$/,m=>`Couldn’t open the input (${m[1]}).`],
 [/^No se pudo abrir (.+)\.$/,m=>`Couldn’t open ${m[1]}.`],[/^No se pudo copiar\. El enlace es: (.+)$/,m=>`Couldn’t copy. The link is: ${m[1]}`],
 [/^Perilla nueva: CC (\d+) ahora es la perilla (\d+)\.$/,m=>`New knob: CC ${m[1]} is now knob ${m[2]}.`],
 [/^Nota (\d+) \(canal (\d+)\)$/,m=>`Note ${m[1]} (channel ${m[2]})`],
 [/^(.+) controla: (.+)\.$/,m=>`${T_(m[1])} controls: ${T_(m[2])}.`],
 [/^(.+): prender (.+)$/,m=>`${T_(m[1])}: toggle ${T_(m[2])}`],[/^Ver u ocultar (.+)$/,m=>`Show or hide ${T_(m[1])}`],
 [/^(.+): ajustar$/,m=>`${T_(m[1])}: adjust`],
 [/^Mover (.+) \(o Alt \+ flechas\)$/,m=>`Move ${T_(m[1])} (or Alt + arrows)`],
 [/^Tecla (\w)$/,m=>`Key ${m[1]}`], [/^Show guardado: (.+), (.+)\.$/,m=>`Show saved: ${m[1]}, ${m[2]}.`],[/^(Mitad de resolución|mitad de resolución), unos (.+) GB por hora\.$/,m=>`Half resolution, about ${m[2]} GB per hour.`],[/^Full HD, unos (.+) GB por hora\.$/,m=>`Full HD, about ${m[1]} GB per hour.`],[/^Full HD, más detalle, unos (.+) GB por hora\.$/,m=>`Full HD, more detail, about ${m[1]} GB per hour.`], [/^En esta vista el video se guarda en la memoria del navegador y se descarga al detener: hasta 2 GB, unos (\d+) minutos en esta calidad\.$/,m=>`In this view the video is kept in browser memory and downloads when you stop: up to 2 GB, about ${m[1]} minutes at this quality.`], [/^Escena (\d+)$/,m=>`Scene ${m[1]}`],[/^Escena (\d+) guardada\.$/,m=>`Scene ${m[1]} saved.`],[/^Escena (\d+) borrada\.$/,m=>`Scene ${m[1]} deleted.`],[/^La escena (\d+) está vacía\.$/,m=>`Scene ${m[1]} is empty.`],[/^Escena (\d+), vacía: tocá para guardar lo que se ve$/,m=>`Scene ${m[1]}, empty: click to save what you see`],[/^Escena (\d+)\. Clic: ir\. Shift\+clic: reemplazar\. Alt\+clic: borrar\.$/,m=>`Scene ${m[1]}. Click: go. Shift+click: replace. Alt+click: delete.`],[/^Escena (\d+) vacía\. Clic: guardar lo que se ve ahora\.$/,m=>`Scene ${m[1]} empty. Click: save what you see now.`],[/^Ir a la escena (\d+)$/,m=>`Go to scene ${m[1]}`],
 [/^Quitar (.+) del banco$/,m=>`Remove ${m[1]} from the bank`],[/^Usar (.+) en Media$/,m=>`Use ${m[1]} in Media`],[/^Agregar como capa (.+)$/,m=>`Add as layer ${m[1]}`],
 [/^Quitar animación de (.+)$/,m=>`Remove animation from ${T_(m[1])}`],
 [/^(Ocultar|Mostrar|Eliminar|Encender|Apagar|Restablecer|Animar|Usar) (.+)$/,m=>`${{Ocultar:'Hide',Mostrar:'Show',Eliminar:'Delete',Encender:'Turn on',Apagar:'Turn off',Restablecer:'Reset',Animar:'Animate',Usar:'Use'}[m[1]]} ${T_(m[2])}`],
 [/^(Vertical|Horizontal|Cuadrado) (\d+:\d+)$/,m=>`${T_(m[1])} ${m[2]}`]
];
function trCore(s){
  if(DICT[s]!=null)return DICT[s];
  for(const [re,fn] of PATS){const m=s.match(re);if(m)return fn(m);}
  if(/\. /.test(s)){const parts=s.split(/(?<=\.) /),out=parts.map(p=>{const d=DICT[p]??(PATS.some(([re])=>re.test(p))?trCore(p):null);if(d!=null)return d;const q=p.replace(/\.$/,'');const t=q!==p?trCore(q):null;return t==null?null:t+'.';});
    if(out.every(x=>x!=null))return out.join(' ');}
  if(s.includes(', ')){const parts=s.split(', '),out=parts.map(p=>trCore(p));if(out.some(x=>x!=null))return parts.map((p,i)=>out[i]??p).join(', ');}
  return null;
}
function tr(src){const s=src.trim();if(!s)return null;const r=trCore(s);if(r==null)return null;return src.match(/^\s*/)[0]+r+src.match(/\s*$/)[0];}
let LANG='es';const ORIG=new WeakMap(),AORIG=new WeakMap(),TATTR=['aria-label','title','placeholder'];
function trText(n){if(LANG!=='en')return;const p=n.parentElement;if(!p||p.closest('textarea,script,style,.notr'))return;const v=n.nodeValue;if(!v||!/[A-Za-zÁ-ú]/.test(v))return;
  const t=tr(v);if(t!=null&&t!==v){if(!ORIG.has(n))ORIG.set(n,v);n.nodeValue=t;}}
function trAttrs(el){if(LANG!=='en'||!el.getAttribute)return;for(const a of TATTR){const v=el.getAttribute(a);if(!v)continue;const t=tr(v);if(t!=null&&t!==v){const o=AORIG.get(el)||{};if(!(a in o)){o[a]=v;AORIG.set(el,o);}el.setAttribute(a,t);}}}
function walkTr(root){if(root.nodeType===3){trText(root);return;}if(root.nodeType!==1)return;trAttrs(root);const tw=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let n;while((n=tw.nextNode()))n.nodeType===3?trText(n):trAttrs(n);}
const MO=new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(walkTr);else if(m.type==='characterData')trText(m.target);else if(m.type==='attributes')trAttrs(m.target);}});
function setLang(l){LANG=l==='en'?'en':'es';document.documentElement.lang=LANG;try{localStorage.setItem('bastidor-lang',LANG);}catch(e){}
  if($('#help')?.classList.contains('open'))drawHelp();
  if(LANG==='en'){walkTr(document.body);MO.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TATTR});}
  else{MO.disconnect();const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let n;
    while((n=tw.nextNode())){if(n.nodeType===3){if(ORIG.has(n)){n.nodeValue=ORIG.get(n);ORIG.delete(n);}}else{const o=AORIG.get(n);if(o){for(const a in o)n.setAttribute(a,o[a]);AORIG.delete(n);}}}}
  document.querySelectorAll('#langSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===LANG));}

if(!OUT){$('#langSeg').addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b)setLang(b.dataset.lang);});}
/* ================= boot ================= */
setPlayIcon();
if(!gl)toast('Este navegador no tiene WebGL 2: los efectos no van a funcionar.');
if(OUT){/* waits for state */}
else{S.fmt='16:9';blankScene(true);updateProjBtn();
  try{localStorage.removeItem('bastidor-v4');localStorage.removeItem('xekuoia-bin');}catch(e){}
  setTimeout(()=>{READY=true;rescueOffer();},0);}
try{const l=localStorage.getItem('bastidor-lang');if(l)setLang(l);else if(!/^es/i.test(navigator.language||''))setLang('en');else setLang('es');}catch(e){setLang('es');}
Promise.all(Object.keys(FONTS).map(ensureFont)).then(refresh);document.fonts.ready.then(refresh);
window.__bastidor={pump,_midiOk:()=>{midiState='ok';drawMidiSheet();},prof:()=>PROF,S,applyScene,selectLayer,toggleFx,refresh,onMidi:d=>onMidi({data:d}),moveLayer,deleteLayer,boost:()=>BOOST,aud:()=>({mode:AUD.mode,err:AUD.err,label:AUD.label,lvl:{...LIV}})};
}
