// Throwaway sum behind docs/fuel-rework.md: today's chain beside plain lines, same prices and same buyer. Not the game's simulator.
const price=[10,150,4000,120000,4e6,1.5e8], rise=1.12, open=[0,0.4,5.4,17,34,52].map(m=>m*60);
const marks=[1,2,3,5,7,10,12,15,20,30,45,60];
const f=n=>n>=1e12?(n/1e12).toFixed(1)+'T':n>=1e9?(n/1e9).toFixed(1)+'B':n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':n.toFixed(0);
function today(){ // chain: each row makes the row under it
  const rate=[1,.25,.12,.06,.03,.015]; let rows=[0,0,0,0,0,0], b=[0,0,0,0,0,0], heat=0, out=[];
  for(let t=0;t<=3600;t++){
    for(let k=5;k>=0;k--){ if(t<open[k])continue; for(;;){ const p=price[k]*rise**b[k]; if(heat>=p&&(k==0||rows[k-1]>=5)){heat-=p;b[k]++;rows[k]++;if(k){rows[k-1]-=5;b[k-1]=Math.min(b[k-1],Math.floor(rows[k-1]));}} else break; } }
    heat+=rows[0]*rate[0]+1; for(let k=1;k<6;k++)rows[k-1]+=rows[k]*rate[k];
    if(marks.includes(t/60))out.push([t/60,rows[0]*rate[0]+1,rows.map(x=>Math.floor(x))]);
  } return out; }
function lines(h){ // no chain: each line is worth h[k] Heat a second
  let n=[0,0,0,0,0,0], heat=0, out=[], last=0, gap=0, gapAt=0, buys=0;
  const rateOf=()=>n.reduce((s,x,k)=>s+x*h[k],1);
  for(let t=0;t<=3600;t++){
    for(;;){ let best=-1,bv=0; for(let k=0;k<6;k++){ if(t<open[k])continue; const v=h[k]/(price[k]*rise**n[k]); if(v>bv){bv=v;best=k;} }
      const p=price[best]*rise**n[best]; if(heat>=p){heat-=p;n[best]++;buys++; if(t-last>gap&&t>60){gap=t-last;gapAt=t;} last=t;} else break; }
    heat+=rateOf();
    if(marks.includes(t/60))out.push([t/60,rateOf(),[...n],buys]);
  } return {out,gap,gapAt}; }
const T=today(); const R=+process.argv[2]||25; const h=[1]; for(let k=1;k<6;k++)h.push(h[k-1]*(price[k]/price[k-1])*(+process.argv[3]||0.8));
const L=lines(h);
console.log('h',h.map(f).join(' '));
for(let i=0;i<marks.length;i++) console.log(marks[i]+' min | today '+f(T[i][1])+'/s '+T[i][2].join(',')+' | lines '+f(L.out[i][1])+'/s '+L.out[i][2].join(',')+' buys '+L.out[i][3]);
console.log('longest gap',L.gap,'s at',(L.gapAt/60).toFixed(1),'min');
