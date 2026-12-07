// Se inserta como primer elemento del cuerpo para decidir el estado antes del primer pintado.
// Sin movimiento reducido, sin enlace con ancla y sin venir de «atrás» se reproduce; en otro caso, la página queda lista sin intro.
// Si el logo no carga, se salta la intro (así no queda un fondo vacío). Lanza solo a los 3.4 s de que el logo esté cargado, o antes con un clic, tecla, rueda o toque.
export const INTRO_SCRIPT = `(function(){var d=document.documentElement,w=window,skip=false;try{var n=performance.getEntriesByType('navigation')[0];skip=w.matchMedia('(prefers-reduced-motion: reduce)').matches||(n&&n.type==='back_forward')||location.hash.length>1||/[?&]intro=0/.test(location.search)}catch(e){}
if(skip){d.setAttribute('data-intro','skip');return}
d.setAttribute('data-intro','play');
var st='play',t0=0,tm;
function set(s){st=s;d.setAttribute('data-intro',s)}
function go(){if(st!=='play')return;clearTimeout(tm);set('launch');setTimeout(function(){try{w.dispatchEvent(new Event('wf-gust'))}catch(e){}},380);setTimeout(function(){set('reveal')},620);setTimeout(function(){set('done')},1700)}
function ready(){if(t0)return;t0=Date.now();d.setAttribute('data-intro-ready','');tm=setTimeout(go,3400)}
var im=new Image();im.onload=ready;im.onerror=function(){if(st==='play')set('skip')};im.src='/nueva/winflow-mark-xl.png';setTimeout(ready,2500);
function early(){if(!t0||Date.now()-t0<800)return;go()}
['pointerdown','wheel','keydown','touchstart'].forEach(function(e){w.addEventListener(e,early,{passive:true})});
setTimeout(function(){if(st==='play'){go()}},12000);
setTimeout(function(){if(st!=='done')set('done')},15000);
})();`
