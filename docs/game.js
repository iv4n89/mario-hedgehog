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
function reset(){
 x=80;y=surfaces[x][0];v=u=t=count=hit=buffer=loop=0;dir=1;ground=true;start=done=false
 cy=y-164;coins=initial.slice();foes=shells.slice();save=[x,y]
}
reset()
function key(k,b){
 if(b&&k==='KeyR')reset()
 if(b&&['Space','ArrowUp'].includes(k)&&!keys[k]){if(done)reset();buffer=7}
 keys[k]=b
}
onkeydown=e=>{if(!e.repeat)key(e.code,true)}
onkeyup=e=>key(e.code,false)
onblur=()=>Object.keys(keys).forEach(k=>key(k,false))
document.querySelectorAll('button').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);key(b.dataset.k,true)}
 b.onlostpointercapture=()=>key(b.dataset.k,false)
})
function tick(){
 if(done)return
 let d=+!!keys.ArrowRight-!!keys.ArrowLeft
 if(d||buffer)start=true
 if(!start)return
 t++;if(hit)hit--
 if(loop){
  loop+=Math.max(4,v)/78
  x=5504+78*Math.sin(loop);y=608+78*Math.cos(loop)
  if(loop>=Math.PI*2){loop=0;x=5510;y=704;v=6}
  return
 }
 if(hit<46){
  if(d){dir=d;v+=d*(ground?(v*d<0?.5:12/256):24/256)}
  else if(ground)v-=Math.sign(v)*Math.min(Math.abs(v),12/256)
 }
 v=Math.max(-6,Math.min(6,v))
 if(buffer>0&&ground){ground=false;u=-6.5;buffer=0}
 if(buffer)buffer--
 let old=x
 x=Math.max(12,x+v)
 if(old<5504&&x>=5504&&ground&&y>660&&y<730&&v>=3){loop=.01;return}
 if(ground&&x>=5504&&x<5632&&y>=670&&y<=710){y=704;return}
 for(const [a,b] of [[6144,640],[6656,896],[6656,384]]){
  const p=(x-a)/256
  if(p>=0&&p<1&&ground&&Math.abs(y-b-256*p)<100){
   y=b+128*(1-Math.cos(Math.PI*p));return
  }
 }
 const floors=surfaces[Math.round(x)]
 const near=floors.slice().sort((a,b)=>Math.abs(a-y)-Math.abs(b-y))[0]
 if((x<3200||x>4600&&x<5100)&&ground&&near<y-35&&near>y-110){x=old;v=0;return}
 if(ground&&Math.abs(near-y)<=35)y=near
 else{
  ground=false
  const land=floors.filter(h=>h>=y&&h<=y+u).sort((a,b)=>a-b)[0]
  if(land!==undefined){ground=true;y=land;u=0}
  else {y+=u;u=Math.min(14,u+56/256)}
 }
 if(ground&&x>save[0]+500&&Math.abs(v)>1)save=[x,y]
 if(y>1310){[x,y]=save;v=u=count=0;ground=true;hit=45}
 coins=coins.filter(([a,b])=>{
  if(Math.abs(x-a)<13&&Math.abs(y-15-b)<19){count++;return false}return true})
 foes=foes.filter(([a,b])=>{
  if(hit||Math.abs(x-a)>13||y<b-17||y>b+26)return true
  if(!ground&&u>0&&y<b-3){u=-5;return false}
  if(!count){[x,y]=save;v=u=0;ground=true}
  else{count=0;v=-3;u=-4;ground=false}
  hit=60;return true})
 if(x>=9568)done=true
}
function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function label(str,x,y,size=10,c='white'){
 ctx.font='bold '+size+'px monospace';ctx.fillStyle='#17153b';ctx.fillText(str,x+1,y+2);ctx.fillStyle=c;ctx.fillText(str,x,y)}
function actor(i,a,b,f){
 ctx.save();ctx.translate(Math.round(a),Math.round(b));ctx.translate(0,-16);ctx.rotate(-loop);ctx.translate(0,16);ctx.scale(-f,1)
 ctx.drawImage(img,i*20,0,20,32,-10,-32,20,32);ctx.restore()}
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
 for(let [a,b] of coins){
 let w=2+Math.round(3*Math.abs(Math.cos(t/10+a)))
 rect('#a04517',a-cam-w,b-6,w*2,13);rect('#ffcc15',a-cam-w+1,b-5,w*2-2,10);rect('#fff99d',a-cam-w+1,b-4,2,7)}
 if(!(hit&4))actor(!ground?2:Math.abs(v)<.1?0:[0,1,2,1][t>>2&3],x-cam,y,dir)
 for(let [a,b] of foes)if(Math.abs(a-x)<240&&!loop)actor(4+(t>>3&1),a-cam,b,1)
 rect('white',9568-cam,1146,3,70);rect('#fc2342',9571-cam,1146,26,15)
 ctx.restore()
 label('MONEDAS '+count,10,16,11,'#ffec47');label((t/60).toFixed(1)+' s',264,16)
 if(!start||done){
 rect('#191841',42,53,236,48);rect('#fe3364',42,99,236,4)
 label(done?'¡META!':'GREEN HILL • ACT 1',65,74,17,'#ffe453')
 label(done?'ESPACIO PARA REPETIR':'← → CORRER   ESPACIO SALTAR',61,91,11)
 }}
let last=0
function frame(now){last=Math.max(last,now-100);while(now-last>=1000/60){tick();last+=1000/60}draw();requestAnimationFrame(frame)}
Promise.all([img,fg,bg].map(i=>i.decode())).then(()=>requestAnimationFrame(frame))
