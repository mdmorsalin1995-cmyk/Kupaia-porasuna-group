import { useEffect, useRef, useState } from 'react'
import { kvSet, type Session } from '../lib/db'
import { hms } from '../lib/time'
import { uid, type Active, type Settings } from '../lib/types'
import { beep, notify } from '../lib/notify'
import { tr } from '../lib/i18n'
type P={st:Settings;act:Active|null;setAct:(a:Active|null)=>void;save:(s:Session)=>Promise<void>}
const closeRun=(a:Active,now:number)=>a.runStart===null?a.segments||[]:[...(a.segments||[]),{start:a.runStart,end:Math.max(a.runStart,now)}]
const elapsed=(a:Active)=>a.acc+(a.runStart!==null?Math.max(0,Date.now()-a.runStart):0)
const focused=(segments:{start:number;end:number}[])=>segments.reduce((n,s)=>n+Math.max(0,s.end-s.start),0)
export default function Timer({st,act,setAct,save}:P){
 const[,tick]=useState(0),[mode,setMode]=useState<'sw'|'pomo'>('sw'),[pf,setPf]=useState(25),[pb,setPb]=useState(5),[sj,setSj]=useState(''),[nt,setNt]=useState(''),[fm,setFm]=useState(false),busy=useRef(false)
 const L=(x:string)=>tr(st.lang,x);const subs=st.subjects.filter(s=>!s.archived)
 const put=(a:Active|null)=>{setAct(a);void kvSet('act',a)}
 async function complete(){const a=act;if(!a||a.mode!=='pomo'||a.runStart===null||busy.current||elapsed(a)<a.goal)return;busy.current=true
  try{const end=a.runStart+Math.max(0,a.goal-a.acc);if(a.phase==='break'){beep(st.mute);notify('Break over.');put(null);return}
   const segments=closeRun(a,end),total=focused(segments);if(total>0)await save({id:a.id,start:segments[0].start,end:segments[segments.length-1].end,focusMs:total,segments,subject:a.subject,type:'Pomodoro',source:'timer',notes:a.notes});beep(st.mute);notify('Focus session complete.')
   put({...a,id:uid(),phase:'break',start:end,runStart:st.autoBreak?end:null,acc:0,goal:a.pb*60000,segments:[]})
  }finally{busy.current=false}}
 useEffect(()=>{const i=window.setInterval(()=>{tick(n=>n+1);void complete()},500);const v=()=>{if(!document.hidden)void complete()};document.addEventListener('visibilitychange',v);void complete();return()=>{clearInterval(i);document.removeEventListener('visibilitychange',v)}},[act,st.mute,st.autoBreak])
 const start=()=>{const n=Date.now();put({id:uid(),mode,phase:'focus',subject:sj||subs[0]?.name||'Other',notes:nt,start:n,runStart:n,acc:0,goal:mode==='pomo'?pf*60000:0,pb,segments:[]})}
 const toggle=()=>{if(!act)return;const n=Date.now();if(act.runStart!==null){const seg=closeRun(act,n);put({...act,acc:focused(seg),segments:seg,runStart:null})}else put({...act,runStart:n})}
 async function stop(){if(!act)return;const seg=closeRun(act,Date.now()),total=focused(seg);if(act.phase==='focus'&&total>=1000)await save({id:act.id,start:seg[0].start,end:seg[seg.length-1].end,focusMs:total,segments:seg,subject:act.subject,type:act.mode==='pomo'?'Pomodoro':'Stopwatch',source:'timer',notes:act.notes});put(null)}
 async function discard(){if(window.confirm('Discard this session without saving?'))put(null)}
 if(!act)return <div className="card">
  <div className="row"><button className={mode==='sw'?'p':''} onClick={()=>setMode('sw')}>{L('Stopwatch')}</button><button className={mode==='pomo'?'p':''} onClick={()=>setMode('pomo')}>{L('Pomodoro')}</button></div>
  {mode==='pomo'&&<><div className="row">{[[25,5],[50,10],[90,15]].map(([f,b])=><button key={f} className={pf===f&&pb===b?'p':''} onClick={()=>{setPf(f);setPb(b)}}>{f}/{b}</button>)}</div><div className="row"><label>{L('Focus min')}<input type="number" min={1} value={pf} onChange={e=>setPf(Math.max(1,+e.target.value||1))}/></label><label>{L('Break min')}<input type="number" min={1} value={pb} onChange={e=>setPb(Math.max(1,+e.target.value||1))}/></label></div></>}
  <label>{L('Subject')}<select value={sj||subs[0]?.name||''} onChange={e=>setSj(e.target.value)}>{subs.map(s=><option key={s.id}>{s.name}</option>)}</select></label><label>{L('Notes')}<input value={nt} onChange={e=>setNt(e.target.value)}/></label><button className="p" onClick={start}>{L('Start')}</button></div>
 const brk=act.phase==='break',run=act.runStart!==null,el=elapsed(act)
 return <div className={fm?'card fm':'card'}><p className="mu c">{brk?L('Break'):act.subject} · {L(act.mode==='pomo'?'Pomodoro':'Stopwatch')}{run?'':' · '+L('paused')}</p><div className="big" style={{fontSize:fm?64:44}}>{hms(act.goal?Math.max(0,act.goal-el):el)}</div>
  <div className="row"><button className="p" onClick={toggle}>{run?L('Pause'):brk?L('Start break'):L('Resume')}</button>{brk?<button onClick={()=>put(null)}>{L('Skip break')}</button>:<button className="d" onClick={stop}>{L('Stop & save')}</button>}</div>
  <div className="row"><button onClick={()=>setFm(!fm)}>{L(fm?'Exit focus mode':'Focus mode')}</button>{!brk&&<button onClick={discard}>{L('Reset')}</button>}</div></div>
}
