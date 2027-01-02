// El cliente y el diario de sala comparten coordenadas y transiciones del pueblo.
globalThis.plaza43=(()=>{
  const X=3024,Z=-135,H=7;
  const spot=(x,z)=>({x:X+x,z:Z+z});
  const houses=[spot(-16,-12),spot(3,-21),spot(22,-17)];
  const fires=[spot(-23,12),spot(10,17)],snow=[spot(-8,6),spot(3,6)],spa=spot(24,4);
  const sites={fire:fires,figure:snow,decor:houses.slice(1),cocoa:[spot(-16,-13)]};
  const targets={town:spot(0,24),cafe:spot(-16,-5),spring:spot(24,11),lodges:spot(3,-14),bonfire:fires[0],snowman:snow[0]};
  const labels={town:'Pueblo nevado',cafe:'Café Canela',spring:'Aguas termales',lodges:'Cabañas alpinas',bonfire:'Fogata del pinar',snowman:'Jardín de nieve'};
  function region(x,z,extra=0){
    const u=Math.abs(x-X),v=z-Z;
    return u<=39+extra&&Math.abs(v)<=32+extra||u<=7+extra&&v>=26&&v<=76;
  }
  function terrain(x,z,d,y){
    const u=Math.abs(x-X),v=z-Z;
    if(d<22||u>56||Math.abs(v)>80)return y;
    const fade=n=>{n=Math.min(1,Math.max(0,n));return n*n*(3-2*n)};
    const square=fade((56-u)/15)*fade((51-Math.abs(v))/16);
    const trail=v>0?fade((17-u)/9):0;
    const k=Math.max(square,trail)*fade((d-22)/17);
    return y+(H-y)*k;
  }
  function empty(){return {fire:[0,0],figure:[0,0],decor:[0,0],cocoa:[0]}}
  function apply(data,{key,i,was,op43},x,z){
    if(typeof key!=='string'||!Object.hasOwn(sites,key)||!Number.isInteger(i)||i<0||i>=sites[key].length)return false;
    const p=sites[key][i];
    if(!Number.isFinite(x)||!Number.isFinite(z)||Math.hypot(x-p.x,z-p.z)>5.9||data[key][i]!==was)return false;
    let value;
    if(key==='figure'){
      if(op43==='build'&&was<3)value=was+1;
      else if(op43==='hat'&&was>=3)value=was===5?3:was+1;
      else if(op43==='reset'&&was>0)value=0;
      else return false;
    }else if(op43!=='next')return false;
    else value=(was+1)%({fire:2,decor:3,cocoa:4})[key];
    data[key][i]=value;
    return true;
  }
  function blocked(x,z){
    if(!region(x,z))return false;
    return houses.some((p,i)=>{
      const u=x-p.x,a=Math.abs(u),v=z-p.z;
      return a<5.83&&Math.abs(v)<4.93&&(a>4.82||v< -3.92||v>3.88&&a>.91||
        v< -2.21&&u< -1.3||u>3&&v> -1.2&&v<3.87||
        (i===0?v< -1.35&&u> -2.04&&u<4.1:u< -1.41&&v> -.42));
    });
  }
  return {blocked,X,Z,H,spot,houses,fires,snow,spa,sites,targets,labels,region,terrain,empty,apply};
})();
