// Mono a 12 kHz, bloques de 100 ms y compresión de amplitud para la voz.
class LagoMic extends AudioWorkletProcessor {
  constructor(){
    super();
    this.phase=0;
    this.total=0;
    this.samples=0;
    this.frame=new Uint8Array(1200);
    this.offset=0;
    this.peak=0;
  }
  process(inputs){
    const channel=inputs[0]?.[0];
    if(!channel)return true;
    for(let i=0;i<channel.length;i++){
      this.total+=channel[i];
      this.samples++;
      this.phase+=12000;
      if(this.phase<sampleRate)continue;
      this.phase-=sampleRate;
      const x=Math.max(-1,Math.min(1,this.total/this.samples));
      this.peak=Math.max(this.peak,Math.abs(x));
      this.frame[this.offset++]=128+Math.round(127*Math.sign(x)*Math.sqrt(Math.abs(x)));
      this.samples=this.total=0;
      if(this.offset===1200){
        if(this.peak>.001)this.port.postMessage(this.frame);
        this.offset=this.peak=0;
      }
    }
    return true;
  }
}
registerProcessor('lago-mic',LagoMic);
