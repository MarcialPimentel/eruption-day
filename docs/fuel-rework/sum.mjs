// Throwaway sum behind the tables in docs/fuel-rework.md: Heat a second with lines and no chain. Not the game's simulator.
// node sum.mjs 0 1 1.2 6  (price step for 10 kinds or 0, worth step, what each course multiplies the road by, kinds: 6 or 10)
const [P,HR,CM,KINDS]=[+process.argv[2]||8,+process.argv[3]||1,+process.argv[4]||1,+process.argv[5]||10];
const rise=1.12;
const open=(KINDS==10?[0,0.4,0.9,5.4,14,17,22,34,52,66]:[0,0.4,5.4,17,34,52]).map(m=>m*60);
const price=KINDS==10?open.map((_,k)=>10*P**k):[10,150,4000,120000,4e6,1.5e8];
const h=[1]; for(let k=1;k<KINDS;k++)h.push(h[k-1]*(price[k]/price[k-1])*HR);
const marks=[1,2,3,5,7,10,12,15,20,25,30,40,50,60,75,90];
const f=n=>n>=1e12?(n/1e12).toFixed(1)+'T':n>=1e9?(n/1e9).toFixed(1)+'B':n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':n.toFixed(0);
const courses=t=>Math.max(0,Math.min(60,(t/60-1)*0.58));
let n=h.map(()=>0), heat=0, last=0, gaps=[], buys=0, prev=1;
const rateOf=t=>1+n.reduce((s,x,k)=>s+x*h[k],0)*CM**courses(t);
console.log('price',price.map(f).join(' ')); console.log('worth/s',h.map(f).join(' '));
for(let t=0;t<=5400;t++){
  for(;;){ let best=-1,bv=0; for(let k=0;k<KINDS;k++){ if(t<open[k])continue; const v=h[k]/(price[k]*rise**n[k]); if(v>bv){bv=v;best=k;} }
    const p=price[best]*rise**n[best]; if(heat>=p){heat-=p;n[best]++;buys++; if(t>60)gaps.push([t-last,t]); last=t;} else break; }
  heat+=rateOf(t);
  if(marks.includes(t/60)){const r=rateOf(t);console.log((t/60+' min').padEnd(7)+'| '+f(r).padStart(7)+'/s  x'+(r/prev).toFixed(1).padStart(5)+' | courses '+courses(t).toFixed(0).padStart(2)+' | '+n.join(',')+' | buys '+buys);prev=r;}
}
gaps.sort((a,b)=>b[0]-a[0]); console.log('longest gaps (s @min):',gaps.slice(0,4).map(g=>g[0]+'@'+(g[1]/60).toFixed(0)).join(' '));
