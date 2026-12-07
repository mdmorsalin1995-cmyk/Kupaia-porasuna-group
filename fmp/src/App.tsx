import { useEffect, useState } from 'react'
import { allSessions, putSession, delSession, clearSessions, kvGet, kvSet, type Session } from './lib/db'
import { t, type Key } from './lib/i18n'
import { DEFAULTS, type Active, type Settings as S } from './lib/types'
import Home from './components/Home'
import Timer from './components/Timer'
import History from './components/History'
import Insights from './components/Insights'
import { notify } from './lib/notify'
import { stats } from './lib/stats'
import { dayKey } from './lib/time'
import SettingsView from './components/Settings'
const tabs:Key[]=['home','timer','history','analytics','settings']
export default function App(){
const[st,setSt]=useState<S>(DEFAULTS),[ss,setSs]=useState<Session[]>([]),[act,setAct]=useState<Active|null>(null),[tab,setTab]=useState<Key>('home'),[ready,setReady]=useState(false)
useEffect(()=>{(async()=>{
// Migration: reads the V2 'set' record and Stage-1 'prefs' if present; never deletes them.
const cur=await kvGet<S>('settings'),old=await kvGet<any>('set'),pr=await kvGet<any>('prefs');let s:S={...DEFAULTS}
if(!cur){if(old){s={...s,target:old.target||8,mute:!!old.mute};if(Array.isArray(old.subjects))s.subjects=old.subjects.map((n:string,i:number)=>({...DEFAULTS.subjects[0],id:'m'+i,name:n,color:DEFAULTS.subjects[i%6]?.color||'#10b981'}))}
if(pr)s={...s,lang:pr.lang||s.lang,theme:pr.theme||s.theme}}else s={...s,...cur}
// make sure every subject used in history exists
const all=await allSessions();for(const n of new Set(all.map(x=>x.subject)))if(!s.subjects.some(x=>x.name===n))s.subjects.push({id:'h'+n,name:n,color:'#94a3b8',archived:true})
setSt(s);setSs(all);const a=await kvGet<Active|null>('act');setAct(a||null);setReady(true)})()},[])
useEffect(()=>{if(!ready)return;document.documentElement.dataset.theme=st.theme;document.documentElement.lang=st.lang;kvSet('settings',st)},[st,ready])
useEffect(()=>{if(!ready||!st.remOn)return;const i=setInterval(()=>{const d=new Date(),h=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');try{if(h===st.remTime&&localStorage.getItem('rem')!==dayKey(d)){localStorage.setItem('rem',dayKey(d));notify(st.lang==='bn'?'পড়ার সময় হয়েছে!':'Time to study.')}}catch{}},20000);return()=>clearInterval(i)},[ready,st.remOn,st.remTime,st.lang])
useEffect(()=>{if(!ready)return;const T=st.target*36e5;try{const k=dayKey(new Date());if(stats(ss,T).today>=T&&localStorage.getItem('goal')!==k){localStorage.setItem('goal',k);notify(st.lang==='bn'?'আজকের লক্ষ্য পূরণ হয়েছে!':'Daily goal reached!')}}catch{}},[ss,st.target,ready])
const save=async(s:Session)=>{await putSession(s);setSs(p=>[...p.filter(x=>x.id!==s.id),s])}
const remove=async(id:string)=>{await delSession(id);setSs(p=>p.filter(x=>x.id!==id))}
const rename=async(a:string,b:string)=>{const ch=ss.filter(x=>x.subject===a).map(x=>({...x,subject:b}));for(const x of ch)await putSession(x);setSs(p=>p.map(x=>x.subject===a?{...x,subject:b}:x));setSt(p=>({...p,subjects:p.subjects.map(x=>x.name===a?{...x,name:b}:x)}))}
const importS=async(x:Session[])=>{for(const s of x)await putSession(s);setSs(await allSessions())}
const wipe=async()=>{await clearSessions();await kvSet('act',null);setSs([]);setAct(null)}
if(!ready)return null
return<><h1>{t(st.lang,tab)}</h1>
{tab==='home'&&<Home ss={ss} st={st} go={()=>setTab('timer')}/>}
{tab==='timer'&&<Timer st={st} act={act} setAct={setAct} save={save}/>}
{tab==='history'&&<History ss={ss} st={st} save={save} remove={remove}/>}
{tab==='analytics'&&<Insights ss={ss} st={st}/>}
{tab==='settings'&&<SettingsView st={st} setSt={setSt} ss={ss} rename={rename} importS={importS} wipe={wipe}/>}
<nav>{tabs.map(k=><button key={k} className={k===tab?'on':''} onClick={()=>setTab(k)}>{t(st.lang,k)}</button>)}</nav></>}
