import Phaser from 'phaser'
import {towns,routes,progress,type State} from './sim'

export function launch(state:State,selected:()=>number,choose:(id:number)=>void){
  const width=880,height=560
  let ctx:CanvasRenderingContext2D
  function rect(x:number,y:number,w:number,h:number,color:string){
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h)
  }
  function terrain(){
    let seed=723
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    rect(0,0,width,height,'#b8c580')
    for(let i=0;i<650;i++){
      const x=rand()*width,y=rand()*height
      rect(x,y,rand()*90,rand()*45,rand()>.5?'#e9dc8328':'#85ac632a')
    }
    for(let i=0;i<80;i++){
      const x=rand()*width,y=rand()*height
      if(x<350&&y>320){
        rect(x,y,47,30,'#d5b359')
        for(let k=0;k<10;k++) rect(x+k*5,y,2,30,'#f5d988')
      }else for(let j=0;j<20;j++){
        const a=x+rand()*90-45,b=y+rand()*60
        rect(a-4,b,12,4,'#85994c')
        rect(a,b-12,3,14,'#815534')
        for(let k=0;k<4;k++){
          rect(a-k*2,b-17+k*4,3+4*k,5,'#326447')
          rect(a-k*2,b-17+k*4,2+2*k,4,'#649449')
        }
      }
    }
    for(let i=0;i<32;i++){
      const x=rand()*330+500,y=rand()*82
      for(let k=0;k<16;k++){
        rect(x-k*2,y+k*3,4*k+2,4,k<4?'#f3efd5':'#756c56')
        rect(x-k*2,y+k*3,2*k,4,k<5?'#fffceb':'#a29b79')
      }
    }
    for(let y=0;y<height;y+=3){
      const x=510+36*Math.sin(y/61)+14*Math.cos(y/26)
      rect(x-25,y,50,4,'#ecd798');rect(x-20,y,40,4,'#80c9cd')
      rect(x-16,y,32,4,'#4e9cb0');rect(x+rand()*25-15,y,6,1,'#ace1de')
    }
    for(const {x,y} of towns){
      for(let i=0;i<10;i++){
        const a=x-39+i%5*17+rand()*6,b=y-34+Math.floor(i/5)*23+rand()*8
        rect(a,b,15,15,'#70543a');rect(a,b,12,13,'#f5dcaa')
        rect(a+3,b+4,4,7,'#62493a');rect(a-2,b-4,18,6,'#9d4628')
        rect(a+1,b-7,12,4,'#ce6532')
      }
    }
  }
  let texture:Phaser.Textures.CanvasTexture
  const land=document.createElement('canvas')
  land.width=width;land.height=height
  ctx=land.getContext('2d')!;terrain()
  function create(this:Phaser.Scene){
    texture=this.textures.createCanvas('valley',width,height)!
    ctx=texture.getContext()
    this.add.image(0,0,'valley').setOrigin(0)
    this.input.on('pointerdown',(p:Phaser.Input.Pointer)=>{
      let best=32
      routes.forEach(({a,b},id)=>{
        const u=towns[a],v=towns[b],dx=v.x-u.x,dy=v.y-u.y
        const t=Math.max(0,Math.min(1,((p.x-u.x)*dx+(p.y-u.y)*dy)/(dx*dx+dy*dy)))
        const dist=Math.hypot(p.x-u.x-dx*t,p.y-u.y-dy*t)
        if(dist<best){best=dist;choose(id)}
      })
    })
  }
  function update(){
    ctx.drawImage(land,0,0)
    routes.forEach(({a,b,duration},id)=>{
      const u=towns[a],v=towns[b],dx=v.x-u.x,dy=v.y-u.y,len=Math.hypot(dx,dy)
      const line=state.lines.find(l=>l.id===id)
      ctx.save();ctx.translate(u.x,u.y);ctx.rotate(Math.atan2(dy,dx))
      if(id===selected())rect(0,-9,len,18,'#ffdb64c9')
      if(line){
        for(let x=0;x<len;x+=7)rect(x,-7,4,14,'#66442c')
        for(const y of [-4,2]){
          rect(0,y,len,3,'#302c25');rect(0,y,len,1,'#dedbbb')
        }
        ctx.translate(progress(line.elapsed,duration)*len,0)
        if(line.elapsed/duration%2>=1)ctx.rotate(Math.PI)
        rect(-27,-6,18,12,'#49271e');rect(-25,-5,14,10,'#b34525')
        rect(-7,-6,19,12,'#242827');rect(-8,-8,9,16,'#892e22')
        rect(-6,-5,5,10,'#ffcb64');rect(7,-4,5,8,'#101717')
        rect(11,-2,3,4,'#fffdda')
      }else for(let x=0;x<len;x+=13)rect(x,-2,8,4,id===selected()?'#a4461d':'#564e38aa')
      ctx.restore()
    })
    for(const {name,x,y} of towns){
      rect(x-7,y-7,14,14,'#273932');rect(x-4,y-4,8,8,'#fff1b6')
      ctx.font='bold 18px Georgia';ctx.textAlign='center'
      const w=ctx.measureText(name).width+22
      rect(x-w/2,y+14,w,28,'#243c34');ctx.fillStyle='#fff4cf';ctx.fillText(name,x,y+34)
    }
    texture.refresh()
  }
  return new Phaser.Game({type:Phaser.CANVAS,parent:'map',width,height,pixelArt:true,banner:false,
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:{create,update}})
}
