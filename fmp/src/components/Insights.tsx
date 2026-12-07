import { useState } from 'react'
import type { Session } from '../lib/db'
import { dayKey, splitByDay } from '../lib/time'
import { hm, stats } from '../lib/stats'
import { tr } from '../lib/i18n'
import { colorOf, type Settings } from '../lib/types'
const p=(n:number)=>String(n).padStart(2,'0'),hhmm=(n:number)=>{const d=new Date(n);return p(d.getHours())+':'+p(d.getMinutes())}
export default function Insights({ss,st}:{ss:Session[];st:Settings}){
const L=(s:string)=>tr(st.lang,s),[v,setV]=useState<'cal'|'rep'|'goal'>('cal'),[off,setOff]=useState(0),[sel,setSel]=useState(dayKey(new Date()))
const T=st.target*36e5,S=stats(ss,T),now=new Date(),tk=dayKey(now),dow=(now.getDay()+6)%7,mp=`${now.getFullYear()}-${p(now.getMonth()+1)}-`
const wk=[...Array(7)].map((_,i)=>dayKey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-dow+i)))
const sum=(ks:string[])=>ks.reduce((a,k)=>a+(S.day[k]||0),0),wTot=sum(wk),mKeys=Object.keys(S.day).filter(k=>k.startsWith(mp)),mTot=sum(mKeys)
const Pg=({l,a,g}:{l:string;a:number;g:number})=><div style={{marginBottom:12}}><div className="row sp"><span>{l}</span><span className="mu">{hm(a)} / {hm(g)} · {g?Math.min(100,a/g*100).toFixed(0):0}%</span></div><div className="hb"><i style={{width:(g?Math.min(100,a/g*100):0)+'%',background:'var(--em)'}}/></div><div className="mu">{L('Remaining')}: {hm(Math.max(0,g-a))}</div></div>
const per:Record<string,{d:number;w:number;m:number;t:number;n:number}>={}
for(const s of ss){if(!per[s.subject])per[s.subject]={d:0,w:0,m:0,t:0,n:0};const r=per[s.subject];r.t+=s.focusMs;r.n++;const sp=splitByDay(s);for(const k in sp){if(k===tk)r.d+=sp[k];if(wk.includes(k))r.w+=sp[k];if(k.startsWith(mp))r.m+=sp[k]}}
const seg=<div className="row">{(['cal','rep','goal'] as const).map(k=><button key={k} className={v===k?'p':''} onClick={()=>setV(k)}>{L({cal:'Calendar',rep:'Reports',goal:'Goals'}[k])}</button>)}</div>
if(v==='cal'){const vd=new Date(now.getFullYear(),now.getMonth()+off,1),dim=new Date(vd.getFullYear(),vd.getMonth()+1,0).getDate(),lead=(vd.getDay()+6)%7
const cells:(string|null)[]=[...Array(lead).fill(null),...Array.from({length:dim},(_,i)=>`${vd.getFullYear()}-${p(vd.getMonth()+1)}-${p(i+1)}`)];while(cells.length%7)cells.push(null)
const weeks=Array.from({length:cells.length/7},(_,i)=>cells.slice(i*7,i*7+7))
const dayS=ss.map(s=>({s,m:splitByDay(s)[sel]||0})).filter(x=>x.m>0).sort((a,b)=>a.s.start-b.s.start),by:Record<string,number>={};dayS.forEach(x=>{by[x.s.subject]=(by[x.s.subject]||0)+x.m})
return<>{seg}<div className="card"><div className="row sp"><button className="sm" onClick={()=>setOff(off-1)}>‹</button><b>{vd.toLocaleDateString(st.lang==='bn'?'bn-BD':undefined,{month:'long',year:'numeric'})}</b><button className="sm" onClick={()=>setOff(off+1)}>›</button></div>
<div className="cal">{weeks.map((w,i)=>[...w.map((k,j)=>{if(!k)return<span key={i+'-'+j}/>;const h=S.day[k]||0,r=T?h/T:0,lvl=h<=0?0:r<.25?1:r<.5?2:r<1?3:4,past=k<tk
return<button key={k} onClick={()=>setSel(k)} className={'cd'+(k===tk?' today':'')+(k===sel?' sel':'')} style={{background:lvl?`color-mix(in srgb, var(--em) ${lvl*22}%, var(--card))`:'var(--track)'}}>{+k.slice(8)}<small>{h?(h/36e5).toFixed(1):''}</small>{h>=T&&T>0?<em>✓</em>:past&&h<T?<em style={{color:'#f0616d'}}>•</em>:null}</button>}),
<span key={'t'+i} className="mu wt">{hm(sum(w.filter(Boolean) as string[]))}</span>])}</div>
<p className="mu">✓ {L('Target met')} · <span style={{color:'#f0616d'}}>•</span> {L('Missed')}</p></div>
<div className="card"><b>{sel}</b> · {hm(S.day[sel]||0)}{Object.keys(by).map(n=><div key={n} className="row sp"><span style={{color:colorOf(st,n)}}>{n}</span><span>{hm(by[n])}</span></div>)}
{!dayS.length&&<p className="mu">{L('No sessions on this day.')}</p>}{dayS.map(x=><div key={x.s.id} className="mu">{hhmm(x.s.start)}–{hhmm(x.s.end)} · {x.s.subject} · {x.s.type}{x.s.notes?' · '+x.s.notes:''}</div>)}</div></>}
if(v==='goal')return<>{seg}<div className="card"><Pg l={L('Daily goal')} a={S.today} g={T}/><Pg l={L('Weekly goal')} a={wTot} g={st.weekTarget*36e5}/><Pg l={L('Monthly goal')} a={mTot} g={st.monthTarget*36e5}/></div>
<h3>{L('Subjects')}</h3>{Object.keys(per).map(n=>{const sb=st.subjects.find(x=>x.name===n),r=per[n];return<div key={n} className="card"><div className="row sp"><b style={{color:colorOf(st,n)}}>{n}</b><span className="mu">{L('Total')} {hm(r.t)} · {r.n} {L('Sessions')}</span></div>
<div className="mu">{L('Day')} {hm(r.d)} · {L('Week')} {hm(r.w)} · {L('Month')} {hm(r.m)}</div>
{sb?.dayT?<Pg l={L('Day')} a={r.d} g={sb.dayT*36e5}/>:null}{sb?.weekT?<Pg l={L('Week')} a={r.w} g={sb.weekT*36e5}/>:null}{sb?.monthT?<Pg l={L('Month')} a={r.m} g={sb.monthT*36e5}/>:null}</div>})}</>
const w7=S.last7.map(k=>S.day[k]||0),t7=w7.reduce((a,b)=>a+b,0),best=w7.indexOf(Math.max(...w7)),prev=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-7-i);return S.day[dayKey(d)]||0}).reduce((a,b)=>a+b,0)
const met7=w7.filter(x=>T>0&&x>=T).length,score=Math.round((w7.reduce((a,x)=>a+Math.min(1,T?x/T:0),0)/7*.6+met7/7*.4)*100),dn=now.getDate(),metM=mKeys.filter(k=>S.day[k]>=T).length
const sw=Object.entries(Object.fromEntries(Object.keys(per).map(n=>[n,per[n].w]))).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),m7=Math.max(...w7,T),tot=Object.values(S.sub).reduce((a,b)=>a+b,0)
return<>{seg}<h3>{L('Last 7 days')}</h3><div className="card"><div className="bars">{S.last7.map((k,i)=><div key={k} className="bar"><i style={{height:w7[i]/m7*85+'%'}}/><span>{new Date(k+'T12:00').toLocaleDateString(st.lang==='bn'?'bn-BD':undefined,{weekday:'narrow'})}</span></div>)}</div>
<div className="g"><div><p className="mu">{L('Total time')}</p><b>{hm(t7)}</b></div><div><p className="mu">{L('Daily average')}</p><b>{hm(t7/7)}</b></div><div><p className="mu">{L('Best day')}</p><b>{t7?new Date(S.last7[best]+'T12:00').toLocaleDateString(st.lang==='bn'?'bn-BD':undefined,{weekday:'long'}):'–'}</b></div><div><p className="mu">{L('vs previous 7 days')}</p><b>{prev||t7?(t7>=prev?'+':'−')+hm(Math.abs(t7-prev)):'–'}</b></div></div></div>
<h3>{L('This month')}</h3><div className="g"><div className="card"><p className="mu">{L('Total time')}</p><b>{hm(mTot)}</b></div><div className="card"><p className="mu">{L('Avg per day')}</p><b>{hm(mTot/dn)}</b></div><div className="card"><p className="mu">{L('Target met')}</p><b>{metM}/{dn}</b></div><div className="card"><p className="mu">{L('Consistency')}</p><b>{(metM/dn*100).toFixed(0)}%</b></div></div>
<h3>{L('Subject distribution')}</h3><div className="card">{Object.keys(S.sub).map(n=><div key={n}><div className="row sp"><span>{n}</span><span className="mu">{hm(S.sub[n])} · {(S.sub[n]/tot*100).toFixed(0)}%</span></div><div className="hb"><i style={{width:S.sub[n]/tot*100+'%',background:colorOf(st,n)}}/></div></div>)}</div>
<h3>{L('Focus score')}</h3><div className="card"><b style={{fontSize:28}}>{score} / 100</b><div className="mu">{L('Daily performance')}: {T?Math.min(100,S.today/T*100).toFixed(0):0}% · {L('Weekly consistency')}: {met7}/7</div><p className="mu">{L('Score = 60% average daily goal completion over the last 7 days (each day capped at 100%) + 40% share of those days where you reached the goal. Breaks and paused time never count.')}</p></div>
<h3>{L('Insights')}</h3><div className="card">{t7?<><p>{L('Most studied this week')}: {sw[0]?.[0]||'–'}{sw.length>1?` · ${L('Least studied this week')}: ${sw[sw.length-1][0]}`:''}</p><p>{wTot>=st.weekTarget*36e5?L('Weekly goal reached.'):`${hm(st.weekTarget*36e5-wTot)} ${L('more needed for the weekly goal')}`}</p></>:<p className="mu">{L('Insights appear after you log study time.')}</p>}</div></>}
