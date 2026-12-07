import type { Session } from './db'
import { dayKey, splitByDay } from './time'
export function stats(ss:Session[],tMs:number){const day:Record<string,number>={},cnt:Record<string,number>={},sub:Record<string,number>={};
for(const s of ss){const sp=splitByDay(s);for(const k in sp){day[k]=(day[k]||0)+sp[k];cnt[k]=(cnt[k]||0)+1}sub[s.subject]=(sub[s.subject]||0)+s.focusMs}
const key=(n:number)=>{const d=new Date();d.setDate(d.getDate()-n);return dayKey(d)}
let cur=0;for(let i=(day[key(0)]||0)>=tMs?0:1;tMs>0&&(day[key(i)]||0)>=tMs;i++)cur++
let lng=0,run=0,prev='';for(const k of Object.keys(day).sort()){if(day[k]>=tMs){const a=prev?prev.split('-').map(Number):[],b=k.split('-').map(Number);const gap=prev?(Date.UTC(b[0],b[1]-1,b[2])-Date.UTC(a[0],a[1]-1,a[2]))/864e5:0;run=prev&&gap===1?run+1:1;prev=k;lng=Math.max(lng,run)}else{run=0;prev=''}}
return{day,cnt,sub,cur,lng:Math.max(lng,cur),today:day[key(0)]||0,todayCount:cnt[key(0)]||0,last7:[...Array(7)].map((_,i)=>key(6-i))}}
export const hm=(ms:number)=>{const m=Math.round(ms/6e4);return `${Math.floor(m/60)}h ${String(m%60).padStart(2,'0')}m`}
