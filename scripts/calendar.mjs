import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Read exactly what an anonymous visitor can see. Never request private activity.
const url = 'https://github.com/users/plushieslolll/contributions';
const response = await fetch(url,{headers:{'Accept-Language':'en-US'},signal:AbortSignal.timeout(30000)});
assert(response.ok, 'Calendar request failed: '+response.status);
const html = await response.text();
function attr(tag, key) {
  return tag.match(new RegExp(' '+key+'="([^"]+)"'))?.[1];
}
const tips = new Map();
for (const [tag,body] of html.matchAll(/<tool-tip\b[^>]*>([^<]*)<\/tool-tip>/g)) {
  const m = body.trim().match(/^(No|[\d,]+) contributions? on /);
  if(m) tips.set(attr(tag,'for'),m[1]==='No'?0:Number(m[1].replaceAll(',','')));
}
const days = [];
for (const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)) {
  const day = attr(tag,'data-date'), level = Number(attr(tag,'data-level'));
  const count = tips.get(attr(tag,'id'));
  assert(/^\d{4}-\d\d-\d\d$/.test(day) && Number.isSafeInteger(count) && level>=0 && level<=4);
  assert.equal(count>0,level>0);
  days.push({day,level,count});
}
days.sort((a,b)=>a.day.localeCompare(b.day));
assert(days.length>=365 && days.length<=378,'Unexpected calendar size; keep last successful artwork');
const offset = new Date(days[0].day).getUTCDay();
days.forEach((d,i)=>{
  if(i) assert.equal(Date.parse(d.day)-Date.parse(days[i-1].day),86400000);
  d.x=Math.floor((i+offset)/7);
  d.y=(i+offset)%7;
});
const width=days.at(-1).x+1;
const sum = a=>a.reduce((s,d)=>s+d.count,0);
const total=sum(days), active=days.filter(d=>d.count>0).length;
let best=0, streak=0;
for(const d of days){streak=d.count?streak+1:0;best=Math.max(best,streak)}

// Sweep left to right. In each week, start from the nearer end of its active span.
// Check the head at EVERY step, including intermediate cells on the way to a turn.
function route(board,w){
  const food=new Map(board.filter(d=>d.count).map(d=>[d.x*7+d.y,d]));
  const path=[],bites=[];
  let x=-1,y=3,score=0;
  function step(a,b){
    x=a;y=b;path.push([x,y]);
    const key=x*7+y;
    if(food.has(key)){
      const d=food.get(key);food.delete(key);
      score+=d.count;
      bites.push({i:path.length-1,d,score});
    }
  }
  function turn(row){while(y!==row)step(x,y+Math.sign(row-y))}
  step(-1,3);
  for(let col=0;col<w;col++){
    step(col,y);
    const rows=Array.from({length:7},(_,i)=>i).filter(i=>food.has(col*7+i));
    if(rows.length){
      const lo=rows[0],hi=rows.at(-1);
      if(y-lo<=hi-y){turn(lo);turn(hi)}else{turn(hi);turn(lo)}
    }else if(col%5===2){turn([1,4,2,5][Math.floor(col/5)%4])}
  }
  step(w,y);
  assert.equal(food.size,0);assert.equal(score,sum(board));
  assert.equal(bites.length,board.filter(d=>d.count).length);
  assert(path.slice(1).every(([x,y],i)=>Math.abs(x-path[i][0])+Math.abs(y-path[i][1])===1));
  return {path,bites};
}
// Sparse, dense and mixed regression cases never contribute to the displayed data.
for(const n of [0,1,2,5,17])route(days.map((d,i)=>({...d,count:n&&i%n===0?i%9+1:0})),width);
const {path,bites}=route(days,width);
const frames=path.length+20;
const duration=Math.max(10,frames*.107);
const pct=i=>(100*i/frames).toFixed(4)+'%';
const px=x=>65+x*15,py=y=>109+y*15;
const pink='#ff9ac7',lilac='#c9b2ff',mint='#87efd6',peach='#ffcb98',white='#fff1fc';
const rect=(x,y,w,h,c,r=3,more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'" '+more+'/>';
const text=(x,y,t,c,size,more='')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" '+more+'>'+t+'</text>';
const anim=(name,delay=0)=>'style="animation:'+name+' '+duration+'s linear '+delay+'s infinite"';
let css='text{font-family:Consolas,DejaVu Sans Mono,monospace;font-weight:600}';
css+='@keyframes crawl{'+path.map(([x,y],i)=>pct(i+2)+'{transform:translate('+px(x)+'px,'+py(y)+'px)}').join('')+
  '0%{transform:translate(35px,154px);opacity:0}'+pct(2)+'{opacity:1}'+pct(path.length+1)+'{opacity:1}'+pct(path.length+3)+'{transform:translate('+px(width)+'px,'+py(path.at(-1)[1])+'px);opacity:0}100%{opacity:0;transform:translate(35px,154px)}}';
css+='@keyframes pulse{50%{opacity:.35}}@keyframes rise{from{transform:scaleY(0)}to{transform:scaleY(1)}}';
let art=rect(0,0,900,363,'#6a3c68',18)+rect(2,2,896,359,'#1c102b',16);
for(let i=0;i<3;i++)art+=rect(26+i*9,36-i*5,6,9+i*5,[pink,lilac,mint][i],1);
art+=text(68,46,'CONTRIBUTION QUEST',white,23)+text(344,45,'/  '+days.at(-1).day,lilac,15);
art+=rect(672,16,205,45,'#3c2149',12)+text(692,45,'SCORE',pink,16);
let scoreFrames=[{i:-2,score:0},...bites];
for(const [index,b] of scoreFrames.entries()){
  let start=b.i+2,end=scoreFrames[index+1]?.i+2||frames;
  css+='@keyframes s'+index+'{0%,100%{opacity:0}'+pct(start)+'{opacity:1}'+pct(end-.02)+'{opacity:1}'+(start?pct(start-.01)+'{opacity:0}':'')+(end<frames?pct(end)+'{opacity:0}':'100%{opacity:1}')+'}';
  art+=text(858,46,b.score+' / '+total,mint,18,'text-anchor="end" class="moving" opacity="0" '+anim('s'+index));
}
art+=text(858,46,total,mint,18,'text-anchor="end" class="still"');
const colors=['#382445','#724177','#b95b9e','#f483bd','#ffcb90'];
let lastLabel=-8;
for(const d of days){
  if(d.day.endsWith('-01') && d.x-lastLabel>2 && d.x<width-1){
    art+=text(px(d.x)-5,85,new Date(d.day).toLocaleString('en',{month:'short',timeZone:'UTC'}),'#d2afd9',13);
    lastLabel=d.x;
  }
  art+=rect(px(d.x)-6,py(d.y)-6,12,12,colors[0]);
}
for(const [row,label] of [[1,'M'],[3,'W'],[5,'F']])art+=text(21,py(row)+5,label,lilac,13);
for(const [index,{i,d}] of bites.entries()){
  const hit=i+2;
  css+='@keyframes eat'+index+'{0%,'+pct(hit-.05)+'{opacity:1}'+pct(hit)+','+pct(frames-4)+'{opacity:0}100%{opacity:1}}';
  css+='@keyframes pop'+index+'{0%,'+pct(hit-.05)+'{opacity:0}'+pct(hit)+'{opacity:1}'+pct(hit+6)+'{opacity:0;transform:translateY(-16px)}100%{opacity:0}}';
  art+=rect(px(d.x)-6,py(d.y)-6,12,12,colors[d.level],3,anim('eat'+index));
  art+=text(px(d.x),py(d.y)-12,'+'+d.count,peach,14,'class="moving" opacity="0" text-anchor="middle" '+anim('pop'+index));
}
const body=['#ffadca','#ff91c3','#ee76b2','#db67ae','#bf5db4','#a75db7','#8b56ad'];
for(let i=body.length-1;i>=0;i--){
  const size=i===0?16:i<4?13:11;
  art+='<g class="moving" opacity="0" '+anim('crawl',i*duration/frames)+'>'+rect(-size/2,-size/2,size,size,body[i],4);
  if(!i)art+=rect(-5,-3,3,4,'#351634',1)+rect(3,-3,3,4,'#351634',1)+rect(-1,2,3,2,'#aa3067',1);
  art+='</g>';
}
art+=text(26,237,'Last 12 months',lilac,14)+text(703,237,'Less',lilac,13)+text(842,237,'More',lilac,13);
colors.forEach((c,i)=>art+=rect(745+18*i,225,13,13,c));
for(const [i,[value,label,color]] of [[total,'Contributions',pink],[active,'Active days',mint],[best+'d','Best streak',peach],[sum(days.slice(-7)),'Last 7 days',lilac]].entries()){
 const x=22+215*i;
 art+=rect(x,257,209,85,'#30203f',12)+text(x+15,295,value,color,29)+text(x+15,324,label,white,16);
 if(i<3){
   const sprites=[
     ['.XX..XX.','XWWXXXXX','XWXXXXXX','XXXXXXXX','.XXXXXX.','..XXXX..','...XX...'],
     ['...X...','.X...X.','..XXX..','X.XXX.X','..XXX..','.X...X.','...X...'],
     ['....X...','...XX...','..XXX.X.','X.XXXXX.','XXXWXXXX','XXWWWXXX','.XWWWXX.','..XXXX..']
   ];
   art+='<g transform="translate('+(x+158)+' 271)"><g style="animation:pulse '+(1.1+i*.35)+'s ease-in-out infinite alternate">';
   sprites[i].forEach((row,y)=>[...row].forEach((p,j)=>{if(p!=='.')art+=rect(j*4,y*4,4,4,p==='W'?white:color,0)}));
   art+='</g></g>';
   continue;
 }
 const bars=days.slice(-7).map(d=>d.count);
 for(const [j,v] of bars.entries()){
   const h=3+Math.round(v*29/Math.max(1,...bars));
   art+=rect(x+129+j*9,296-h,6,h,v?color:'#634568',2,'style="transform-origin:0px 296px;animation:rise .6s ease-out '+j*.09+'s backwards"');
 }
}
css+='.still{display:none}@media(prefers-reduced-motion:reduce){*{animation:none!important}.moving{display:none}.still{display:inline}}';
const summary=total+' contributions · Active days: '+active+' · Best streak: '+best+'d · Last 7 days: '+sum(days.slice(-7));
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="363" viewBox="0 0 900 363" role="img"><title>'+summary+'</title><style>'+css+'</style>'+art+'</svg>';
writeFileSync('contributions.svg',svg);
console.log(summary,'Squares eaten:',bites.length,'Path length:',path.length);

