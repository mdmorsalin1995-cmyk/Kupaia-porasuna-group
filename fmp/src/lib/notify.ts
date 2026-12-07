export function beep(mute:boolean){if(mute)return;try{const c=new AudioContext(),o=c.createOscillator();o.connect(c.destination);o.frequency.value=880;o.start();o.stop(c.currentTime+.4)}catch{}}
export function notify(body:string){try{if(Notification.permission==='granted')new Notification('Focus Mate Pro',{body})}catch{}}
