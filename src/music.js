// MIDI note, duration in beats. The two carols share a softly struck bass voice.
const carols=[
 [[67,1],[72,1],[72,.5],[74,.5],[72,.5],[71,.5],[69,1],[69,1],[69,1],[74,1],[74,.5],[76,.5],[74,.5],[72,.5],[71,1],[67,1],[67,1],[76,1],[76,.5],[77,.5],[76,.5],[74,.5],[72,1],[69,1],[67,.5],[67,.5],[69,1],[74,1],[71,1],[72,3]],
 [[67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3],[69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[77,1.5],[74,.5],[71,1],[72,3],[76,3],[72,1],[67,1],[64,1],[67,1.5],[65,.5],[62,1],[60,3]]
]
export function musicBox(){
  let ctx,master,interval,next,index=0,song=0,beat=0,playing=false
  function init(){
    ctx=new AudioContext();master=ctx.createGain();master.gain.value=.48;master.connect(ctx.destination)
    for(const [pan,lag] of [[-.66,.22],[.68,.36]]){
      const delay=ctx.createDelay(),gain=ctx.createGain(),stereo=ctx.createStereoPanner()
      delay.delayTime.value=lag;gain.gain.value=.14;stereo.pan.value=pan
      master.connect(delay).connect(gain).connect(stereo).connect(ctx.destination)
    }
  }
  function strike(note,at,volume) {
    for(const [ratio,level,decay] of [[1,1,1.6],[2,.31,.81],[3.98,.13,.37],[7.03,.045,.17]]){
      const osc=ctx.createOscillator(),env=ctx.createGain()
      osc.frequency.value=440*2**((note-69)/12)*ratio
      env.gain.setValueAtTime(.00001,at);env.gain.exponentialRampToValueAtTime(volume*level,at+.008)
      env.gain.exponentialRampToValueAtTime(.00001,at+decay)
      osc.connect(env).connect(master);osc.start(at);osc.stop(at+decay+.02)
      osc.onended=()=>{osc.disconnect();env.disconnect()}
    }
  }
  function schedule(){
    while(next<ctx.currentTime+.17){
      const [note,length]=carols[song][index++]
      strike(note,next,.12)
      if(beat%3===0)strike([48,53,55,48][Math.floor(beat/3)%4],next,.045)
      beat+=length;next+=length*(song?.57:.47)
      if(index===carols[song].length){index=0;song=1-song;beat=0;next+=1.3}
    }
  }
  return async function toggle(){
    if(!ctx)init()
    if(playing){clearInterval(interval);await ctx.suspend();playing=false}
    else {await ctx.resume();playing=true;next=ctx.currentTime+.04;schedule();interval=setInterval(schedule,80)}
    return playing
  }
}
