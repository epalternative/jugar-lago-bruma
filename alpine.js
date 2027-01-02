// Nevada · una máscara compartida de sombra de contacto y luz de farol.
// Cada zona estampa sus objetos una sola vez cuando construye sus mallas.
function makeAlpine(T,compact,time,detail){
  const width=compact?512:1024,height=width*5/8,scale=width/640;
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  let ctx;
  const pending=[];
  function prepare(){
    ctx=canvas.getContext('2d');
    ctx.fillStyle='black';ctx.fillRect(0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    for(const args of pending)pool(...args);
    pending.length=0;
  }
  const mask=new T.CanvasTexture(canvas);
  mask.flipY=false;
  const light={value:new T.Vector4()},feet={value:new T.Vector3()},wind={value:0};
  const tracks=[0,1,2].map(()=>new T.Vector3(-999,-999,1));
  const uniforms={animalTracks:{value:tracks},alpineMap:{value:mask},alpineLight:light,alpineFeet:feet,alpineWind:wind,alpineTime:time,alpineDetail:detail};
  function pool(x,z,rx,rz,lit=false,amount=.82){
    if(!ctx){pending.push([x,z,rx,rz,lit,amount]);return}
    ctx.save();ctx.translate((x-2780)*scale,(z+200)*scale);ctx.scale(rx*scale,rz*scale);
    const fade=ctx.createRadialGradient(0,0,0,0,0,1),rgb=lit?'0,255,0':'255,0,0';
    fade.addColorStop(0,'rgba('+rgb+','+amount+')');
    fade.addColorStop(.4,'rgba('+rgb+','+amount*.65+')');
    fade.addColorStop(1,'rgba('+rgb+',0)');
    ctx.fillStyle=fade;ctx.fillRect(-1,-1,2,2);ctx.restore();mask.needsUpdate=true;
  }
  function sun(hour,night,cloud,still,pl){
    if(!ctx)prepare();
    const dusk=Math.max(0,1-Math.min(Math.abs(hour-6.5),Math.abs(hour-17.6))/2.4)*(1-cloud);
    light.value.set(night,dusk,Math.max(night,dusk*.64),cloud);
    feet.value.set(pl.x,pl.y,pl.z);
    wind.value=still?0:.055+.095*cloud;
  }
  const header=`uniform vec4 alpineLight;
    uniform sampler2D alpineMap;
    vec2 poolAt(vec2 p){return texture2D(alpineMap,(p-vec2(2780.,-200.))/vec2(640.,400.)).rg;}`;
  function ground(mat){
    mat.customProgramCacheKey=()=> 'nevado47';
    mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms);
      s.vertexShader='varying vec3 icePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nicePoint=position;');
      s.fragmentShader=header+`
        uniform vec3 alpineFeet,animalTracks[3];
        uniform float alpineDetail;
        varying vec3 icePoint;
      `+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 xz=icePoint.xz, field=poolAt(xz);
        vec3 delta=icePoint-alpineFeet;
        float toe=(1.-smoothstep(.03,.82,dot(delta.xz,delta.xz)))*(1.-smoothstep(.35,1.5,abs(delta.y)));
        if(abs(xz.x-2940.)<44. && abs(xz.y+135.)<28.){
          for(int i=0;i<3;i++){
            vec2 d=xz-animalTracks[i].xy;
            toe+=1.-smoothstep(.01,animalTracks[i].z,dot(d,d));
          }
        }
        float glacial=clamp(.46*field.r+.36*toe,0.,.68);
        vec3 snowTint=mix(vec3(.956,.984,1.025),vec3(.54,.72,.98),glacial);
        outgoingLight*=snowTint*(1.-glacial*.51);
        float closeUp=alpineDetail*(1.-smoothstep(12.,48.,distance(cameraPosition,icePoint)));
        if(closeUp>.01){
          vec2 q=mat2(.82,.57,-.57,.82)*(xz-vec2(3000.,0.));
          float dust=texture2D(map,q*vec2(.23,.54)).g;
          outgoingLight*=1.+closeUp*.47*(dust-.81);
          outgoingLight+=vec3(.07,.093,.12)*closeUp*smoothstep(.94,1.,dust)*(1.-alpineLight.x);
        }
        outgoingLight+=vec3(.84,.46,.12)*field.g*alpineLight.z;
        #include <opaque_fragment>`);
    };
    return mat;
  }
  // Usar color por vértice permite mantener el lote completo de cada edificio.
  function exterior(mat){
    mat.customProgramCacheKey=()=> 'villa47';
    mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms);
      s.vertexShader=header+`
        attribute vec2 frost;
        uniform float alpineTime,alpineWind;
      `+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 p=(modelMatrix*vec4(position,1.)).xyz;
        if(frost.x>0.)transformed.x+=alpineWind*frost.x*sin(alpineTime*1.31+p.x*.28+p.z*.18+p.y*.21);
        vec3 tint=mix(vec3(.98,1.,1.),vec3(.26,.36,.62),alpineLight.x);
        tint*=mix(vec3(1.),vec3(1.06,.84,.74),alpineLight.y);
        vec2 field=poolAt(p.xz);
        tint+=alpineLight.z*field.y*vec3(.95,.44,.13);
        vColor.rgb*=mix(tint,vec3(1.34,1.04,.86),frost.y*alpineLight.z);
      `);
    };
    return mat;
  }
  // Ramas con longitudes distintas, puntas caídas y nieve corrida a sotavento.
  function skirt(white){
    const g=new T.ConeGeometry(1,1,12,1,true),a=g.attributes.position;
    for(let i=0;i<a.count;i++){
      const j=i%13,angle=j*Math.PI/6,tip=a.getY(i)>0;
      const r=(j%2?.68:1)*(.98+.115*Math.sin(angle*3+.37)+.09*Math.cos(angle*5));
      const drop=.087*Math.cos(angle*3)+.05*Math.sin(angle*2);
      a.setXYZ(i,tip?.053:a.getX(i)*r,tip?.5:-.5+(j%2?.17:0)+drop+(white?.05*Math.sin(angle*4):0),tip?0:a.getZ(i)*r);
    }
    g.computeVertexNormals();
    const n=g.attributes.normal;
    for(let i=0;i<n.count;i++){
      const angle=(i%13+(a.getY(i)>0?.5:0))*Math.PI/6;
      n.setXYZ(i,.8*Math.sin(angle),.6,.8*Math.cos(angle));
    }
    g.userData.fir=true;return g;
  }
  const green=skirt(false),cap=skirt(true);
  function pine(b,x,y,z,h,phase,wx=x,wz=z){
    const r=h*(.253+.042*Math.sin(phase*5));
    const palette=Math.cos(phase)>0?['#163e46','#245c5e','#387673']:['#1a4653','#245a67','#447987'];
    for(let k=0;k<3;k++){
      const w=r*(1-k*.225),l=y+h*(.34+.22*k),a=phase+k*2.55;
      b.add(green,palette[k],x,l,z,0,a,0,w,h*.49,w);
      b.add(cap,k===2?'#f1faff':'#cddfeb',x,l+h*.054,z,0,a,0,w*.88,h*.47,w*.88);
    }
    pool(wx,wz,r*1.54,r*1.23);
  }
  return {tracks,sun,pool,ground,exterior,pine,green,cap};
}
