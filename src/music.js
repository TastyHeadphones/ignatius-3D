// Original, quiet organ-like chords. Start only after a visitor requests sound.
let audio, output, timer
const chords=[[50,57,62,66,69],[45,57,61,64,69],[47,54,62,66,71],[43,55,59,62,69],[50,57,62,66,73],[45,52,57,64,69],[43,50,55,62,71],[45,52,57,61,69]]
let bar=0
export async function setMusic(enabled){
  if(!enabled){
    clearInterval(timer)
    if(!output)return
    const old=output
    old.gain.setTargetAtTime(0,audio.currentTime,.19)
    setTimeout(()=>old.disconnect(),1200)
    return
  }
  audio??=new AudioContext()
  await audio.resume()
  output=audio.createGain()
  output.gain.value=.042
  output.connect(audio.destination)
  function play(){
    const chord=chords[bar++%chords.length]
    chord.forEach((note,index)=>{
      const start=audio.currentTime+index*.116
      for(const [mult,level] of [[1,1],[2,.21],[3,.06]]){
        const osc=audio.createOscillator(),amp=audio.createGain()
        osc.frequency.value=440*2**((note-69)/12)*mult+.07*index
        amp.gain.setValueAtTime(0,start)
        amp.gain.linearRampToValueAtTime(level*(1-index*.104),start+1.7)
        amp.gain.exponentialRampToValueAtTime(.001,start+8.8)
        osc.connect(amp);amp.connect(output)
        osc.start(start);osc.stop(start+9)
      }
    })
  }
  play()
  timer=setInterval(play,4970)
}
