'use strict';
const $=id=>document.getElementById(id), scene=$('scene'), lime='#cdfb62',rose='#ff86b4',iris='#af99ff',white='#fff',soft='#8d82b6';
const show=(id,value)=>$(id).textContent=value, put=(id,value)=>$(id).innerHTML=value;
const num=(x,k=3)=>Math.abs(x)<0.5*10**(-k)?(0).toFixed(k):x.toFixed(k).replace('-','−');
const line=([x,y],[u,v],c=soft,b=1.5,d='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+b+'" stroke-dasharray="'+d+'"/>';
function arrow(a,b,c,w=3,d=''){
 const [x,y]=b,t=Math.atan2(y-a[1],x-a[0]);
 return line(a,b,c,w,d)+[.48,-.48].map(i=>line(b,[x-11*Math.cos(t+i),y-11*Math.sin(t+i)],c,w)).join('');
}
const circle=([x,y],r=5,c=white,s='none',w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const text=(x,y,t,c=white,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" fill="'+c+'">'+t+'</text>';
const range=(id,label,min,max,step,value,unit)=>'<div class="range"><label for="'+id+'">'+label+'<output id="'+id+'Val"></output></label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+value+'" step="'+step+'" data-unit="'+unit+'"></div>';
const val=id=>Number($(id).value);
let helix=false,revealed=false,play=false,phase=0,last=0,frame,model,duration,drag;
function pause(){play=false;cancelAnimationFrame(frame);show('play','Play')}
function init(){
 pause();phase=0;drag=null;revealed=false;helix=location.hash==='#helix';
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash===(helix?'#helix':'#turn')?'page':'false'));
 show('kicker',helix?'H01   ·   Magnetic fields   ·   p. 12':'C01   ·   Circular motion   ·   p. 5');
 put('title',helix?'What does the circle <em>hide?</em>':'How fast does velocity <em>turn?</em>');
 show('lead',helix?'Look along the field, then turn the camera. The same particle leaves a different trace in each view.':'Compare two velocity arrows over a short interval. Slide them to a common tail and follow the change between their tips.');
 show('predict',helix?'At fixed speed, change the entry angle from 30° to 60°. What happens to the radius?':'Halve the interval from a quarter turn to an eighth. What happens to the magnitude of the average acceleration?');
 put('options',['Increases','Decreases','Stays the same'].map((v,i)=>'<button data-guess="'+i+'">'+v+'</button>').join(''));
 show('feedback','');
 $('rate').value=matchMedia('(prefers-reduced-motion: reduce)').matches?'.25':'1';
 $('camera').hidden=!helix;scene.setAttribute('class',helix?'helix':'turn');
 put('settings',helix?
 range('theta','Angle from +z',0,180,5,30,'°')+range('speed','Speed',1,6,.5,2,' × 10⁵ m/s')+range('field','Field',0,.6,.05,.25,' T')+range('mass','Mass',1,5,.5,2,' × 10⁻²⁶ kg')+
 '<label for="charge">Charge</label><select id="charge"><option value="1">+1.6 × 10⁻¹⁹ C</option><option value="-1">−1.6 × 10⁻¹⁹ C</option><option value="0">Neutral</option></select><div class="row"><button id="compare">60° only</button><button id="challenge">H01-04</button></div><p class="hint">H01-04 sets the second run at twice the original speed and 60°. Both presets restore the original mass, charge and field.</p>':
 range('radius','Radius',1,5,.25,2,' m')+
 '<label for="hold">Keep constant</label><select id="hold"><option value="speed">Speed · 4 m/s</option><option value="omega">Angular speed · 2 rad/s</option></select>'+
 range('interval','Angle between samples',1,180,.5,90,'°')+'<div class="row"><button id="halve">Halve interval</button><button id="double">Set 4 m</button></div><p class="hint">The reference motion has a radius of 2 m and a speed of 4 m/s. Try a radius of 4 m with each quantity held constant.</p>');
 put('angles',helix?range('yaw','Orbit',-180,180,1,0,'°')+range('tilt','Tilt',-85,85,1,0,'°'):'');
 show('paper',helix?'On a rectangle 79 mm wide and 136 mm tall, draw a diagonal from bottom right to top left. Roll the sheet so the tall edges meet and the line faces out. Compare the view down the tube with the side view. Swap the width and height for 60°. See p. 14.':'Draw two 80 mm velocity arrows with a common tail and an angle of 90° between them. Repeat at 45°. Each 20 mm represents 1 m/s. Measure the gap between tips, convert to speed and divide by 0.785 s and 0.393 s respectively. See p. 14.');
 document.querySelectorAll('#settings input,#settings select').forEach(e=>e.oninput=()=>refresh(true));
 if(helix){
 for(let [id,y,t] of [['end',0,0],['side',90,0],['orbit',57,26]])$(id).onclick=()=>camera(y,t);
 for(let id of ['yaw','tilt'])$(id).oninput=()=>camera(val('yaw'),val('tilt'));
 for(let id of ['compare','challenge'])$(id).onclick=()=>{for(let [k,v] of Object.entries({theta:60,speed:id==='challenge'?4:2,field:.25,mass:2,charge:1}))$(k).value=v;refresh(true)};
 }else{
 $('halve').onclick=()=>{$('interval').value=Math.max(1,val('interval')/2);refresh(true)};
 $('double').onclick=()=>{$('radius').value=4;refresh(true)};
 }
 document.querySelectorAll('[data-guess]').forEach(e=>e.onclick=()=>{
 revealed=true;
 const a=helix?'The radius grows from 0.050 m to 0.087 m. The velocity across the field increases while the period stays fixed.':'The average rises from 7.20 to 7.80 m/s². The gap between the tips shrinks by less than half, while the elapsed time halves.';
 show('feedback',(e.dataset.guess==='0'?'Correct. ':'Revisit your prediction. ')+a);
 document.querySelectorAll('[data-guess]').forEach(b=>{b.disabled=true;b.setAttribute('aria-pressed',String(b===e))});
 refresh(true);
 });
 refresh(true);
}
function refresh(reset){
 if(reset){pause();phase=0}
 document.querySelectorAll('#settings input,#settings select,#settings button,#play,#step,#rate').forEach(e=>e.disabled=!revealed);
 for(let id of ['results','reading'])$(id).hidden=!revealed;
 model=helix?helixModel(val('theta'),val('speed'),val('field'),val('charge'),val('mass')):turnModel(val('radius'),$('hold').value,val('interval'));
 duration=helix?(model.T?2*model.T:3.2e-6):model.dt;
 if(!helix)$('halve').disabled=!revealed||val('interval')<=1||!Number.isInteger(val('interval'));
 updateOutputs();draw();if(revealed)results();
}
function updateOutputs(){
 document.querySelectorAll('input[type=range]').forEach(e=>{const s=e.value+e.dataset.unit;show(e.id+'Val',s);e.setAttribute('aria-valuetext',s)});
}
function camera(y,t){$('yaw').value=y;$('tilt').value=t;updateOutputs();draw()}
function turn(t){
 const m=model,rad=105*Math.sqrt(m.r/2),size=Math.min(rad,142),o=[164,190],tail=[506,190];
 const point=([x,y])=>[o[0]+x*size/m.r,o[1]-y*size/m.r];
 const tip=([x,y],a,n)=>[a[0]+x*n/m.v,a[1]-y*n/m.v];
 const a=point(m.pos(0)),b=point(m.pos(m.dt)),c=point(m.pos(t));
 const v0=m.vel(0),v1=m.vel(m.dt);
 let s=line([330,34],[330,337],soft,1,'3 6')+circle(o,size,'none',soft)+line(o,a,soft,1,'5 4')+line(o,b,soft,1,'5 4');
 s+=text(164,24,'Track',white)+text(500,24,'Common tail',white);
 for(let i=0;i<16;i++)s+=circle(point(m.pos(i*m.T/16)),2,iris)
 for(let [p,v,col] of [[a,v0,iris],[b,v1,rose]]){
 s+=arrow(p,tip(v,p,48),col)+circle(p,4,col)+arrow(tail,tip(v,tail,119),col,3.5)
 }
 const A=tip(v0,tail,119),D=tip(v1,tail,119)
 s+=circle(o,3)+circle(c,7,lime)+circle(tail,4)+text(531,73,'v₀',iris)+text(D[0]-16,D[1]+8,'v₁',rose);
 if(revealed){
 if(m.d>.14)s+=arrow(A,D,lime,3,'6 4');else s+=line(A,D,lime,4);
 s+=text(493,351,'Δv from tip to tip',lime);
 }
 show('viewname','Overhead · +y up');show('time',num(t)+' s');
 show('caption',revealed?'Violet marks the first velocity and pink the second. The dashed arrow is their difference. Arrow lengths are normalised to compare directions.':'Choose a prediction to reveal the change between the two velocities.');
 return s;
}
function helixView(t){
 const m=model,yaw=val('yaw')*Math.PI/180,tilt=val('tilt')*Math.PI/180;
 const proj=([x,y,z])=>[x*Math.cos(yaw)+z*Math.sin(yaw),y*Math.cos(tilt)+(x*Math.sin(yaw)-z*Math.cos(yaw))*Math.sin(tilt)];
 const mid=proj([0,0,m.w*duration/2]),axis=proj([0,0,m.w*duration]);
 const bound=m.T?2*m.r:Math.abs(m.u*duration);
 const scale=Math.min(264/(bound+Math.abs(axis[0])/2||1),139/(bound+Math.abs(axis[1])/2||1));
 const screen=p=>{const [x,y]=proj(p);return [330+scale*(x-mid[0]),183-scale*(y-mid[1])]};
 const point=a=>screen(m.pos(a));
 const end=val('yaw')===0&&!val('tilt'),side=val('yaw')===90&&!val('tilt');
 for(let [id,on] of [['end',end],['side',side],['orbit',val('yaw')===57&&val('tilt')===26]])$(id).setAttribute('aria-pressed',String(on));
 let s='';
 if(m.T&&!end)s+=line(screen([0,-m.u/m.om,0]),screen([0,-m.u/m.om,m.w*duration]),soft,1.4,'5 5');
 if(m.T&&end)s+=line(point(0),screen([0,-m.u/m.om,0]),soft,1.7,'5 5')+circle(screen([0,-m.u/m.om,0]),3,white)
 const pts=Array.from({length:321},(_,j)=>point(duration*j/320));
 s+='<polyline points="'+pts.join(' ')+'" stroke="'+iris+'" fill="none" stroke-width="3.4" stroke-linejoin="round"/>';
 for(let j=0;j<9;j++)s+=circle(point(j*duration/8),4,rose);
 if(m.T&&end)s+=arrow(point(m.T*.055),point(m.T*.085),rose,3);
 s+=circle(point(0),8,'none',white,1.6)+circle(point(t),6,lime);
 const o=[84,275];
 for(let [a,c,l] of [[[1,0,0],rose,'x'],[[0,1,0],iris,'y'],[[0,0,1],lime,'z']]){
 const [x,y]=proj(a);
 if(x*x+y*y>.035)s+=arrow(o,[84+x*44,275-y*44],c,2)+text(84+x*61,281-y*61,l,c)
 }
 if(end)s+=text(18,36,val('field')?'⊙ B toward you':'Zero field',lime,'start');
 const bar=10**Math.floor(Math.log10(108/scale)),step=[1,2,5].filter(a=>a*bar*scale<=108).pop()*bar;
 s+=line([625-step*scale,321],[625,321],white,2)+text(625,346,Number(step.toPrecision(2))+' m',white,'end');
 show('viewname',end?'End view · from +z':side?'Side view · from −x':'Orbit · orthographic');
 show('time',num(t*1e6,2)+' μs');
 let msg=m.T?(end?'At the top of the positive-charge trace, motion is to the right. Switch to the oblique view to see depth.':'Pink dots mark quarter turns. The open ring is the start. The lime dot tracks the particle.'):'Straight motion. When the line points at the camera it projects to a single point.';
 if(end&&m.T&&m.om<0)msg='The particle starts at the bottom, moving right. The centre is above the start. Switch views to see depth.';
 show('caption',msg);return s
}
function draw(){
 const t=duration*phase;
 put('scene',helix?helixView(t):turn(t));
 scene.setAttribute('aria-label',$('viewname').textContent+'. '+$('caption').textContent);
}
function results(){
 const m=model;
 let rows,heads,values,why;
 if(helix){
 values=[['Radius',m.T?num(m.r,4)+' m':'No turn'],['Period',m.T?num(m.T*1e6)+' μs':'No turn'],['Signed advance',m.T?num(m.dz)+' m':'No turn'],['Pitch',m.T?num(m.p)+' m':'No turn']];
 heads=['Time (μs)','x (m)','y (m)','z (m)'];
 rows=Array.from({length:5},(_,i)=>{const t=(m.T||duration)*i/4;return [num(t*1e6),...m.pos(t).map(v=>num(v,4))]});
 why=m.T?(m.w===0?'At 90° there is no axial advance. The spatial path is a circle.':'Only the transverse velocity turns. The constant axial velocity carries the circle '+(m.w>0?'along +z.':'along −z.'))+' Reversing charge reverses the first deflection.':'The magnetic force vanishes. Radius, period and pitch have no meaning for this straight path.';
 }else{
 values=[['Velocity change',num(m.dv,2)+' m/s'],['Average magnitude',num(m.avg,2)+' m/s²'],['Instantaneous',num(m.a,2)+' m/s²']];
 heads=['Time (s)','vₓ (m/s)','vᵧ (m/s)'];rows=[0,m.dt].map(t=>[num(t),...m.vel(t).map(v=>num(v,2))]);
 why='At '+num(m.v,2)+' m/s and '+num(m.omega,2)+' rad/s, the instantaneous acceleration is '+num(m.a,2)+' m/s². The average acceleration points inward at the midpoint of the sampled arc.';
 }
 put('values',values.map(([l,v])=>'<span>'+l+'<b>'+v+'</b></span>').join(''));
 show('explain',why);
 put('samples','<table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>');
}
function tick(now){
 if(!play)return;
 phase=Math.min(1,phase+Math.min(80,now-last)*val('rate')/(helix?7000:3400));last=now;draw();
 if(phase>=1)pause();else frame=requestAnimationFrame(tick);
}
$('play').onclick=()=>{if(play){pause();return}if(phase>=1)phase=0;play=true;show('play','Pause');last=performance.now();frame=requestAnimationFrame(tick)};
$('step').onclick=()=>{pause();phase=phase>=1?0:Math.min(1,phase+1/16);draw()};
$('reset').onclick=()=>{init();$('options').firstElementChild.focus()};
scene.onpointerdown=e=>{if(!helix)return;scene.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,val('yaw'),val('tilt')]};
scene.onpointermove=e=>{if(!drag)return;camera(drag[2]+(e.clientX-drag[0])*.6,drag[3]+(e.clientY-drag[1])*.6)};
scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=()=>drag=null;
window.onhashchange=init;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});init();
