import { useState, type FormEvent } from 'react'
import type { Session } from '../lib/db'
import { dayKey } from '../lib/time'
import { hm } from '../lib/stats'
import { colorOf, uid, type Settings } from '../lib/types'
import { tr } from '../lib/i18n'
const p=(n:number)=>String(n).padStart(2,'0'),hhmm=(n:number)=>{const d=new Date(n);return p(d.getHours())+':'+p(d.getMinutes())}
type P={ss:Session[];st:Settings;save:(s:Session)=>Promise<void>;remove:(id:string)=>Promise<void>}
export default function History({ss,st,save,remove}:P){
const[fs,setFs]=useState(''),[q,setQ]=useState(''),[ed,setEd]=useState<Session|'new'|null>(null),[err,setErr]=useState('')
const L=(x:string)=>tr(st.lang,x);const f=ss.filter(s=>(!fs||s.subject===fs)&&(!q||(s.notes+s.subject).toLowerCase().includes(q.toLowerCase()))).sort((a,b)=>b.start-a.start)
async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const o=ed==='new'?null:ed,fd=new FormData(e.currentTarget),d=String(fd.get('d')),a=String(fd.get('a')),b=String(fd.get('b'))
if(!d||!a||!b){setErr('Fill in date, start and end time.');return}
const start=new Date(d+'T'+a).getTime();let end=new Date(d+'T'+b).getTime();if(end<=start)end+=864e5
if(end>Date.now()){setErr('This session ends in the future.');return}
if(ss.some(x=>x.id!==o?.id&&start<x.end&&end>x.start)){setErr('Overlaps an existing session. Adjust the times.');return}
if(!o&&ss.some(x=>x.start===start&&x.subject===fd.get('s'))&&!window.confirm('A record with this start and subject exists. Add anyway?'))return
const keep=o&&o.start===start&&o.end===end
await save({id:o?.id||uid(),start,end,focusMs:keep?o!.focusMs:end-start,subject:String(fd.get('s')),type:o?.type||'Manual',source:o?.source||'manual',notes:String(fd.get('n')||''),segments:keep?o?.segments:[{start,end}]});setEd(null);setErr('')}
async function del(s:Session){if(window.confirm('Delete this record?'))await remove(s.id)}
const o=ed&&ed!=='new'?ed:null,names=[...new Set([...st.subjects.filter(s=>!s.archived).map(s=>s.name),...(o?[o.subject]:[])])]
let last=''
return<>
<div className="row"><select value={fs} onChange={e=>setFs(e.target.value)}><option value="">{L('All subjects')}</option>{st.subjects.map(s=><option key={s.id}>{s.name}</option>)}</select><input placeholder={L('Search')} value={q} onChange={e=>setQ(e.target.value)}/></div>
{!ed&&<button onClick={()=>setEd('new')}>{L('+ Add past session')}</button>}
{ed&&<form className="card" key={o?.id||'new'} onSubmit={submit}><b>{o?'Edit session':'Add past session'}</b>
<label>{L('Date')}<input name="d" type="date" defaultValue={dayKey(new Date(o?.start||Date.now()))}/></label>
<div className="row"><label>{L('Start')}<input name="a" type="time" defaultValue={o?hhmm(o.start):''}/></label><label>{L('End')}<input name="b" type="time" defaultValue={o?hhmm(o.end):''}/></label></div>
<label>{L('Subject')}<select name="s" defaultValue={o?.subject}>{names.map(n=><option key={n}>{n}</option>)}</select></label>
<label>{L('Notes')}<input name="n" defaultValue={o?.notes}/></label>{err&&<p className="er">{err}</p>}
<div className="row"><button type="button" onClick={()=>{setEd(null);setErr('')}}>{L('Cancel')}</button><button className="p" type="submit">{L('Save changes')}</button></div></form>}
{!f.length&&<div className="card mu">{L('No sessions yet. Start the timer or add a past session.')}</div>}
{f.map(s=>{const k=dayKey(new Date(s.start)),h=k!==last;last=k;const tot=f.filter(x=>dayKey(new Date(x.start))===k).reduce((a,x)=>a+x.focusMs,0)
return<div key={s.id}>{h&&<h3>{new Date(s.start).toLocaleDateString(st.lang==='bn'?'bn-BD':undefined,{weekday:'short',day:'numeric',month:'short'})} · {hm(tot)}</h3>}
<div className="card row sp"><div><b style={{color:colorOf(st,s.subject)}}>{s.subject}</b> <span className="mu">{s.type}</span><div className="mu">{hhmm(s.start)}–{hhmm(s.end)}{s.notes?' · '+s.notes:''}</div></div>
<div><b>{hm(s.focusMs)}</b><div className="row"><button className="sm" onClick={()=>setEd(s)}>{L('Edit')}</button><button className="sm d" onClick={()=>del(s)}>{L('Delete')}</button></div></div></div></div>})}</>}
