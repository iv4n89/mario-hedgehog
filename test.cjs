const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const game=['data.js','game.js'].map(n=>fs.readFileSync('docs/'+n,'utf8')).join('\n')
vm.runInNewContext(game+'\n;('+tests.toString()+')()',{
 assert,console,document:{querySelector:()=>({getContext:()=>({})}),querySelectorAll:()=>[]},
 Image:class{decode(){}},requestAnimationFrame(){}
})
function tests(){
 function place(a,b,speed=6){
  reset();x=a;y=b;v=speed;start=true
  keys.ArrowRight=speed>0;keys.ArrowLeft=speed<0
  keys.ArrowDown=false
 }
 place(3030,783)
 for(let i=0;i<30;i++)tick()
 assert.equal(x,3065)
 key('Space',true);tick();key('Space',false)
 assert(jumping)
 for(let i=0;i<80;i++)tick()
 assert(x>3072&&y<740)
 place(800,960)
 keys.ArrowDown=true
 for(let i=0;i<10;i++)tick()
 assert(rolling&&!hit&&foes.length<shells.length)
 place(200,960)
 keys.ArrowRight=false;keys.ArrowLeft=true;tick()
 assert(skid&&v===5.5)
 for(const [a,b] of tubes){
  for(const d of [1,-1]){
   place(d===1?a-2:a+258,d===1?b:b+256,d*6)
   tick();assert(tube)
   for(let i=0;i<100&&tube;i++)tick()
   assert(!tube&&y===(d===1?b+256:b))
  }
 }
 place(80,960,0);keys.ArrowRight=true
 let rotations=0,rides=0
 for(let i=0;i<3200&&!done;i++){
  if(ground&&(!v||[710,2080,2250,2940,3540,4780,5130,8460].some(a=>x>a&&x<a+7)))buffer=5
  tick()
  if(loop)rotations++
  if(tube)rides++
 }
 assert(done&&rotations>60&&rides>90)
 console.log('Meta',x,count,rotations,rides)
 let seed=5
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let a=20;a<9550;a+=47){
  place(a,Math.max(...surfaces[a]),random()>.5?6:-6)
  for(let i=0;i<400;i++){
   if(random()<.04)buffer=6
   if(random()<.03){keys.ArrowRight=!keys.ArrowRight;keys.ArrowLeft=!keys.ArrowRight}
   if(random()<.05)keys.ArrowDown=!keys.ArrowDown
   tick()
   assert(x>=12&&x<=9568&&y>=32&&y<=1260)
   if(!tube&&!loop)assert(y<=Math.max(...surfaces[Math.round(x)])+1,[x,y])
  }
 }
}
