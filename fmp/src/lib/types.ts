import type { Lang } from './i18n'
export interface Subject{id:string;name:string;color:string;archived?:boolean;dayT?:number;weekT?:number;monthT?:number}
export interface Settings{target:number;weekTarget:number;monthTarget:number;mute:boolean;autoBreak:boolean;remOn:boolean;remTime:string;lang:Lang;theme:'dark'|'light';subjects:Subject[]}
export const COLORS=['#10b981','#14b8a6','#60a5fa','#f59e0b','#c084fc','#f0616d','#94a3b8']
export const DEFAULTS:Settings={target:8,weekTarget:56,monthTarget:240,mute:false,autoBreak:true,remOn:false,remTime:'20:00',lang:'en',theme:'dark',
subjects:['Surgery','Medicine','Gynecology & Obstetrics','Pediatrics','Special BCS Preparation','Other'].map((name,i)=>({id:'s'+i,name,color:COLORS[i%COLORS.length]}))}
export interface Active{id:string;mode:'sw'|'pomo';phase:'focus'|'break';subject:string;notes:string;start:number;runStart:number|null;acc:number;goal:number;pb:number;segments?:{start:number;end:number}[]}
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9)
export const colorOf=(st:Settings,n:string)=>st.subjects.find(s=>s.name===n)?.color||'#94a3b8'
