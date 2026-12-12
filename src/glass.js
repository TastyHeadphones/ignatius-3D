// Keep the colour washes of the photographed windows. Reconstruct the fine
// came and pieces of glass procedurally rather than stretching a 13px strip.
export function lancet(c,r,source,start,width,top,height,slant,index) {
  const {width:w,height:h}=c.canvas
  for(let j=0;j<h;j++){
    c.drawImage(source,start+slant*j/h,top+height*j/h,width,1,0,j,w,1)
  }
  c.save()
  // Small faceted lights. Smooth paths through the same control points give
  // neighbouring pieces a shared lead edge.
  c.lineJoin='round'
  const cols=7, rows=76
  const prev=[]
  const palette=['#ffdda0','#5ac6df','#f8fbff','#062e63','#120f31','#fbb54a','#762744','#075978']
  for(let j=0;j<=rows;j++){
    let left
    for(let i=0;i<=cols;i++){
      const next=[(i+(r()-.5)*.83)*w/cols,(j+(r()-.5)*.87)*h/rows]
      const upper=prev[i]
      if(i&&j){
        c.beginPath()
        c.moveTo(...prev[i-1])
        c.lineTo(...left)
        c.lineTo(...upper)
        c.lineTo(...next)
        c.closePath()
        c.globalAlpha=.055+r()*.33
        c.fillStyle=palette[Math.floor(r()*palette.length)]
        c.fill()
        c.globalAlpha=.6
        c.lineWidth=1.65
        c.strokeStyle='#130f26'
        c.stroke()
      }
      prev[i]=next
      left=upper
    }
  }
  c.globalAlpha=.96
  const ribbon=(x,y,a,b,col)=>{
    c.beginPath()
    c.moveTo(x,y)
    c.bezierCurveTo(x-a,y-b*.38,x-a*.43,y-b*.89,x+.18*a,y-b)
    c.bezierCurveTo(x-a*.19,y-b*.67,x+a*.6,y-b*.39,x,y)
    c.fillStyle=col;c.fill()
    c.strokeStyle='#100f1b';c.lineWidth=3.1;c.stroke()
  }
  for(let j=0;j<17;j++){
    const y=j*h/16
    const sign=j%2?1:-1
    const x=w*(.5+.35*Math.sin(j*1.41+index*2.2))
    ribbon(x,y,(90+70*r())*sign,164+132*r(),palette[(j+index)%8]+'c9')
    ribbon(x,y-4,(33+44*r())*-sign,96+r()*66,palette[(j+index+3)%8]+'b9')
  }
  for(let j=0;j<26;j++){
    const x=r()*w,y=r()*h
    c.beginPath();c.arc(x,y,5+r()*8,0,Math.PI*2)
    c.fillStyle=j%2?'#ffd868':'#effaff';c.fill();c.stroke()
  }
  c.restore()
}
