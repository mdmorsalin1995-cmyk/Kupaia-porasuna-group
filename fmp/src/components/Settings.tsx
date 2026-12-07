import { useState } from 'react'
import { backupJson, csv, download, parseBackup } from '../lib/files'
import type { Session } from '../lib/db'
import { t, type Key } from '../lib/i18n'
import { COLORS, uid, type Settings as S } from '../lib/types'
type P={st:S;setSt:(s:S)=>void;ss:Session[];rename:(a:string,b:string)=>Promise<void>;importS:(x:Session[])=>Promise<void>;wipe:()=>Promise<void>}
export default function Settings({st,setSt,ss,rename,importS,wipe}:P){
const[pv,setPv]=useState<ReturnType<typeof parseBackup>|null>(null),[err,setErr]=useState(''),[ns,setNs]=useState('')
const L=(k:Key)=>t(st.lang,k),u=(x:Partial<S>)=>setSt({...st,...x}),us=(id:string,x:object)=>u({subjects:st.subjects.map(s=>s.id===id?{...s,...x}:s)})
async function pick(f?:File){if(!f)return;setErr('');try{setPv(parseBackup(await f.text(),ss))}catch{setPv(null);setErr(L('bad'))}}
async function clear(){if(window.confirm('Delete ALL study data on this device?')&&window.confirm('This cannot be undone. Have you saved a backup?')&&window.confirm('Final confirmation: permanently erase everything?'))await wipe()}
const num=(k:'target'|'weekTarget'|'monthTarget',l:string)=><label>{l}<input type="number" min={0.5} step={0.5} value={st[k]} onChange={e=>u({[k]:Math.max(0.5,+e.target.value||0.5)})}/></label>
return<>
<div className="card"><div className="row"><button onClick={()=>u({lang:st.lang==='en'?'bn':'en'})}>{st.lang==='en'?'বাংলা':'English'}</button><button onClick={()=>u({theme:st.theme==='dark'?'light':'dark'})}>{st.theme==='dark'?L('light'):L('dark')}</button></div>
{num('target','Daily goal (hours)')}{num('weekTarget','Weekly goal (hours)')}{num('monthTarget','Monthly goal (hours)')}
<div className="row"><button onClick={()=>u({mute:!st.mute})}>Sound: {st.mute?'off':'on'}</button><button onClick={()=>u({autoBreak:!st.autoBreak})}>Auto break: {st.autoBreak?'on':'off'}</button></div>
<div className="row"><button onClick={()=>u({remOn:!st.remOn})}>Daily reminder: {st.remOn?'on':'off'}</button><input type="time" value={st.remTime} onChange={e=>u({remTime:e.target.value})}/></div><p className="mu">Reminders fire only while the app is open or Android allows it; the browser may stop them in the background.</p>
<button onClick={()=>{try{Notification.requestPermission().then(r=>window.alert('Notification permission: '+r+'. Android may still limit background alerts.'))}catch{window.alert('Notifications are not supported here.')}}}>Enable notifications</button></div>
<h3>Subjects</h3><div className="card">{st.subjects.map(s=><div key={s.id}><div className="row"><input type="color" className="clr" value={s.color} onChange={e=>us(s.id,{color:e.target.value})}/>
<input defaultValue={s.name} style={{opacity:s.archived?.5:1}} onBlur={async e=>{const v=e.target.value.trim();if(v&&v!==s.name&&!st.subjects.some(x=>x.name===v)){await rename(s.name,v)}else e.target.value=s.name}}/>
<button className="sm" onClick={()=>us(s.id,{archived:!s.archived})}>{s.archived?'Restore':'Archive'}</button></div><div className="row">{(['dayT','weekT','monthT'] as const).map((k,i)=><input key={k} type="number" min={0} step={0.5} placeholder={['Day h','Week h','Month h'][i]} value={s[k]??''} onChange={e=>us(s.id,{[k]:e.target.value?Math.max(0,+e.target.value):undefined})}/>)}</div></div>)}
<div className="row"><input placeholder="New subject" value={ns} onChange={e=>setNs(e.target.value)}/><button className="sm p" onClick={()=>{const v=ns.trim();if(v&&!st.subjects.some(x=>x.name===v)){u({subjects:[...st.subjects,{id:uid(),name:v,color:COLORS[st.subjects.length%COLORS.length]}]});setNs('')}}}>Add</button></div>
<p className="mu">Archived subjects stay in your history and reports.</p></div>
<h3>Data</h3><div className="card"><button className="p" onClick={()=>download(`focus-mate-backup-${new Date().toISOString().slice(0,10)}.json`,backupJson(st,ss),'application/json')}>{L('backup')}</button>
<button onClick={()=>download('focus-mate-sessions.csv',csv(ss),'text/csv;charset=utf-8')}>{L('csv')}</button>
<label>{L('restore')}<input type="file" accept=".json,application/json" onChange={e=>pick(e.target.files?.[0])}/></label>
{err&&<p className="er">{err}</p>}{pv&&<div><p>Backup {pv.at}: {pv.fresh.length} new, {pv.dupes} duplicates skipped, {pv.invalid} invalid.</p><div className="row"><button onClick={()=>setPv(null)}>{L('cancel')}</button><button className="p" onClick={async()=>{await importS(pv.fresh);const x=pv.settings as Partial<S>|undefined;if(x&&typeof x==='object'){setSt({...st,...x,subjects:Array.isArray(x.subjects)?x.subjects:st.subjects})}setPv(null)}}>{L('import')}</button></div></div>}
<button className="d" onClick={clear}>Clear all data</button></div></>}
