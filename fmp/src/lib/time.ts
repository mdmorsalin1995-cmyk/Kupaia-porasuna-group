import type { Session } from './db'
const p=(n:number)=>String(n).padStart(2,'0')
export const dayKey=(d:Date)=>`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`
/** Split actual focused intervals across local calendar days. Pauses are excluded. */
export function splitByDay(s:Session):Record<string,number>{
 const out:Record<string,number>={};
 const intervals=(s.segments&&s.segments.length?s.segments:[{start:s.start,end:s.end}]).filter(x=>Number.isFinite(x.start)&&Number.isFinite(x.end)&&x.end>x.start);
 if(!intervals.length)return out;
 const raw=intervals.reduce((n,x)=>n+x.end-x.start,0);
 const target=Math.max(0,s.focusMs||raw);
 if(raw<=0||target<=0)return out;
 for(const seg of intervals){let t=seg.start;while(t<seg.end){const d=new Date(t),next=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime(),e=Math.min(next,seg.end);const k=dayKey(d);out[k]=(out[k]||0)+(e-t)*target/raw;t=e}}
 return out;
}
export const hms=(ms:number)=>{const s=Math.max(0,Math.floor(ms/1000));return `${p(Math.floor(s/3600))}:${p(Math.floor(s/60)%60)}:${p(s%60)}`}
