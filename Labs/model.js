'use strict';
const tau=2*Math.PI;
function turnModel(r,hold,angle){
  const v=hold==='speed'?4:2*r,omega=v/r,d=angle*Math.PI/180,dt=d/omega,dv=2*v*Math.sin(d/2);
  const pos=t=>[r*Math.cos(omega*t),r*Math.sin(omega*t)];
  const vel=t=>[-v*Math.sin(omega*t),v*Math.cos(omega*t)];
  return {r,v,omega,d,dt,dv,a:v*omega,avg:dv/dt,T:tau/omega,pos,vel};
}
function helixModel(angle,speed,field,charge,mass){
  const q=charge*1.6e-19, m=mass*1e-26,v=speed*1e5,om=q*field/m;
  const u=angle===180||angle===0?0:v*Math.sin(angle*Math.PI/180);
  const w=angle===90?0:v*Math.cos(angle*Math.PI/180);
  const T=om&&u?tau/Math.abs(om):null,r=T?u/Math.abs(om):null,dz=T?w*T:null;
  const pos=t=>T?[u/om*Math.sin(om*t),-2*u/om*Math.sin(om*t/2)**2,w*t]:[u*t,0,w*t];
  const vel=t=>[u*Math.cos(om*t),-u*Math.sin(om*t),w];
  return {u,w,v,om,r,T,dz,p:T?Math.abs(dz):null,pos,vel};
}
if(typeof module!=='undefined')module.exports={turnModel,helixModel};
