import type { Session } from '../lib/db'
import { hms } from '../lib/time'
import { hm, stats } from '../lib/stats'
import { colorOf, type Settings } from '../lib/types'
import { tr } from '../lib/i18n'
export default function Home({ss,st,go}:{ss:Session[];st:Settings;go:()=>void}){
const L=(x:string)=>tr(st.lang,x),T=st.target*36e5,s=stats(ss,T),pc=Math.min(100,s.today/T*100),r=54,circumference=2*Math.PI*r,h=new Date().getHours(),tot=Object.values(s.sub).reduce((a,b)=>a+b,0),wk=s.last7.map(k=>s.day[k]||0),m=Math.max(...wk,T)
return<><p className="mu">{L(h<12?'Good morning':h<18?'Good afternoon':'Good evening')} · {new Date().toLocaleDateString(st.lang==='bn'?'bn-BD':undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
<div className="card row"><svg width="132" height="132" viewBox="0 0 132 132"><circle cx="66" cy="66" r={r} fill="none" stroke="var(--track)" strokeWidth="12"/><circle cx="66" cy="66" r={r} fill="none" stroke="var(--em)" strokeWidth="12" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference*(1-pc/100)} transform="rotate(-90 66 66)"/><text x="66" y="72" textAnchor="middle" fill="var(--tx)" fontSize="22" fontWeight="800">{pc.toFixed(1)}%</text></svg>
<div><p className="mu">{L('Target')}</p><b>{hms(T)}</b><p className="mu">{L('Studied')}</p><b>{hms(s.today)}</b><p className="mu">{L('Remaining')}</p><b>{hms(T-s.today)}</b></div></div>
<div className="g"><div className="card"><p className="mu">{L('Streak')}</p><b>{s.cur} days</b></div><div className="card"><p className="mu">{L('Longest')}</p><b>{s.lng} days</b></div><div className="card"><p className="mu">{L('Sessions today')}</p><b>{s.todayCount}</b></div><div className="card"><p className="mu">{L('This week')}</p><b>{hm(wk.reduce((a,b)=>a+b,0))}</b></div></div>
<button className="p" onClick={go}>{L('Quick start')}</button>
<h3>{L('Last 7 days')}</h3><div className="card bars">{s.last7.map((k,i)=><div key={k} className="bar"><i style={{height:(wk[i]/m*85)+'%'}}/><span>{new Date(k+'T12:00').toLocaleDateString(undefined,{weekday:'narrow'})}</span></div>)}</div>
<h3>{L('Subjects')}</h3><div className="card">{tot?Object.keys(s.sub).map(n=><div key={n}><div className="row sp"><span>{n}</span><span className="mu">{hm(s.sub[n])} · {(s.sub[n]/tot*100).toFixed(0)}%</span></div><div className="hb"><i style={{width:s.sub[n]/tot*100+'%',background:colorOf(st,n)}}/></div></div>):<span className="mu">{L('No study time recorded yet.')}</span>}</div></>}
