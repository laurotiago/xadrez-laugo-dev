import {config} from './firebase-config.js';
let db,uid,api,room='',color='',stop=null,offsetStop=null,busy=false,entering=false,current=null,offset=0,epoch=0,terminal='',connected=false,connStop=null;
const status=t=>$('onlineStatus').textContent=t, now=()=>Date.now()+offset;
async function connect(){if(db)return;const base='https://www.gstatic.com/firebasejs/10.14.1/';const [a,b,c]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-database.js')]);const app=a.initializeApp(config),auth=b.getAuth(app);await auth.authStateReady();uid=(auth.currentUser|| (await b.signInAnonymously(auth)).user).uid;db=c.getDatabase(app);api=c;offsetStop=c.onValue(c.ref(db,'.info/serverTimeOffset'),s=>offset=s.val()||0);connStop=c.onValue(c.ref(db,'.info/connected'),s=>{connected=s.val()===true;ui()});}
const roomRef=code=>api.ref(db,'rooms_dev/'+code);
const sideAt=r=>r.count%2?'b':'w', player=(r,c)=>c==='w'?r.white:r.black;
function remaining(r,c){if(!r)return 0;const base=r[c+'ms'];return Math.max(0,base-(r.limit&&r.black&&!r.result&&!terminal&&sideAt(r)===c?Math.max(0,now()-r.started):0))}
function leave(){epoch++;stop?.();stop=null;room='';color='';current=null;terminal='';busy=false;status('Fora da sala.');$('onlinePanel').hidden=true;ui();}window.onlineLeave=leave;
function replay(r){let s=init(),h=[],l=null;for(const u of r.moves.split(' ').filter(Boolean)){const m=mv(s,u);if(!m)throw Error('Histórico inválido.');h.push({s,l});s=ap(s,m);l=m}if(h.length!==r.count)throw Error('Histórico inconsistente.');return {s,h,l}}
function endOf(s){return legal(s).length?'':inChk(s)?(s.t==='w'?'b':'w')+'-mate':'draw-stalemate'}
function resultText(x){if(x==='draw-agreement')return 'Empate por acordo.';if(x==='draw-stalemate')return 'Empate por afogamento.';if(!x)return '';return (x[0]==='w'?'Brancas':'Pretas')+' vencem por '+({'mate':'xeque-mate','resign':'desistência','time':'tempo'})[x.split('-')[1]]+'.'}
function render(){if(!current||AN)return;const {s,h,l}=replay(current);S=s;H=h;last=l;sel=-1;tg=[];hint=null;flip=color==='b';draw();if(current.result||terminal)$('st').textContent=resultText(current.result||terminal);ui()}
function listen(code){stop?.();room=code;$('mode').value='online';$('onlinePanel').hidden=false;tok++;const e=++epoch;stop=api.onValue(roomRef(code),snap=>{if(e!==epoch)return;const r=snap.val();if(!r){current=null;status('Sala não encontrada.');ui();return}try{const {s}=replay(r);terminal=endOf(s);current=r;color=r.white===uid?'w':r.black===uid?'b':'';if(!color)throw Error('Você não pertence a esta sala.');status('Sala '+code+' · '+(color==='w'?'Brancas':'Pretas')+' · '+(r.black?'Jogo '+r.game:'Aguardando amigo'));render();ui()}catch(e){current=null;status(e.message);ui()}},e=>{status(e.message);current=null;ui()})}
function ui(){const r=current,active=!!(r&&r.black&&!r.result&&!terminal),ended=!!(r&&(r.result||terminal)),show=!!(r&&r.limit&&!AN&&$('mode').value==='online');$('onlineActions').hidden=!r||!!AN;$('timeLabel').hidden=!!r;$('createRoom').disabled=!!r||entering;$('joinRoom').disabled=!!r||entering;$('resignRoom').disabled=!active||busy||!connected;$('rematchRoom').disabled=!ended||busy||!connected||r?.offer===uid;$('rematchRoom').textContent=r?.offer===uid?'Aguardando revanche…':r?.offer?'Aceitar novo jogo':'Novo jogo na sala';renderDrawControls(r,active);$('gameResult').textContent=r?(resultText(r.result||terminal)+(ended&&r.offer&&r.offer!==uid?' · Seu amigo quer jogar novamente.':'')):'';for(const [id,c] of [['clockTop',flip?'w':'b'],['clockBottom',flip?'b':'w']]){const el=$(id);el.hidden=!show;if(show){const n=Math.ceil(remaining(r,c)/1000);el.textContent=(c==='w'?'Brancas':'Pretas')+'  '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');el.classList.toggle('active',active&&sideAt(r)===c);el.classList.toggle('low',n<=30)}}}
window.onlineClockUI=ui;window.onlineCanAnalyze=()=>!!(current&&(current.result||terminal));window.onlineRestore=()=>{$('onlinePanel').hidden=false;render();ui()};window.onlineCanPlay=t=>!!(current&&current.black&&color===t&&!current.result&&!terminal&&!busy&&connected&&(!current.limit||remaining(current,t)>0));
async function enter(create){if(entering)return;entering=true;try{await connect();leave();$('onlinePanel').hidden=false;status('Conectando…');const code=create?Array.from(crypto.getRandomValues(new Uint8Array(9)),x=>x.toString(16).padStart(2,'0')).join(''):$('roomCode').value.trim().toLowerCase();if(!/^[a-f0-9]{18}$/.test(code))throw Error('Código inválido.');const ref=roomRef(code);if(create){const limit=Number($('roomTime').value)*60000;const r=await api.runTransaction(ref,x=>x?undefined:{white:uid,black:'',moves:'',count:0,limit,wms:limit,bms:limit,started:0,result:'',offer:'',game:1},{applyLocally:false});if(!r.committed)throw Error('Não foi possível criar a sala.');}else{let r=(await api.get(ref)).val();if(!r)throw Error('Sala não encontrada. Crie uma sala na versão 2.2.');if(r.white!==uid&&r.black!==uid){if(r.black)throw Error('Sala ocupada.');await api.update(ref,{black:uid,started:api.serverTimestamp()})}}$('roomCode').value=code;listen(code)}catch(e){status(e.message)}finally{entering=false;ui()}}
async function change(fn,errorMessage){if(!room||busy||!connected)return;busy=true;ui();const code=room,e=epoch;try{const res=await api.runTransaction(roomRef(code),r=>r?fn(r):undefined,{applyLocally:false});if(!res.committed&&e===epoch)status('A operação não foi concluída. Tente novamente.')}catch(err){if(e===epoch)status(errorMessage&&String(err.code||err.message).toLowerCase().includes('permission')?errorMessage:err.message)}finally{if(e===epoch){busy=false;ui()}}}
window.onlineMove=m=>{if(!window.onlineCanPlay(S.t)||AN)return;const count=H.length,game=current.game,u=SQ(m.f)+SQ(m.t)+(m.p||''),next=endOf(ap(S,m));return change(r=>{const c=sideAt(r);if(r.game!==game||r.count!==count||r.result||!r.black||player(r,c)!==uid)return;const left=r.limit?Math.max(0,r[c+'ms']-Math.max(0,now()-r.started)):0;if(r.limit&&!left)return;return {...r,[c+'ms']:left,started:api.serverTimestamp(),count:count+1,moves:(r.moves?r.moves+' ':'')+u,result:next,...(r.offer?{offer:''}:{})}})};
$('resignRoom').onclick=()=>{if(!current||!confirm('Deseja desistir desta partida?'))return;const g=current.game;change(r=>r.game===g&&!r.result&&r.black&&!terminal&&[r.white,r.black].includes(uid)?{...r,result:(r.white===uid?'b':'w')+'-resign',offer:''}:undefined)};
function renderDrawControls(r,active){
 const visible=active&&!AN;
 const enabled=visible&&!busy&&connected;
 const incoming=!!r?.offer&&r.offer!==uid;
 $('offerDraw').hidden=!visible||incoming;
 $('offerDraw').disabled=!enabled;
 $('offerDraw').textContent=r?.offer===uid?'Cancelar proposta':'Propor empate';
 $('acceptDraw').hidden=!visible||!incoming;
 $('declineDraw').hidden=!visible||!incoming;
 $('acceptDraw').disabled=$('declineDraw').disabled=!enabled;
 $('drawStatus').hidden=!visible||!r.offer;
 $('drawStatus').textContent=incoming?'Seu adversário propôs empate.':'Proposta enviada.';
}
function drawTransaction(r,game,action){
 if(r.game!==game||r.result||!r.black||![r.white,r.black].includes(uid))return;
 if(r.limit&&remaining(r,sideAt(r))<=0)return;
 if(action==='send'&&!r.offer)return {...r,offer:uid};
 if(action==='cancel'&&r.offer===uid)return {...r,offer:''};
 if((action==='accept'||action==='decline')&&r.offer&&r.offer!==uid){
  return {...r,offer:'',result:action==='accept'?'draw-agreement':''};
 }
}
function changeDraw(action){
 if(!current||terminal||AN)return;
 const game=current.game;
 return change(r=>drawTransaction(r,game,action),'A proposta de empate precisa das regras atualizadas no Firebase.');
}
$('offerDraw').onclick=()=>changeDraw(current?.offer===uid?'cancel':'send');
$('acceptDraw').onclick=()=>changeDraw('accept');
$('declineDraw').onclick=()=>changeDraw('decline');
window.onlineRematch=()=>{if(!current||(!current.result&&!terminal)){status('Finalize a partida antes de iniciar outra.');return}const g=current.game;change(r=>{if(r.game!==g||!r.result||![r.white,r.black].includes(uid)||r.offer===uid)return;if(!r.offer)return {...r,offer:uid};return {...r,game:r.game+1,moves:'',count:0,wms:r.limit,bms:r.limit,started:api.serverTimestamp(),result:'',offer:''}})};$('rematchRoom').onclick=window.onlineRematch;
setInterval(()=>{ui();const r=current;if(!r||!r.black||r.result||terminal||!r.limit||busy||!connected)return;const c=sideAt(r);if(remaining(r,c)>0)return;change(x=>x.game===r.game&&x.count===r.count&&!x.result&&now()>=x.started+x[c+'ms']?{...x,[c+'ms']:0,result:(c==='w'?'b':'w')+'-time',offer:''}:undefined)},250);
$('onlineOpen').onclick=()=>{$('mode').value='online';$('mode').onchange()};$('createRoom').onclick=()=>enter(true);$('joinRoom').onclick=()=>enter(false);$('leaveRoom').onclick=()=>{leave();$('mode').value='w';reset()};$('copyRoom').onclick=async()=>{if(!room)return;const u=new URL(location.href);u.searchParams.set('sala',room);try{await navigator.clipboard.writeText(u.href);status('Convite copiado.')}catch{status('Compartilhe o código '+room)}};const invite=new URL(location.href).searchParams.get('sala');if(invite){$('onlineOpen').click();$('roomCode').value=invite}ui();
