// El juego y la voz usan contextos distintos. Silenciar el paisaje no abre ni cierra el micro.
function makePreferences({state,save,changeMotion,pause,available,unlock}){
  const $=id=>document.getElementById(id);
  const defaults={ambient:75,effects:90,music:80,spatial:true,duck:true,large:false,contrast:false,
    calm:false,captions:false,slow:false,alerts:true};
  const value=k=>{
    const v=state().prefs?.[k];
    return typeof defaults[k]==='number'?Number.isFinite(v)?Math.min(100,Math.max(0,v)):defaults[k]:
      typeof v==='boolean'?v:defaults[k];
  };
  const dialog=document.createElement('dialog');
  dialog.id='preferences';dialog.setAttribute('aria-labelledby','settingsTitle');
  dialog.innerHTML=`<header><h2 id="settingsTitle">Ajustes</h2><button type="button">Listo</button></header>
    <fieldset><legend>Sonido del juego</legend></fieldset>
    <p>El micrófono y el volumen de cada persona están en Amigos → Voz de proximidad.</p>
    <fieldset><legend>Accesibilidad y avisos</legend></fieldset>`;
  const fields=dialog.querySelectorAll('fieldset'),inputs={};
  const cue=document.createElement('div');
  cue.id='soundCue';cue.hidden=true;cue.setAttribute('role','status');
  document.body.append(dialog,cue);
  let cueTimer,heard=0,applied='',mix;
  const switches={sound:'Sonido del juego',effects:'Efectos',ambient:'Ambiente',music:'Música',spatial:'Sonido direccional y voz estéreo',
    duck:'Bajar el juego mientras hablan',large:'Texto y botones más grandes',contrast:'Contraste alto',
    calm:'Reducir movimiento y destellos',captions:'Mostrar señales sonoras en texto',slow:'Más tiempo para leer avisos',
    alerts:'Avisar al cambiar el evento de sala'};
  for(const [k,label] of Object.entries(switches)){
    const row=document.createElement('label'),input=inputs[k]=document.createElement('input');
    input.id='pref-'+k;
    const text=document.createElement('span');text.textContent=label;
    const slider=typeof defaults[k]==='number';
    input.type=slider?'range':'checkbox';
    if(slider){input.min=0;input.max=100;input.step=5}
    const output=document.createElement('output');
    row.append(text,input,output);
    fields[['sound','ambient','music','effects','spatial','duck'].includes(k)?0:1].append(row);
    input.oninput=()=>{
      const s=state();
      if(k==='sound')s.mute=!input.checked;
      else{
        s.prefs={...s.prefs,[k]:slider?Number(input.value):input.checked};
        if(k==='music')s.mus=Number(input.value)>0;
      }
      if(slider)output.textContent=input.value+' %';
      apply();unlock();
    };
    input.onchange=save;
  }
  const media=matchMedia('(prefers-reduced-motion:reduce)');
  function apply(){
    for(const k of ['large','contrast','calm'])document.body.classList.toggle('lago-'+k,value(k)||k==='calm'&&media.matches);
    changeMotion(value('calm')||media.matches);
    if(!value('captions'))cue.hidden=true;
    applied='';
  }
  media.addEventListener?.('change',apply);
  apply();
  $('bSettings').onclick=()=>{
    if(!available())return;
    $('menu').classList.remove('open');$('bMenu').setAttribute('aria-expanded','false');
    for(const [k,input] of Object.entries(inputs)){
      if(input.type==='range'){
        input.value=k==='music'&&!state().mus?0:value(k);
        input.nextElementSibling.textContent=input.value+' %';
      }else input.checked=k==='sound'?!state().mute:value(k);
    }
    pause(true);dialog.showModal();dialog.scrollTop=0;
  };
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>{pause(false);save();$('c').focus()};
  dialog.onkeydown=dialog.onkeyup=e=>e.stopPropagation();
  function caption(text,ms=2200){
    if(!value('captions'))return;
    clearTimeout(cueTimer);cue.hidden=false;cue.textContent=text;
    cueTimer=setTimeout(()=>cue.hidden=true,ms*(value('slow')?1.6:1));
  }
  // Texturas de ruido filtrado con una fuente localizada por zona.
  const places={
    lago:[520,1550,.14,'Agua junto al muelle'],
    hielo:[280,2400,.12,'Viento entre los pinos'],
    puerto:[380,980,.21,'Olas contra el embarcadero'],
    mar:[190,680,.32,'Oleaje en el casco'],
    pirata:[310,1850,.19,'Resaca en la playa'],
    feria:[105,480,.15,'Ruedas de las atracciones'],
    ecos:[740,2700,.11,'Gotas en la piedra'],
    casa:[360,3200,.055,'Crujidos de madera']
  };
  function setup(ac,master,noise){
    const bus=()=>{const g=ac.createGain();g.connect(master);return g};
    const ambient=bus(),effects=bus(),music=bus();
    const source=ac.createBufferSource(),filter=ac.createBiquadFilter(),swell=ac.createGain();
    const pan=ac.createStereoPanner?.();
    source.buffer=noise;source.loop=true;
    filter.type='lowpass';filter.Q.value=.5;
    source.connect(filter).connect(swell);
    if(pan)swell.connect(pan).connect(ambient);else swell.connect(ambient);
    swell.gain.value=0;source.start();
    mix={ac,master,noise,ambient,effects,music,pan,swell,filter,next:0,burst:0};
    return mix;
  }
  function tick(area,t,rain,side,distance,bg){
    if(!mix)return;
    const {ac,master,ambient,effects,music,filter,swell,pan,noise}=mix;
    const now=ac.currentTime;
    if(now<mix.next&&applied===area)return;
    mix.next=now+.12;
    const duck=performance.now()<heard&&value('duck')?.38:1;
    const set=(p,v,s=.09)=>p.setTargetAtTime(v,now,s);
    set(master.gain,state().mute?0:1.15);
    set(ambient.gain,value('ambient')/100*duck);
    set(music.gain,value('music')/100*duck);
    set(effects.gain,value('effects')/100*Math.sqrt(duck));
    if(bg)bg.volume=.38*value('music')/100*duck;
    const [low,high,vol,desc]=places[area]||places.lago;
    if(applied!==area){
      if(applied)caption(desc);
      applied=area;mix.burst=now+.5;
    }
    const wave=.5+.5*Math.sin(t*(area==='feria'?3.7:1.15)+Math.sin(t*.73));
    const attenuate=.32+.68/(1+distance/24);
    set(filter.frequency,low*(.76+.52*wave),.36);
    set(swell.gain,vol*attenuate*(.45+wave+rain*.25),.22);
    if(pan)set(pan.pan,value('spatial')?side*.76:0,.16);
    if(now>mix.burst&&value('ambient')&&!state().mute){
      const short=['casa','ecos','feria'].includes(area);
      mix.burst=now+(short?.65:2.1)+Math.random()*(short?1.5:3);
      const g=ac.createGain(),f=ac.createBiquadFilter(),s=ac.createBufferSource();
      s.buffer=noise;s.loop=true;
      f.type='bandpass';f.frequency.value=high*(.8+Math.random()*.4);
      f.Q.value=area==='ecos'?22:short?4:.65;
      const duration=short?.18:1.4;
      g.gain.setValueAtTime(0,now);
      g.gain.linearRampToValueAtTime(vol*attenuate*(short?.63:.32),now+(short?.008:.46));
      g.gain.exponentialRampToValueAtTime(.0001,now+duration);
      s.connect(f).connect(g).connect(pan||ambient);
      s.start(now,Math.random()*1.2);s.stop(now+duration);
      s.onended=()=>{g.disconnect();f.disconnect();s.disconnect()};
    }
  }
  return {setup,tick,value,caption,speech:on=>{if(on)heard=performance.now()+500}};
}
