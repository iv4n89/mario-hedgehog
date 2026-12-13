const ctx=document.querySelector('canvas').getContext('2d'),img=new Image(),keys={}
img.src='actors.png'
ctx.imageSmoothingEnabled=false
const fg=new Image(),bg=new Image()
fg.src='fg.png'
bg.src='bg.png'
const platforms=[],initial=[],shells=[]
for(const [a,b,id,n] of objects){
 if(id===17)platforms.push([a-8,b-8,n*8,1])
 if(id===24)platforms.push([a,b-8,32,0])
 if(id===26)platforms.push([a,b-8,56,0])
 if([31,64].includes(id)){
  let h=surfaces[a].find(h=>h>=b&&h-b<64)
  if(h)shells.push([a,h])
 }
 if(id===37){
  const [dx,dy]=[[16,0],[24,0],[32,0],[0,16],[0,24],[0,32],[16,16],[24,24],[32,32],[16,-16],[24,-24],[32,-32],[16,8],[24,16],[16,-8],[24,-16]][n>>4]
  for(let i=0;i<=Math.min(6,n&15);i++)initial.push([a+dx*i,b+dy*i])
 }
}
for(const [a,b,r] of platforms)for(let k=a-r;k<a+r;k++)surfaces[k].push(b)
let x,y,v,u,t,coins,foes,count,hit,done,ground,start,dir,buffer,cy,loop,save
let rolling,jumping,skid,angle,spin,stride,tube
function reset(){
 rolling=jumping=skid=false;angle=spin=stride=0;tube=null
 x=80;y=surfaces[x][0];v=u=t=count=hit=buffer=loop=0;dir=1;ground=true;start=done=false
 cy=y-164;coins=initial.slice();foes=shells.slice();save=[x,y]
}
reset()
function key(k,b){
 if(b&&k==='KeyR')reset()
 if(b&&['Space','ArrowUp'].includes(k)&&!keys[k]){if(done)reset();buffer=7}
 keys[k]=b
}
onkeydown=e=>{if(e.code.startsWith("Arrow")||e.code==="Space")e.preventDefault();if(!e.repeat)key(e.code,true)}
onkeyup=e=>key(e.code,false)
onblur=()=>Object.keys(keys).forEach(k=>key(k,false))
document.querySelectorAll('button').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);key(b.dataset.k,true)}
 b.onlostpointercapture=()=>key(b.dataset.k,false)
})
// Cada posición representa el centro de los pies. Las paredes cortan también el salto.
for(let i=5504;i<5632;i++)surfaces[i].push(704)
const walls=[[2176,896,864],[2240,864,832],[2368,832,784],[3072,782,704],
 [4704,896,864],[4768,864,832],[4928,832,784],[5248,784,832],
 [5440,832,704],[7680,1152,1216],[8544,1216,1184],[8640,1184,1152]]
// Pasillos con curvas que vuelven sobre la misma columna de píxeles.
const tubes=[[6144,640],[6656,896],[6656,384]]
const path=[[0,0],[44,0],[61,3],[77,12],[89,27],[95,45],[93,60],[84,77],
 [67,96],[57,113],[51,133],[51,154],[57,179],[69,201],[87,219],[110,231],
 [131,238],[156,240],[224,240],[256,256]]
const route=[[0,0,0]]
for(let i=1;i<path.length;i++){
 const [a,b]=path[i], [c,d,len]=route[i-1]
 route.push([a,b,len+Math.hypot(a-c,b-d)])
}
const lengthOfTube=route.at(-1)[2]
function ride(){
 tube.s+=v
 const {a,b,s}=tube
 if(s<=0||s>=lengthOfTube){
  x=a+(s<=0?-1:256);y=b+(s<=0?0:256)
  tube=null;rolling=!!keys.ArrowDown;angle=0
  return
 }
 const i=route.findIndex(p=>p[2]>=s)
 const [p,q,l]=route[i-1],[r,h,end]=route[i],k=(s-l)/(end-l)
 x=a+p+(r-p)*k;y=b+q+(h-q)*k
}
function nearest(a,b){
 let best=Infinity
 for(const h of surfaces[Math.round(a)]||[])if(Math.abs(h-b)<Math.abs(best-b))best=h
 return best
}
function move(){
 const steps=Math.ceil(Math.max(1,Math.abs(v),Math.abs(u)))
 for(let i=0;i<steps;i++){
  const old=x
  x=Math.max(12,Math.min(9568,x+v/steps))
  for(const [a,left,right] of walls){
   const side=Math.sign(left-right)
   if(v*side>0&&y>Math.min(left,right)+1&&y<=Math.max(left,right)+8&&
      (old-a)*side<=0&&(x-a)*side>=-7){
    x=a-7*side;v=0
   }
  }
  if(ground&&Math.abs(v)>=3&&y>660&&y<730&&
     ((old<5504&&x>=5504)||(old>5504&&x<=5504))){
   loop=.001*Math.sign(v);x=5504;y=694;return
  }
  for(const [a,b] of tubes){
   const forward=old<a&&x>=a&&Math.abs(y-b)<40
   const reverse=old>=a+256&&x<a+256&&Math.abs(y-b-256)<40
   if(forward||reverse){
    tube={a,b,s:forward?0:lengthOfTube};v=forward?7:-7
    ground=rolling=true;u=0;buffer=0;ride();return
   }
  }
  const floors=surfaces[Math.round(x)]
  let near=nearest(x,y)
  const onExit=x>=5504&&x<5632&&y>=670&&y<=710
  if(onExit)near=704
  if(ground&&Math.abs(near-y)<=12)y=near
  else{
   ground=false
   const next=y+u/steps
   let land=Infinity
   for(const h of floors)if(y<=h&&next>=h)land=Math.min(h,land)
   // No hay precipicios sin fondo en esta ruta. Nunca atravesar el último piso.
   const bottom=onExit?704:Math.max(...floors)
   if(next>=bottom&&Number.isFinite(bottom))land=Math.min(land,bottom)
   if(land!==Infinity){ground=true;y=land;u=0;jumping=false;rolling=!!keys.ArrowDown&&Math.abs(v)>1}
   else y=Math.max(32,next)
  }
 }
 if(!ground)u=Math.min(14,u+56/256)
}
function tick(){
 if(done)return
 const d=+!!keys.ArrowRight-!!keys.ArrowLeft
 if(d||buffer)start=true
 if(!start)return
 t++;if(hit)hit--
 stride+=Math.abs(v);spin+=Math.sign(v||dir)*(.24+Math.abs(v)*.043)
 if(tube){ride();return}
 if(loop){
  loop+=Math.sign(loop)*Math.max(4,Math.abs(v))/78
  x=5504+78*Math.sin(loop);y=608+78*Math.cos(loop)+8
  if(Math.abs(loop)>=Math.PI*2){x=5504+Math.sign(loop)*6;y=694;loop=angle=0}
  return
 }
 skid=false
 if(ground){
  if(keys.ArrowDown&&Math.abs(v)>1)rolling=true
  if(Math.abs(v)<.45)rolling=false
 }
 if(hit<46){
  if(rolling&&ground){
   v-=Math.sign(v)*Math.min(Math.abs(v),d*v<0?.125:.0234375)
   v+=Math.sin(angle)*.18
  }else if(d){
   skid=ground&&v*d<-1
   if(!skid)dir=d
   v+=d*(ground?(v*d<0?.5:12/256):24/256)
  }else if(ground)v-=Math.sign(v)*Math.min(Math.abs(v),12/256)
 }
 v=Math.max(-6,Math.min(6,v))
 if(ground&&x>=5392&&x<=5433&&y>=825){ground=false;jumping=true;u=-9;buffer=0}
 if(buffer&&ground){ground=false;jumping=true;rolling=false;u=-6.5;buffer=0}
 if(buffer)buffer--
 move()
 const rise=nearest(x+5,y)-nearest(x-5,y)
 angle=ground&&Math.abs(rise)<=18?Math.atan2(rise,10):0
 if(ground&&!loop&&!tube&&x>save[0]+500&&Math.abs(angle)<.2)save=[x,y]
 if(y>1260||!Number.isFinite(y))respawn()
 coins=coins.filter(([a,b])=>{
  if(Math.abs(x-a)<13&&Math.abs(y-15-b)<19){count++;return false}return true})
 foes=foes.filter(([a,b])=>{
  if(hit||Math.abs(x-a)>13||y<b-17||y>b+14)return true
  if(rolling||jumping||(!ground&&u>0&&y<b-3)){
   if(!ground&&u>0)u=-5
   return false
  }
  if(!count)respawn()
  else{count=0;v=x<a?-3:3;u=-4;ground=false}
  hit=60;return true})
 if(x>=9568)done=true
}
function respawn(){
 ;[x,y]=save
 cy=y-164;v=u=count=angle=loop=0;ground=true;hit=45
 jumping=rolling=skid=false;tube=null
}
function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function label(str,x,y,size=10,c='white'){
 ctx.font='bold '+size+'px monospace';ctx.fillStyle='#17153b';ctx.fillText(str,x+1,y+2);ctx.fillStyle=c;ctx.fillText(str,x,y)}
function actor(i,a,b,f){
 ctx.save();ctx.translate(Math.round(a),Math.round(b));ctx.scale(-f,1)
 ctx.drawImage(img,i*20,0,20,32,-10,-32,20,32);ctx.restore()
}
function player(a){
 ctx.save()
 ctx.translate(Math.round(a),Math.round(y))
 if(jumping||rolling||tube){
  // Recoge las piernas bajo la gorra y gira en torno al centro del cuerpo.
  ctx.translate(0,-11)
  ctx.rotate(Math.round(spin*8/Math.PI)*Math.PI/8)
  ctx.scale(-dir,1)
  ctx.drawImage(img,40,19,20,12,-9,-1,20,12)
  ctx.drawImage(img,0,3,20,16,-11,-11,20,16)
 }else{
  ctx.rotate(loop?-loop:ground?angle:0)
  ctx.scale(-dir,1)
  const speed=Math.abs(v)
  const frame=!ground?3:skid?2:speed<.1?0:[1,0,3,2][Math.floor(stride/8)%4]
  if(skid){
   for(let j=0;j<3;j++)rect('#ffefcf',8+(t+j*5)%14,-2-j*2,3,2)
  }
  const lean=skid?4:ground&&speed>4?-4:0
  ctx.drawImage(img,frame*20,16,20,16,-10,-16,20,16)
  ctx.drawImage(img,0,0,20,17,-10+lean,-32+(frame===2?1:0),20,17)
 }
 ctx.restore()
}
function draw(){
 const cam=Math.max(0,Math.round(x)-105)
 cy+=Math.max(-14,Math.min(14,Math.max(0,Math.min(1056,y-164))-cy))
 rect('#238aff',0,0,320,224)
 ctx.drawImage(bg,Math.round(cam*.28),Math.round(cy/34),320,224,0,0,320,224)
 ctx.save();ctx.translate(0,-Math.round(cy))
 ctx.drawImage(fg,-cam,0)
 for(const [a,b,r,bridge] of platforms){
  rect('#502124',a-r-cam,b,2*r,13)
  for(let z=a-r;z<a+r;z+=16){
   rect('#bf541e',z-cam,b,15,11);rect(bridge?'#ffa839':'#7ced22',z-cam,b,15,5)
   rect(bridge?'#ffe6a3':'#dafa39',z-cam+2,b+1,11,2)
  }
 }
 rect("#30304d",5392-cam,823,41,9);rect("#ef2235",5392-cam,820,41,6);rect("#fffccc",5394-cam,821,37,2)
 for(let [a,b] of coins){
 let w=2+Math.round(3*Math.abs(Math.cos(t/10+a)))
 rect('#a04517',a-cam-w,b-6,w*2,13);rect('#ffcc15',a-cam-w+1,b-5,w*2-2,10);rect('#fff99d',a-cam-w+1,b-4,2,7)}
 if(!(hit&4))player(x-cam)
 for(let [a,b] of foes)if(Math.abs(a-x)<240&&!loop)actor(4+(t>>3&1),a-cam,b,1)
 rect('white',9568-cam,1146,3,70);rect('#fc2342',9571-cam,1146,26,15)
 ctx.restore()
 label('MONEDAS '+count,10,16,11,'#ffec47');label((t/60).toFixed(1)+' s',264,16)
 if(!start||done){
 rect('#191841',42,53,236,48);rect('#fe3364',42,99,236,4)
 label(done?'¡META!':'GREEN HILL • ACT 1',65,74,17,'#ffe453')
 label(done?'ESPACIO PARA REPETIR':'← → CORRER  ↓ RODAR  ESPACIO SALTAR',53,91,10)
 }}
let last=0
function frame(now){last=Math.max(last,now-100);while(now-last>=1000/60){tick();last+=1000/60}draw();requestAnimationFrame(frame)}
Promise.all([img,fg,bg].map(i=>i.decode())).then(()=>requestAnimationFrame(frame))
