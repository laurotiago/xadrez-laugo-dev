const U={K:"♚",Q:"♛",R:"♜",B:"♝",N:"♞",P:"♟"},V={P:100,N:320,B:330,R:500,Q:900,K:0};
const K8=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],N=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const OR=K8.filter(d=>!(d[0]&&d[1])),DG=K8.filter(d=>d[0]&&d[1]);
function init(){const r="RNBQKBNR",b=Array(64).fill(null);for(let i=0;i<8;i++){b[i]="b"+r[i];b[8+i]="bP";b[48+i]="wP";b[56+i]="w"+r[i]}return{b,t:"w",c:{wK:1,wQ:1,bK:1,bQ:1},ep:-1}}
function att(b,sq,by){const r=sq>>3,c=sq&7,g=(rr,cc)=>rr>=0&&rr<8&&cc>=0&&cc<8?b[rr*8+cc]:undefined,pr=by=="w"?r+1:r-1;
for(const dc of[-1,1])if(g(pr,c+dc)==by+"P")return 1;
for(const[a,e]of N)if(g(r+a,c+e)==by+"N")return 1;
for(const[a,e]of K8)if(g(r+a,c+e)==by+"K")return 1;
for(const[a,e]of K8){let rr=r+a,cc=c+e,x;while((x=g(rr,cc))===null){rr+=a;cc+=e}
if(x&&x[0]==by){const dg=a&&e;if(x[1]=="Q"||(dg&&x[1]=="B")||(!dg&&x[1]=="R"))return 1}}return 0}
function gen(s){const{b,t,c,ep}=s,o=t=="w"?"b":"w",m=[];
for(let i=0;i<64;i++){const p=b[i];if(!p||p[0]!=t)continue;const r=i>>3,cl=i&7,k=p[1],add=(to,x)=>{if(b[to]?.[1]!=="K")m.push({f:i,t:to,...x})};
if(k=="P"){const d=t=="w"?-1:1,sr=t=="w"?6:1,pr=t=="w"?0:7,push=(to,x)=>{if(to>>3==pr)for(const q of"QRBN")add(to,{p:q,...x});else add(to,x)};
let to=i+d*8;if(!b[to]){push(to,{});if(r==sr&&!b[to+d*8])add(to+d*8,{dp:1})}
for(const dc of[-1,1]){const cc=cl+dc;if(cc<0||cc>7)continue;to=(r+d)*8+cc;if(b[to]&&b[to][0]==o)push(to,{});else if(to==ep)add(to,{e:1})}}
else if(k=="N"||k=="K"){for(const[a,e]of k=="N"?N:K8){const rr=r+a,cc=cl+e;if(rr<0||rr>7||cc<0||cc>7)continue;const to=rr*8+cc;if(!b[to]||b[to][0]==o)add(to,{})}
if(k=="K"){const w=t=="w"?56:0;if(i==w+4&&!att(b,i,o)){
if(c[t+"K"]&&!b[w+5]&&!b[w+6]&&b[w+7]==t+"R"&&!att(b,w+5,o)&&!att(b,w+6,o))add(w+6,{cs:1});
if(c[t+"Q"]&&!b[w+3]&&!b[w+2]&&!b[w+1]&&b[w]==t+"R"&&!att(b,w+3,o)&&!att(b,w+2,o))add(w+2,{cs:2})}}}
else for(const[a,e]of k=="R"?OR:k=="B"?DG:K8){let rr=r+a,cc=cl+e;while(rr>=0&&rr<8&&cc>=0&&cc<8){const to=rr*8+cc;if(!b[to])add(to,{});else{if(b[to][0]==o)add(to,{});break}rr+=a;cc+=e}}}
return m}
function ap(s,m){const b=s.b.slice(),c={...s.c},p=b[m.f];b[m.t]=m.p?s.t+m.p:p;b[m.f]=null;
if(m.e)b[m.t+(s.t=="w"?8:-8)]=null;
if(m.cs==1){b[m.t-1]=b[m.t+1];b[m.t+1]=null}if(m.cs==2){b[m.t+1]=b[m.t-2];b[m.t-2]=null}
if(p[1]=="K"){c[s.t+"K"]=0;c[s.t+"Q"]=0}
for(const q of[m.f,m.t]){if(q==63)c.wK=0;if(q==56)c.wQ=0;if(q==7)c.bK=0;if(q==0)c.bQ=0}
return{b,t:s.t=="w"?"b":"w",c,ep:m.dp?(m.f+m.t)/2:-1}}
const inChk=s=>att(s.b,s.b.indexOf(s.t+"K"),s.t=="w"?"b":"w");
function legal(s){return gen(s).filter(m=>{const n=ap(s,m);return!att(n.b,n.b.indexOf(s.t+"K"),n.t)})}
function ev(s){let x=0;for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const r=i>>3,c=i&7,cen=7-Math.abs(c-3.5)-Math.abs(r-3.5);let v=V[p[1]];
if(p[1]=="N"||p[1]=="B")v+=cen*6;if(p[1]=="P")v+=cen*3+(p[0]=="w"?6-r:r-1)*6;x+=p[0]=="w"?v:-v}return s.t=="w"?x:-x}
const searchExpired=Symbol("searchExpired");
function nm(s,d,a,B,deadline){
 if(deadline!==undefined&&performance.now()>=deadline)throw searchExpired;
 const ms=legal(s);if(!ms.length)return inChk(s)?-99999-d:0;if(!d)return qs(s,a,B,3);
ms.sort((x,y)=>(s.b[y.t]?1:0)-(s.b[x.t]?1:0));
for(const m of ms){const v=-nm(ap(s,m),d-1,-B,-a,deadline);if(v>=B)return B;if(v>a)a=v}return a}
function best(){
 const level=$("lvl").value;
 const depth=["600","800"].includes(level)?1:["1000","1400"].includes(level)?2:3;
 const moves=legal(S);
 const deadline=performance.now()+180;
 let choice=moves[0];
 // Use a última profundidade concluída se o tempo acabar.
 for(let d=1;d<=depth;d++){
  let score=-Infinity;
  let candidate=choice;
  try{
   for(const move of moves){
    const noise=Math.random()*(depth===1?150:8);
    const value=-nm(ap(S,move),d-1,-1e6,1e6,deadline)+noise;
    if(value>score){score=value;candidate=move}
   }
  }catch(error){
   if(error!==searchExpired)throw error;
   break;
  }
  choice=candidate;
 }
 return choice;
}

const $=id=>document.getElementById(id);
let S,H,sel=-1,tg=[],last=null,flip=false,over=false,tok=0;
const human=()=>{const m=$("mode").value;return m=="online"?!!window.onlineCanPlay?.(S.t):m=="2"||m==S.t};
let localResult="";
function reset(){localResult="";S=init();H=[];sel=-1;tg=[];last=null;tok++;flip=$("mode").value=="b";draw();maybeAI()}
function draw(){syncSimulation();syncPieceLesson();const ms=legal(S),ck=inChk(S),kp=ck?S.b.indexOf(S.t+"K"):-1;over=!ms.length||!!(localResult&&!LS&&!AN&&$("mode").value!=="online");const who=S.t=="w"?"Brancas":"Pretas";
$("st").textContent=localResult&&!LS&&!AN&&$("mode").value!=="online"?localResult:over?(ck?"Xeque-mate! "+(S.t=="w"?"Pretas":"Brancas")+" vencem.":"Empate por afogamento."):(who+" jogam"+(ck?" — xeque!":""));
const bd=$("bd");bd.innerHTML="";
const learningKnight=inPieceLesson();
const view=simulation?.position??S,targets=simulation?.targets??[];
const shownMove=simulation?simulation.move:last,selection=simulation?.source??sel,options=simulation?.moves??tg;
for(let k=0;k<64;k++){const i=flip?63-k:k,r=i>>3,c=i&7,p=view.b[i],e=document.createElement(learningKnight?"button":"div");
e.className="q "+((r+c)%2?"d":"l");
if(shownMove&&(i==shownMove.f||i==shownMove.t))e.classList.add("la");if(!simulation&&hint&&(i==hint.f||i==hint.t))e.classList.add("bm");if(i==selection)e.classList.add("se");if(!simulation&&i==kp)e.classList.add("ck");
if(targets.includes(i))e.classList.add(p?"sim-target":"sim-empty");
if((!simulation||!simulation.move)&&options.some(m=>m.t==i)){e.classList.add("t");if(p)e.classList.add("c")}
if(p){e.textContent=U[p[1]]+"\uFE0E";e.classList.add(p[0]=="w"?"pw":"pb")}
if(k%8==0)e.insertAdjacentHTML("beforeend",'<span class="co r">'+(8-r)+"</span>");
if(k>55)e.insertAdjacentHTML("beforeend",'<span class="co f">'+"abcdefgh"[c]+"</span>");
if(learningKnight)decoratePieceSquare(e,i,p);
e.onclick=event=>{click(i);if(learningKnight&&event?.detail===0&&inPieceLesson())$("bd").querySelector("[data-piece-square=\""+i+"\"]")?.focus()};bd.appendChild(e)}drawSimulationArrows(bd);if(learningKnight)drawPieceArrow(bd);window.onlineClockUI?.();syncLiveTraining();renderMatchDetails()}
function click(i){if(inPieceLesson()){clickPieceSquare(i);return}if(simulation){selectSimulatedSquare(i);return}if(AN)return;if(LS)return lclick(i);if(over||!human())return;const p=S.b[i];
if(sel>=0){const ms=tg.filter(m=>m.t==i);if(ms.length){ms[0].p?promo(ms):play(ms[0]);return}}
if(p&&p[0]==S.t){sel=i;tg=legal(S).filter(m=>m.f==i)}else{sel=-1;tg=[]}draw()}
function play(m){if($("mode").value==="online"){window.onlineMove?.(m);return}localPlay(m)}
function localPlay(m){const entry={s:S,l:last};const shouldReview=liveTrainingEnabled()&&human();H.push(entry);S=ap(S,m);last=m;sel=-1;tg=[];draw();if(shouldReview)reviewTrainingMove(entry,m);else if(liveTrainingEnabled())reviewOpponentPosition(entry);maybeAI()}
function promo(ms,choose=play){const d=$("pr").firstElementChild;d.innerHTML="";for(const m of ms){const b=document.createElement("button");b.textContent=U[m.p]+"\uFE0E";b.setAttribute("aria-label",m.p);
b.onclick=()=>{$("pr").style.display="none";choose(m)};d.appendChild(b)}$("pr").style.display="flex"}
function maybeAI(){if(over||human()||$("mode").value==="online"||LS||AN)return;const my=++tok;$("st").textContent+=" (pensando…)";setTimeout(()=>{if(my!=tok)return;if(window.engineEnabled){window.engineMove(my);return}const m=best();if(m)play(m)},60)}
$("nw").onclick=()=>{if($("mode").value!=="online")reset();else window.onlineRematch?.()};$("mode").onchange=()=>{if($("mode").value==="online"){if(LS||AN){$("mode").value="w";return}$("onlinePanel").hidden=false;tok++;draw()}else{window.onlineLeave?.();reset()}};
$("fl").onclick=()=>{flip=!flip;draw()};
$("localResign").onclick=()=>{
 const mode=$("mode").value;
 if(mode==="online"||LS||AN||over||!H.length)return;
 const resigning=mode==="2"?S.t:mode;
 const player=resigning==="w"?"Brancas":"Pretas";
 if(!confirm(player+": desistir desta partida?"))return;
 localResult=(resigning==="w"?"Pretas":"Brancas")+" vencem por desistência.";
 tok++;
 sel=-1;tg=[];
 draw();
};
$("un").onclick=()=>{if($("mode").value==="online"||localResult||!H.length)return;tok++;let h=H.pop();S=h.s;last=h.l;
if($("mode").value!="2"&&!human()&&H.length){h=H.pop();S=h.s;last=h.l}sel=-1;tg=[];draw();maybeAI()};
let LS=null,LN=0;
let tacticsMode=false;
const tacticsGroup="Táticas — exercícios";const LL=[],DF="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -";
function fen(f){let[p,t,c,e]=f.split(" ");c=c||"";const b=[];for(const ch of p){if(ch=="/")continue;if(+ch)for(let k=0;k<+ch;k++)b.push(null);else b.push((ch<"a"?"w":"b")+ch.toUpperCase())}
return{b,t,c:{wK:+/K/.test(c),wQ:+/Q/.test(c),bK:+/k/.test(c),bQ:+/q/.test(c)},ep:e&&e!="-"?(8-e[1])*8+"abcdefgh".indexOf(e[0]):-1}}
function mv(s,u){const f=(8-u[1])*8+"abcdefgh".indexOf(u[0]),t=(8-u[3])*8+"abcdefgh".indexOf(u[2]);return legal(s).find(m=>m.f==f&&m.t==t&&(m.p||"")==(u[4]||""))}
const D=[
["Básico",[
["Tabuleiro e valor das peças",0,"O tabuleiro tem 64 casas. Cada lado começa com 8 peões, 2 torres, 2 cavalos, 2 bispos, 1 dama e 1 rei; a dama fica na casa da sua própria cor. Valores: peão 1, cavalo 3, bispo 3, torre 5, dama 9. O rei não tem valor: perdê-lo é perder o jogo. Toque em qualquer peça para ver seus movimentos.",[]],
["Torre","4k3/8/8/8/3R4/8/8/4K3 w","A torre anda em linha reta, na horizontal ou na vertical, quantas casas quiser, sem pular peças. Toque nela.",[]],
["Bispo","4k3/8/8/8/3B4/8/8/4K3 w","O bispo anda nas diagonais e fica sempre na mesma cor de casa: cada lado tem um de casas claras e outro de escuras.",[]],
["Dama","k7/8/8/8/3Q4/8/8/4K3 w","A dama junta torre e bispo. É a peça mais forte, mas não a exponha cedo demais.",[]],
["Cavalo","4k3/8/8/8/3N4/8/8/4K3 w","O cavalo anda em L: duas casas numa direção e uma na perpendicular. É o único que pula outras peças.",[]],
["Peão","4k3/8/8/8/8/2p5/3P4/4K3 w","O peão anda uma casa para frente (duas no primeiro lance) e captura na diagonal. Nunca recua. Toque no peão branco: ele pode capturar o peão em c3.",[]],
["Roque","4k3/8/8/8/8/8/8/R3K2R w KQ -","O roque protege o rei e ativa a torre: o rei anda duas casas em direção à torre e ela pula para o outro lado. Só vale se rei e torre nunca se moveram, não há peças entre eles e o rei não está em xeque nem passa por casa atacada.",["e1g1|Roque pequeno: rei em g1, torre em f1."]],
["En passant","4k3/8/8/8/3p4/8/4P3/4K3 w","Captura especial de peão.",["e2e4|O peão avançou duas casas e parou ao lado do peão preto.","d4e3|En passant: o peão preto captura como se o outro tivesse andado só uma casa. Só vale no lance imediatamente seguinte."]],
["Promoção","8/4P1k1/8/8/8/8/8/4K3 w","Peão que chega à última fileira se transforma em outra peça.",["e7e8Q|Quase sempre em dama; às vezes um cavalo é melhor (subpromoção)."]],
["Xeque e xeque-mate","6k1/5ppp/8/8/8/8/8/R3K3 w","Xeque é ataque ao rei: é preciso sair dele. Se não há como escapar, é xeque-mate e o jogo acaba. Se o lado a jogar não está em xeque e não tem lance legal, é afogamento: empate.",["a1a8|Mate do corredor: o rei preto está preso pelos próprios peões."]]]],
["Mates rápidos",[
["Mate do pastor",0,"Ataque de 4 lances contra iniciantes. Aprenda para aplicar e, principalmente, para se defender.",["e2e4","e7e5","d1h5|Dama e bispo vão mirar f7.","b8c6","f1c4","g8f6|Erro: ignorou a ameaça.","h5f7|Xeque-mate! Para evitar, jogue …g6 ou …De7 contra Dh5."]],
["Mate do louco",0,"O mate mais rápido possível: dois lances das pretas.",["f2f3","e7e5","g2g4|Os dois lances brancos abrem a diagonal do rei.","d8h4|Xeque-mate."]]]],
["Aberturas",[
["Italiana (Giuoco Piano)",0,"Clássica e natural: desenvolve peças e mira f7, o ponto fraco das pretas.",["e2e4|Ocupa o centro.","e7e5","g1f3|Ataca e5 e desenvolve o cavalo.","b8c6","f1c4|O bispo mira f7.","f8c5|As pretas espelham: “jogo tranquilo”.","c2c3|Prepara d2-d4 para dominar o centro.","g8f6"]],
["Ruy Lopez (Espanhola)",0,"Uma das aberturas mais estudadas: pressiona o cavalo que defende e5.",["e2e4","e7e5","g1f3","b8c6","f1b5|Pressão indireta sobre e5.","a7a6|Pergunta ao bispo o que ele quer (Defesa Morphy).","b5a4","g8f6","e1g1|Roque: rei seguro.","f8e7"]],
["Siciliana (Najdorf)",0,"A defesa mais combativa contra 1.e4: jogo desequilibrado, as pretas jogam para vencer.",["e2e4","c7c5|Ataca o centro pelo flanco.","g1f3","d7d6","d2d4|As brancas abrem o centro.","c5d4","f3d4","g8f6","b1c3","a7a6|Najdorf, favorita de Fischer e Kasparov."]],
["Francesa",0,"Sólida: as pretas montam uma corrente de peões e contra-atacam o centro depois.",["e2e4","e7e6","d2d4","d7d5|Desafia o peão e4.","b1c3","g8f6","c1g5|Cravada no cavalo f6.","f8e7"]],
["Caro-Kann",0,"Muito sólida: as pretas evitam fraquezas e tiram o bispo de c8 antes de fechar a estrutura.",["e2e4","c7c6|Prepara d7-d5 com apoio do peão.","d2d4","d7d5","b1c3","d5e4","c3e4","c8f5|O bispo sai antes do ...e6."]],
["Londres",0,"Sistema simples: as brancas repetem quase o mesmo esquema contra tudo. Ótimo para começar.",["d2d4","d7d5","c1f4|Bispo para fora antes de e3.","g8f6","e2e3","c7c5","c2c3","b8c6"]],
["Inglesa",0,"Flexível: controla o centro pelos flancos antes de ocupá-lo.",["c2c4","e7e5","b1c3","g8f6","g1f3","b8c6"]],
["Indiana do Rei",0,"Hipermoderna: as pretas deixam o centro para as brancas e o atacam depois, com ataque ao rei.",["d2d4","g8f6","c2c4","g7g6","b1c3","f8g7|Bispo fianquetado.","e2e4","d7d6","g1f3","e8g8|Roque, pronto para o contra-ataque."]]]],
["Gambitos",[
["Gambito da Dama",0,"Gambito é sacrificar material por vantagem de posição. Aqui o peão é recuperado com facilidade.",["d2d4","d7d5","c2c4|Oferece o peão para desviar o peão d5.","d5c4|Aceito.","g1f3","g8f6","e2e3","e7e6","f1c4|Peão recuperado, com bom desenvolvimento.","c7c5"]],
["Gambito do Rei",0,"Romântico e agudo: as brancas dão o peão f para abrir a coluna f e atacar.",["e2e4","e7e5","f2f4|Oferece o peão.","e5f4","g1f3","g7g5|As pretas defendem o peão extra.","h2h4|Ataca g5 para abrir a posição.","g5g4","f3e5|Cheio de táticas (Kieseritzky)."]],
["Gambito Evans",0,"Sacrifica um peão por tempo e centro; era arma de mestres do século XIX.",["e2e4","e7e5","g1f3","b8c6","f1c4","f8c5","b2b4|O gambito: tira o bispo de c5 do caminho.","c5b4","c2c3","b4a5","d2d4|Ataca e5 e abre o centro.","e5d4","e1g1|As brancas têm a iniciativa."]],
["Gambito Dinamarquês",0,"Dois peões em troca de desenvolvimento rápido e bispos apontados ao rei.",["e2e4","e7e5","d2d4","e5d4","c2c3|Oferece o segundo peão.","d4c3","f1c4","c3b2","c1b2|Dois peões a menos, mas ataque forte."]],
["Gambito Smith-Morra",0,"Contra a Siciliana: peão por desenvolvimento rápido e coluna aberta.",["e2e4","c7c5","d2d4","c5d4","c2c3","d4c3","b1c3","b8c6","g1f3","d7d6","f1c4"]]]],
["Finais",[
["Rei e dama","7k/8/5K2/8/8/8/8/6Q1 w","Mate fácil, mas cuidado com o afogamento. Em geral, aproxime o rei antes de dar xeque.",["g1g7|Xeque-mate: a dama é protegida pelo rei."]],
["Rei e torre","7k/8/6K1/8/8/8/8/R7 w","O rei fecha as casas de fuga e a torre dá o xeque na borda.",["a1a8|Xeque-mate."]],
["Duas torres (escada)","4k3/8/8/8/8/8/R7/1R2K3 w","Uma torre corta uma fileira e a outra dá o xeque, empurrando o rei até a borda.",["a2a7|Corta a fileira 7.","e8d8","b1b8|Xeque-mate."]],
["Oposição","8/8/4k3/8/4K3/8/8/8 w","Reis frente a frente com uma casa entre eles: quem tem de mover cede terreno. É a chave dos finais de peão. Toque no rei para ver as opções.",[]],
["Rei e peão: promoção","4k3/8/4K3/4P3/8/8/8/8 w","Rei à frente do peão, com oposição, leva à promoção.",["e6d6","e8d8","e5e6","d8e8","e6e7|O peão é protegido pelo rei.","e8f7","d6d7","f7f6","e7e8Q|O peão promove."]],
["Posição de Lucena","1K1k4/1P6/8/8/8/8/r7/2R5 w","Final avançado de torre e peão contra torre. A técnica da “ponte” leva o peão à promoção.",["c1d1|Xeque que afasta o rei preto.","d8e7","d1d4|A ponte: preparando o escudo.","a2a1","b8c7","a1c1","c7b6","c1b1","b6c6","b1c1","c6b5","c1b1","d4b4|A torre bloqueia os xeques.","b1b4","b5b4|O peão b7 promove em seguida."]]]]];
D.splice(1,0,[tacticsGroup,[
["Garfo de cavalo","4k3/7r/8/3N4/8/8/8/4K3 w","Encontre um xeque de cavalo que também ataque a torre em h7.",["d5f6|O cavalo dá xeque ao rei em e8 e ameaça a torre em h7."]],
["Mate em um: dama","7k/8/5K2/8/8/8/8/6Q1 w","Encontre o mate em um. O rei branco protege a casa decisiva.",["g1g7|A dama dá mate protegida pelo rei."]],
["Mate em um: torre","7k/8/6K1/8/8/8/8/R7 w","Use a torre para dar mate na última fileira.",["a1a8|O rei branco impede a fuga."]]
]]);for(const[g,a]of D){const og=document.createElement("optgroup");og.label=g;for(const x of a){const o=document.createElement("option");o.value=LL.push(x)-1;o.textContent=x[0];og.appendChild(o)}$("ls").appendChild(og)}
let completed={};try{completed=JSON.parse(localStorage.getItem('xadrez-course-v21')||'{}')||{}}catch{};
const lessonChecks={
 "Oposição":{
  step:0,
  theory:"Os reis estão em e4 e e6, separados por e5. Nenhum rei pode entrar em e5, pois ficaria ao alcance do outro. Como as brancas jogam, as pretas têm a oposição. Com um peão no tabuleiro, essa obrigação de ceder terreno pode abrir caminho ao rei adversário. A oposição é um meio de ganhar acesso a casas, e o resultado depende da posição do peão.",
  question:"Se a mesma posição passasse a ser vez das pretas, quem teria a oposição direta?",
  answers:[
   ["As pretas, porque jogam primeiro.","Quem joga precisa abandonar a posição de frente. Veja qual rei pode esperar."],
   ["As brancas, porque o rei preto deve ceder.","Correto. A geometria é a mesma, mas a obrigação de mover mudou.",true],
   ["Nenhum lado, porque e5 está atacada pelos dois reis.","É justamente a impossibilidade de ocupar e5 que cria a oposição direta."]
  ]
 },
 "Rei e peão: promoção":{
  step:0,
  theory:"O rei branco já chegou a e6, mas bloqueia o próprio peão. Compare d6 com um recuo. Indo para d6, o rei libera e6 e continua protegendo e6 e e7. A demonstração mostra como acompanhar o peão lateralmente até a promoção.",
  question:"Qual é a função de levar o rei de e6 para d6 nesta posição?",
  answers:[
   ["Liberar e6 e seguir escoltando o peão.","Correto. De d6 o rei protege e6 e e7, as próximas casas do peão.",true],
   ["Forçar o rei preto a jogar em d8.","…Rd8 é a resposta da demonstração. O plano branco é liberar a coluna e manter a proteção."],
   ["Deixar que o peão avance sem apoio.","O rei em d6 continua junto ao peão e protege as casas à frente."]
  ]
 },
 "Italiana (Giuoco Piano)":{
  step:6,
  theory:"Depois de 1.e4 e5 2.Cf3 Cc6 3.Bc4 Bc5, os dois lados desenvolveram peças. Com c3, as brancas preparam d4. Se o peão preto de e5 capturar em d4, o peão de c3 pode recapturar e ajudar a reconstruir a presença central. As pretas podem usar …Cf6 para pressionar e4, então a preparação do centro requer atenção às ameaças.",
  question:"Por que jogar c3 nesta posição?",
  answers:[
   ["Impedir o roque preto imediatamente.","O peão de c3 não ataca e8, f8 nem g8."],
   ["Ameaçar capturar em f7 com o peão.","De c3 o peão controla b4 e d4. O bispo em c4 é quem pressiona f7."],
   ["Apoiar d4 e ter uma recaptura se …exd4.","Correto. c3 prepara uma disputa pelo centro com apoio de peão.",true]
  ]
 }
};
let checkLesson=null,checkPassed=false;
function updateLessonCheck(){
 const check=lessonChecks[LS[0]];
 const show=!!check&&!tacticsMode;
 $("lessonTheory").hidden=!show;
 $("lessonCheck").hidden=!show||LN<check.step;
 if(checkLesson!==LS){
  checkLesson=LS;
  checkPassed=false;
  $("lessonTheory").open=false;
  $("checkFeedback").textContent="";
  $("checkOptions").replaceChildren();
  if(show){
   $("theoryText").textContent=check.theory;
   $("checkQuestion").textContent=check.question;
   for(const [answer,feedback,correct] of check.answers){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=answer;
    button.onclick=()=>{
     $("checkFeedback").textContent=feedback;
     if(correct){
      checkPassed=true;
      for(const option of $("checkOptions").children)option.disabled=true;
      courseUI();
     }
    };
    $("checkOptions").appendChild(button);
   }
  }
 }
 return show&&!checkPassed&&!completed[LS[0]];
}
function courseUI(){const x=LS;if(!x)return;const count=LL.filter(y=>completed[y[0]]).length;$('courseStats').textContent=count+' de '+LL.length+' lições concluídas';$('courseProgress').max=LL.length;$('courseProgress').value=count;$('lessonTitle').textContent=x[0];$('lessonIntro').textContent=x[2];const needsCheck=updateLessonCheck();$('finishLesson').disabled=needsCheck||LN<x[3].length;}
function step(n,solvedMove=null){const x=LS;n=Math.max(0,Math.min(n,x[3].length));S=fen(x[1]||DF);last=null;let ps;for(let i=0;i<n;i++){ps=S;last=solvedMove??mv(S,x[3][i].split("|")[0]);S=ap(S,last)}LN=n;sel=-1;tg=[];const L0=x[3].length,up=n<L0?mv(S,x[3][n].split("|")[0]):null;hint=null;draw();const cm=up?x[3][n].split("|")[1]:"";$("tx").textContent=TXB=!L0?"Explore os movimentos no tabuleiro.":(n?"✓ "+nt(ps,last)+" jogado.\n\n":"")+(up?"Próximo lance: "+nt(S,up)+" ("+(S.t=="w"?"brancas":"pretas")+")\n"+ex(S,up,true)+(cm?"\nIdeia: "+cm:""):"Fim da lição.");if(tacticsMode){
  TXB=up?"Encontre a solução no tabuleiro.":"✓ "+nt(ps,last)+". "+ex(ps,last);
  $("tx").textContent=TXB;
}
$("dt").textContent=tacticsMode?"":DET[x[0]]||"";$("pg").textContent=n+"/"+x[3].length;$("pv").disabled=!n;$("nx").disabled=n>=x[3].length;
const L=x[3].length;
$("st").textContent=!L?"Toque numa peça e mova: eu explico cada lance.":n>=L?"Lição concluída! Toque em Reiniciar para repetir.":"Sua vez ("+(S.t=="w"?"brancas":"pretas")+"): faça o lance da lição ou toque em Dica.";
if(studyView==="demos")$("demoNote").textContent=TXB;
courseUI();$("lessonFeedback").textContent=n===L&&L?"Muito bem! Conclua a lição para registrar seu progresso.":""}
let savedGame=null;function lrn(on){cancelSimulation();if(on){savedGame={S,H,last,flip};window.onlineLeave?.();$("onlinePanel").hidden=true;$("extras").hidden=true;}else{$("workspace").classList.remove("study-reading");guidedActive=false;openingActive=false;stopCoach();showGuidedPanel(false);setTacticsMode(false);checkLesson=null;$("extras").hidden=false;}if(!on)pieceLesson=null;$("ln").style.display=on?"block":"none";$("ct").style.display=on?"none":"flex";if(on){tok++;flip=false;LS=LL[legacyLessonIndex];setStudyView("theory")}else{LS=null;tok++;if(savedGame){({S,H,last,flip}=savedGame);savedGame=null;sel=-1;tg=[];hint=null;draw();maybeAI()}else reset()}}
$("ls").onchange=()=>{if(studyView==="lessons"&&!guidedActive&&!openingActive)legacyLessonIndex=Number($("ls").value);LS=LL[$("ls").value];step(0)};$("pv").onclick=()=>step(Math.max(0,LN-1));$("nx").onclick=()=>step(LN+1);$("ab").onclick=()=>{if($("mode").value!=="online")lrn(1)};
function qs(s,a,B,q){const v=ev(s);if(v>=B)return B;if(v>a)a=v;if(!q)return a;for(const m of gen(s)){if(!s.b[m.t]&&!m.e)continue;const n=ap(s,m);if(att(n.b,n.b.indexOf(s.t+"K"),n.t))continue;const x=-qs(n,-B,-a,q-1);if(x>=B)return B;if(x>a)a=x}return a}
const DET={
"Tabuleiro e valor das peças":"A casa inferior direita de cada jogador é sempre clara. Colunas vão de a a h e fileiras de 1 a 8, então cada casa tem nome (e4). Os valores são só um guia: um ataque ao rei ou um peão passado pode valer mais que material. Antes de cada lance, pergunte: o que meu oponente ameaça?",
"Torre":"Torres rendem em colunas abertas e na 7ª fileira. Costumam entrar no jogo depois do roque. Nos finais, fique atrás dos peões passados, os seus ou os do adversário.",
"Bispo":"O par de bispos é forte em posições abertas. Um bispo é ruim quando seus próprios peões ficam na cor dele. Não troque bispo por cavalo sem motivo quando o jogo está aberto.",
"Dama":"Não saia com a dama cedo: peças menores a atacam e você perde tempo recuando. Ela é ótima para garfos e para atacar o rei com o apoio de outras peças.",
"Cavalo":"Cavalos brilham em casas centrais protegidas por peão (postos avançados). Na borda perdem força. O garfo, atacar duas peças de uma vez, é o truque favorito dele.",
"Peão":"Os peões formam a estrutura e não voltam, então cada avanço cria casas fracas. Peão dobrado, isolado ou atrasado é fraqueza. Peão passado (sem peões adversários à frente) é uma arma nos finais.",
"Roque":"O roque pequeno (lado do rei) é o mais comum: rei seguro atrás de três peões. O grande ativa a torre mais rápido, mas deixa o rei mais exposto. Procure rocar nos primeiros 10 lances.",
"En passant":"Só vale se feito no lance imediatamente seguinte ao avanço de duas casas. Parece raro, mas é decisivo em finais de peões.",
"Promoção":"Subpromover para cavalo pode dar xeque na hora ou evitar afogamento. Cuidado: se o rei adversário não está em xeque e não tem lance legal, é empate.",
"Xeque e xeque-mate":"Três formas de sair do xeque: mover o rei, capturar o atacante ou interpor uma peça (não dá contra cavalo). Contra o mate do corredor, abra uma saída para o rei (por exemplo h3). Sempre procure xeques, capturas e ameaças.",
"Mate do pastor":"Contra o mate do pastor, jogue …Cc6 e depois …g6 ou …De7 para defender f7. Para as brancas, a dama sair cedo costuma perder tempo contra quem defende bem. Em f7 e f2 o rei só é defendido pelo próprio rei: ponto fraco inicial.",
"Mate do louco":"Mostra o perigo de mexer os peões em frente ao rei sem necessidade: a diagonal e1–h4 fica aberta. Evite f3 e g4 nas primeiras jogadas.",
"Italiana (Giuoco Piano)":"Plano das brancas: c3 e d4 para formar um grande centro, roque e jogo posicional. Pretas: …d6, …O-O e …a6. Erro comum: avançar d4 cedo demais sem apoio.",
"Ruy Lopez (Espanhola)":"Plano: roque, c3, d4 e torre em e1. A ameaça é indireta, então não precisa tomar o cavalo na hora. Pretas pensam em …b5 para expulsar o bispo, …d6 e …O-O. Ensina a manter tensão.",
"Siciliana (Najdorf)":"Pretas têm coluna c aberta; brancas têm mais espaço no centro. Tática típica: sacrifício em d5 ou e6 das brancas; contra-ataque no lado da dama das pretas. Plano branco comum: Be3, Dd2 e O-O-O ou g4.",
"Francesa":"O bispo de c8 fica preso atrás de e6: o problema típico das pretas. Resolva com …b6 e …Ba6, ou …c5 e …Cc6. Brancas ganham espaço com e5.",
"Caro-Kann":"Poucas fraquezas e o bispo c8 sai cedo. Pretas simplificam e têm bons finais; brancas têm espaço, mas precisam de paciência. Boa para quem gosta de estratégia sem riscos.",
"Londres":"Estrutura típica: d4, Bf4, e3, Cf3, Bd3, c3 e roque. Simples e flexível. Erro: ficar passivo. Pretas atacam com …c5 e …Db6: fique atento ao peão b2.",
"Inglesa":"Brancas controlam d5 e preparam g3 e Bg2. As posições variam e podem transpor para outras aberturas. Plano: jogo posicional e fianquetto.",
"Indiana do Rei":"Pretas cedem espaço e depois atacam com …e5 ou …c5 e avanço de peões contra o rei branco. Brancas respondem com c5 no lado da dama. É uma abertura de risco e de ataque.",
"Gambito da Dama":"Aceito ou recusado, as brancas ficam bem: controlam o centro com e3 e Bxc4. Pretas podem manter o peão com …b5, mas enfraquecem. Não defenda o peão a qualquer custo: desenvolva rápido.",
"Gambito do Rei":"Se aceito, pretas ganham um peão, mas o rei fica exposto. Muita tática: cuide da diagonal a2–g8 e do rei. Exige cálculo constante.",
"Gambito Evans":"Brancas ganham tempos e um grande centro com c3 e d4. Pretas devolvem o peão no momento certo (…d6, …Ca5). Ensina o valor do tempo e da iniciativa.",
"Gambito Dinamarquês":"Brancas têm bispos poderosos; pretas têm peões a mais. Defesa: devolver material com …d5 para simplificar. Só vale se o ataque for concreto.",
"Gambito Smith-Morra":"Brancas dão um peão por desenvolvimento e colunas abertas. Pretas desenvolvem com cuidado (…Cc6, …e6, …d6, …Cf6) e não saíem correndo com a dama. Eficaz em partidas rápidas.",
"Rei e dama":"Aproxime o rei e use a dama a um salto de cavalo do rei adversário, reduzindo as casas dele. Cuidado: se ele ficar sem lances e sem xeque, é afogamento (empate).",
"Rei e torre":"Use a torre para cortar o rei adversário, traga seu rei até a oposição e dê xeque na borda. Cuidado com o afogamento e com a regra dos 50 lances.",
"Duas torres (escada)":"A escada se repete: uma torre limita o rei, a outra dá xeque na fileira seguinte. Termina em poucos lances. Não deixe uma torre onde o rei possa capturá-la.",
"Oposição":"Quem tem a oposição (reis frente a frente e o outro lado deve mover) costuma vencer o final de peão. Existem oposição direta, distante e diagonal.",
"Rei e peão: promoção":"Rei na frente do peão, na 6ª fileira, em geral vence mesmo sem oposição. Regra do quadrado: se o rei adversário está fora do quadrado do peão, ele promove. Peão de torre (colunas a e h) costuma dar empate.",
"Posição de Lucena":"Quatro passos: 1) afastar o rei adversário com xeque; 2) fazer a ponte (Td4); 3) avançar o rei com xeques sucessivos; 4) bloquear o xeque lateral com a torre. A defesa oposta é a posição de Philidor."};
let hint=null,AN=null,AK=0,OS,OL;
const SQ=i=>"abcdefgh"[i&7]+(8-(i>>3)),PN={K:"R",Q:"D",R:"T",B:"B",N:"C"};
const nt=(s,m)=>{const p=s.b[m.f][1];if(p=="K"&&m.cs)return m.cs==1?"O-O":"O-O-O";return(p=="P"?"":PN[p])+SQ(m.f)+(s.b[m.t]||m.e?"x":"-")+SQ(m.t)+(m.p?"="+PN[m.p]:"")};
const sameMove=(a,b)=>a.f===b.f&&a.t===b.t&&a.p===b.p;
const LB=[["Melhor lance","✓"],["Bom lance",""],["Imprecisão","?!"],["Erro","?"],["Erro grave","??"]],gr=({bm,l},played)=>sameMove(bm,played)?0:l<30?1:l<80?2:l<200?3:4;
async function analyze(){
 if(!H.length){$("st").textContent="Jogue alguns lances antes de analisar.";return}
 tok++;OS=S;OL=last;reviewBoardScore=null;
 const st=H.map(h=>h.s).concat(S),M=H.slice(1).map(h=>h.l).concat([last]),R=[];
 const controller=new AbortController();
 const run=AN={st,mv:M,R,controller,source:"Stockfish 19 Lite"};
 $("ct").style.display="none";$("an").style.display="block";$("al").innerHTML="";
 $("at").textContent="";$("showBest").hidden=true;$("reviewEval").hidden=true;
 $("ag").textContent="";$("ap1").disabled=$("aq1").disabled=true;
 syncLiveTraining();renderMatchDetails();
 if(simulation){cancelSimulation();draw()}else syncSimulation();
 const progress=k=>$("as").textContent="Analisando com "+run.source+"… "+Math.round(100*k/M.length)+"%";
 let engine;
 try{
  progress(0);
  engine=window.createReviewEngine(controller.signal);
  await engine.ready();
  for(let k=0;k<M.length;k++){
   if(AN!==run)return;
   progress(k);
   const s=st[k],pm=M[k],uci=SQ(pm.f)+SQ(pm.t)+(pm.p||"").toLowerCase();
   const lines=await engine.evaluate(s);
   const played=lines.find(line=>line.uci===uci)??(await engine.evaluate(s,uci))[0];
   const best=lines[0];
   const bm=mv(s,best.uci.slice(0,4)+best.uci.slice(4).toUpperCase());
   if(!bm||played.uci!==uci)throw Error("Avaliação inválida.");
   const alternatives=lines.map(line=>{
    let position=s;
    const notation=[];
    for(const uci of line.continuation){
     const move=mv(position,uci.slice(0,4)+uci.slice(4).toUpperCase());
     if(!move)break;
     notation.push(nt(position,move));
     position=ap(position,move);
    }
    return notation.join(" ");
   }).filter(Boolean);
   R.push({bm,bv:best.score,l:Math.max(0,best.score-played.score),played,alternatives});
  }
 }catch{
  if(AN!==run)return;
  run.source="motor local (Stockfish indisponível)";
  R.length=0;
  for(let k=0;k<M.length;k++){
   if(AN!==run)return;
   progress(k);
   const s=st[k],pm=M[k];
   let bv=-1e9,bm=null,pv=0;
   for(const m of legal(s)){
    const v=Math.max(-2000,Math.min(2000,-nm(ap(s,m),2,-1e6,1e6)));
    if(v>bv){bv=v;bm=m}
    if(sameMove(m,pm))pv=v;
   }
   R.push({bm,bv,l:bv-pv});
   await new Promise(resolve=>setTimeout(resolve,0));
  }
 }finally{
  engine?.close();
 }
 if(AN===run)fin();
}
function fin(){const c={w:[0,0,0],b:[0,0,0]},sm={w:0,b:0},n={w:0,b:0};
AN.R.forEach((r,k)=>{const t=AN.st[k].t,g=gr(r,AN.mv[k]);n[t]++;sm[t]+=Math.min(r.l,500);if(g>1)c[t][g-2]++});
const f=t=>n[t]?Math.round(100*Math.exp(-sm[t]/n[t]/120))+"% de precisão · "+c[t][0]+" imprecisões, "+c[t][1]+" erros, "+c[t][2]+" erros graves":"sem lances";
$("as").textContent="Motor: "+AN.source+"\nBrancas: "+f("w")+"\nPretas: "+f("b");
AN.R.forEach((r,k)=>{const g=gr(r,AN.mv[k]),b=document.createElement("button");b.textContent=(k%2?"":(k/2+1)+". ")+nt(AN.st[k],AN.mv[k])+LB[g][1];if(g>1)b.className="m"+(g-1);b.onclick=()=>vw(k+1);$("al").appendChild(b)});vw(0)}
function drawEvaluationGraph(graph,values,k){
 const ctx=graph.getContext("2d");
 if(!ctx)return;
 const {width,height}=graph;

 const x=i=>6+(width-12)*(i+1)/values.length;
 const y=value=>height/2-Math.max(-500,Math.min(500,value))*(height/2-5)/500;
 ctx.clearRect(0,0,width,height);
 ctx.strokeStyle="#888";
 ctx.beginPath();ctx.moveTo(0,y(0));ctx.lineTo(width,y(0));ctx.stroke();
 ctx.strokeStyle="#b9d890";
 ctx.beginPath();
 values.forEach((value,i)=>{if(i)ctx.lineTo(x(i),y(value));else ctx.moveTo(x(i),y(value))});
 ctx.stroke();
 ctx.fillStyle="#b9d890";
 ctx.beginPath();ctx.arc(x(k-1),y(values[k-1]),4,0,Math.PI*2);ctx.fill();
}
function vw(k,showBest=false){
 const {st,mv:M,R}=AN,n=M.length;
 AK=k;
 const played=M[k-1],r=R[k-1],before=st[k-1];
 reviewBoardScore=r?.played&&!showBest?(before.t==="w"?1:-1)*r.played.score/100:null;
 const hasAlternative=played&&(!sameMove(r.bm,played)||r.alternatives?.length>1);
 S=showBest?before:st[k];
 last=showBest?null:played??null;
 hint=showBest?r.bm:null;
 [...$("al").children].forEach((e,j)=>e.classList.toggle("cu",j===k-1));
 let t="Posição inicial da partida.";
 if(played){
  const color=before.t==="w"?"brancas":"pretas";
  t="Lance "+Math.ceil(k/2)+" ("+color+"): "+nt(before,played)+" — "+LB[gr(r,played)][0]+". "+ex(before,played,true);
  if(showBest){
   const moves=r.alternatives??[nt(before,r.bm)];
   t+="\nSugestões do motor: "+moves.join(" · ")+". "+ex(before,r.bm,true);
  }
 }
 $("at").textContent=t;
 $("reviewEval").hidden=!r?.played||showBest;
 if(r?.played){
  const sign=before.t==="w"?1:-1;
  const score=sign*r.played.score/100;
  $("reviewBalance").value=score;
  if(!showBest)drawEvaluationGraph($("reviewGraph"),AN.R.map((line,i)=>(AN.st[i].t==="w"?1:-1)*line.played.score),k);
  $("reviewScore").textContent=r.played.mate===null?(score>0?"+":"")+score.toFixed(2)+" (perspectiva das brancas)":(score>0?"Brancas":"Pretas")+" têm mate em "+Math.abs(r.played.mate);
 }
 $("showBest").hidden=!hasAlternative;
 $("showBest").textContent=showBest?"Ver lance jogado":"Ver melhor lance";
 $("ag").textContent=k+"/"+n;
 $("ap1").disabled=k===0;
 $("aq1").disabled=k===n;
 draw();
}
$("showBest").onclick=()=>vw(AK,!hint);
$("az").onclick=()=>{if($("mode").value==="online"&&!window.onlineCanAnalyze?.()){ $("st").textContent="Finalize a partida online antes de analisar.";return}analyze();if(AN){$("extras").hidden=true;$("onlinePanel").hidden=true;$("clockTop").hidden=true;$("clockBottom").hidden=true}};$("ap1").onclick=()=>vw(AK-1);$("aq1").onclick=()=>vw(AK+1);
$("bk2").onclick=()=>{S=OS;last=OL;hint=null;const analysisRun=AN;AN=null;analysisRun?.controller.abort();$("extras").hidden=false;$("an").style.display="none";$("ct").style.display="flex";draw();if($("mode").value==="online")window.onlineRestore?.();else maybeAI()};
const PW={P:"peão",N:"cavalo",B:"bispo",R:"torre",Q:"dama",K:"rei"},VAL={P:1,N:3,B:3,R:5,Q:9},ar=k=>k=="R"||k=="Q"?"a ":"o ";
function ex(s,m,q){const p=s.b[m.f][1],c=s.b[m.t],n=ap(s,m);let t=m.cs?"Roque: o rei vai para "+SQ(m.t)+" e a torre pula para o outro lado dele. ":ar(p).toUpperCase()+PW[p]+" vai de "+SQ(m.f)+" para "+SQ(m.t)+". ";
if(c)t+="Captura "+ar(c[1])+PW[c[1]]+" adversári"+(ar(c[1])=="a "?"a":"o")+" (vale "+VAL[c[1]]+"). ";
if(m.e)t+="Captura o peão adversário en passant. ";if(m.p)t+="O peão é promovido a "+PW[m.p]+". ";
const ml=legal(n).length;if(inChk(n))t+=ml?"Dá xeque: o rei adversário precisa se defender. ":"É xeque-mate! ";else if(!ml)t+="Afogamento: empate. ";
const a=gen({...n,t:s.t,ep:-1}).filter(y=>y.f==m.t&&n.b[y.t]&&n.b[y.t][1]!="K").map(y=>PW[n.b[y.t][1]]+" em "+SQ(y.t));
if(a.length)t+="Agora ataca: "+a.join(", ")+". ";
if(!q&&p!="K"&&att(n.b,m.t,n.t))t+=att(n.b,m.t,s.t)?"A casa é atacada, mas a peça está protegida. ":"Atenção: a peça pode ser capturada e está sem proteção. ";return t.trim()}
function lclick(i){if(studyView==="theory")return;if(openingActive)return openingClick(i);
if(guidedActive)return guidedClick(i);
const x=LS,n=LN,L=x[3].length,q=S.b[i],ex0=n<L?mv(S,x[3][n].split("|")[0]):null;

const ms=sel>=0?tg.filter(m=>m.t==i):[];
if(ms.length){const m=ex0&&ms.find(y=>y.p==ex0.p)||ms[0];
if(ex0&&tacticsMode){
 const mateExercise=x[0].startsWith("Mate em um");
 const next=ap(S,m);
 const solved=mateExercise?inChk(next)&&!legal(next).length:m.f===ex0.f&&m.t===ex0.t&&m.p===ex0.p;
 if(solved)return step(n+1,m);
 hint=null;sel=-1;tg=[];draw();
 $("tx").textContent=nt(S,m)+" não resolve o desafio. Tente outro lance ou use a dica.";
 return;
}
if(ex0){if(m.f==ex0.f&&m.t==ex0.t&&m.p==ex0.p)return step(n+1);
const t="✗ Esse não é o lance da lição ("+nt(S,m)+"): "+ex(S,m)+"\n\n"+TXB;hint=ex0;sel=-1;tg=[];draw();$("tx").textContent=t;return}
if(L){$("tx").textContent="Lição concluída! Toque em Reiniciar para repetir.";return}
const t=nt(S,m)+": "+ex(S,m),t0=S.t,nn=ap(S,m);nn.t=t0;S=nn;last=m;sel=-1;tg=[];hint=null;draw();$("tx").textContent=t;return}
if(q&&q[0]==S.t){sel=i;tg=legal(S).filter(m=>m.f==i&&!(S.b[m.t]&&S.b[m.t][1]=="K"));if(!L)$("tx").textContent=PW[q[1]][0].toUpperCase()+PW[q[1]].slice(1)+" em "+SQ(i)+": "+tg.length+" casas possíveis (os pontos). Toque em uma para mover."}else{sel=-1;tg=[]}draw()}
$("hn").onclick=()=>{if(!LS||LN>=LS[3].length)return;hint=mv(S,LS[3][LN].split("|")[0]);sel=hint.f;tg=[hint];draw();$("tx").textContent="Dica: "+nt(S,hint)+" (marcado em verde). Toque no ponto para jogar.\n\n"+TXB};

function setTacticsMode(enabled){
 tacticsMode=enabled;
 $("nx").hidden=enabled;
 for(const group of $("ls").children){
  group.hidden=enabled&&group.label!==tacticsGroup;
  group.disabled=group.hidden;
 }
}
$("courseBack").onclick=()=>lrn(0);
$('finishLesson').onclick=()=>{if(!LS||$('finishLesson').disabled)return;completed[LS[0]]=true;try{localStorage.setItem('xadrez-course-v21',JSON.stringify(completed))}catch{};if(studyView==="demos"){
 const next=demoIndices[demoIndices.indexOf(LL.indexOf(LS))+1];
 if(next!==undefined)selectDemonstration(String(next));else courseUI();
 return;
}const lessons=tacticsMode?D.find(([group])=>group===tacticsGroup)[1]:LL;const next=lessons[lessons.indexOf(LS)+1];if(next){$('ls').value=LL.indexOf(next);$('ls').onchange()}else courseUI()};
const backRankStages=[
 {
  title:"1 de 3 · Encontre o mate",
  position:"6k1/5ppp/8/8/8/8/8/4R1K1 w",
  prompt:"As brancas jogam. Observe as casas em volta do rei preto. Quais estão ocupadas pelos próprios peões? Agora procure um xeque que controle a oitava fileira.",
  hints:["O rei só pode escapar para uma casa vizinha. Os peões em f7, g7 e h7 fecham a saída pela sétima fileira.","Leve a torre à oitava fileira pela coluna e."],
  success:"A torre controla f8 e h8. Os peões ocupam f7, g7 e h7, e nenhuma peça preta pode capturar a torre ou bloquear o xeque."
 },
 {
  title:"2 de 3 · Compare duas posições",
  position:"6k1/5pp1/7p/8/8/8/8/4R1K1 w",
  prompt:"Agora o peão de h7 está em h6. Repita o xeque da etapa anterior e observe como as pretas escapam.",
  hints:["Compare a casa h7 com a posição anterior.","Jogue a torre de e1 para e8. Observe o que acontece com o rei."],
  move:"e1e8",
  reply:"g8h7",
  result:"O rei encontrou uma saída",
  success:"As pretas jogaram Rh7. O xeque da torre ainda controla a oitava fileira, mas h7 ficou livre. Antes de anunciar mate, procure casas de fuga, capturas da peça que dá xeque e bloqueios."
 },
 {
  title:"3 de 3 · Aplique a ideia com as pretas",
  position:"r5k1/8/8/8/8/8/5PPP/6K1 b",
  prompt:"As pretas jogam. A torre mudou de lado e o rei a atacar está em g1. Encontre o mate e confira se o rei tem uma saída pela segunda fileira.",
  hints:["Os peões brancos bloqueiam f2, g2 e h2.","Procure um xeque de torre pela primeira fileira."],
  success:"A torre fecha a primeira fileira e os peões brancos bloqueiam a fuga. Você reconheceu o mesmo padrão com as cores invertidas."
 }
];
const academyModules=[
 {
  "id": "defesa",
  "title": "Fundamentos · Defender o rei",
  "takeaway": "Ao sofrer xeque, considere fuga, captura e bloqueio.",
  "stages": [
   {
    "position": "4r1k1/8/8/8/8/8/8/4K3 w",
    "prompt": "Saia do xeque movendo o rei.",
    "moves": [
     "e1d1",
     "e1f1",
     "e1d2",
     "e1f2"
    ],
    "hints": [
     "Uma torre ataca todas as casas livres da coluna e.",
     "Busque uma casa nas colunas d ou f."
    ],
    "success": "A fuga funciona porque a casa de destino também é segura."
   },
   {
    "position": "4r1k1/8/8/8/8/8/8/2B1K3 w",
    "prompt": "Agora use o bispo para defender o rei sem movê-lo.",
    "moves": [
     "c1e3"
    ],
    "hints": [
     "Coloque uma peça entre a torre e o rei.",
     "Siga a diagonal c1–d2–e3."
    ],
    "success": "Be3 bloqueia a coluna. Um xeque de cavalo não pode ser bloqueado."
   }
  ]
 },
 {
  "id": "principios",
  "title": "Princípios · Centro e desenvolvimento",
  "takeaway": "Desenvolva com objetivo: melhore uma peça e faça o adversário responder a uma ameaça.",
  "stages": [
   {
    "position": "@e2e4 e7e5",
    "prompt": "Desenvolva uma peça menor atacando e5.",
    "moves": [
     "g1f3"
    ],
    "hints": [
     "Veja o cavalo de g1.",
     "Em f3, ele alcança e5."
    ],
    "success": "Cf3 desenvolve e pressiona um peão central no mesmo lance."
   },
   {
    "position": "@e2e4 e7e5 g1f3 b8c6 f1c4 f8c5",
    "prompt": "Proteja o rei e coloque a torre perto do centro no mesmo lance.",
    "moves": [
     "e1g1"
    ],
    "hints": [
     "O caminho entre rei e torre está livre.",
     "No roque curto, o rei avança duas casas para a direita."
    ],
    "success": "O rei fica em g1 e a torre entra em f1. Confira sempre as casas atacadas antes de rocar."
   }
  ]
 },
 {
  "id": "garfo",
  "title": "Táticas · Garfos de cavalo",
  "takeaway": "Use a geometria do cavalo para procurar xeques que também ameacem uma peça.",
  "stages": [
   {
    "position": "4k3/7r/8/3N4/8/8/8/4K3 w",
    "prompt": "Ataque o rei e a torre com o mesmo lance de cavalo.",
    "moves": [
     "d5f6"
    ],
    "hints": [
     "Quais casas permitem ao cavalo atacar e8 e h7?",
     "Experimente f6."
    ],
    "success": "Cf6+ ataca e8 e h7. As pretas têm de atender ao xeque primeiro."
   },
   {
    "position": "4k3/8/8/8/3n4/8/7R/4K3 b",
    "prompt": "Agora as pretas jogam. Encontre o garfo contra rei e torre.",
    "moves": [
     "d4f3"
    ],
    "hints": [
     "A casa de chegada precisa atacar e1 e h2.",
     "Experimente f3."
    ],
    "success": "Cf3+ usa o mesmo padrão com as cores invertidas."
   }
  ]
 },
 {
  "id": "centro",
  "title": "Aberturas · Preparar o centro",
  "takeaway": "Vincule os primeiros lances à casa que quer disputar.",
  "stages": [
   {
    "position": "@e2e4 e7e5 g1f3 b8c6 f1c4 f8c5",
    "prompt": "Na Italiana, prepare d4 para poder recapturar de peão após …exd4.",
    "moves": [
     "c2c3"
    ],
    "hints": [
     "Um peão em c3 ou e3 poderia capturar em d4.",
     "O peão da coluna e já está em e4."
    ],
    "success": "c3 prepara d4. As pretas também podem jogar …Cf6 para pressionar e4."
   },
   {
    "position": "@e2e4",
    "prompt": "Jogue de pretas e dispute d4 pelo flanco da dama.",
    "moves": [
     "c7c5"
    ],
    "hints": [
     "Qual peão pode atacar d4 após avançar duas casas?",
     "Olhe o peão de c7."
    ],
    "success": "…c5 inicia a Siciliana e cria uma estrutura assimétrica."
   }
  ]
 },
 {
  "id": "torre",
  "title": "Estratégia · Ativar a torre",
  "takeaway": "Uma coluna aberta ajuda quando dá acesso a um alvo ou a uma casa de entrada.",
  "stages": [
   {
    "position": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w",
    "prompt": "Use a coluna a para invadir e atacar f7 pela lateral.",
    "moves": [
     "a1a7"
    ],
    "hints": [
     "A torre pode subir pela coluna a.",
     "Pare na fileira dos peões pretos."
    ],
    "success": "Ta7 pressiona f7. Avalie se a casa de entrada está segura antes de invadir."
   },
   {
    "position": "6k1/5ppp/8/8/8/P7/5PPP/R5K1 w",
    "prompt": "A coluna a está bloqueada. Leve a torre à coluna aberta mais próxima.",
    "moves": [
     "a1b1"
    ],
    "hints": [
     "Em a2, o peão continuaria no caminho.",
     "A coluna b está livre dos dois lados."
    ],
    "success": "Tb1 prepara a entrada por b7 sem mover o peão de a3."
   }
  ]
 },
 {
  "id": "finais",
  "title": "Finais · O rei escolta o peão",
  "takeaway": "Use o rei para controlar as casas que o peão ainda precisa percorrer.",
  "stages": [
   {
    "position": "4k3/8/4K3/4P3/8/8/8/8 w",
    "prompt": "Libere e6 mantendo a proteção de e6 e e7.",
    "moves": [
     "e6d6",
     "e6f6"
    ],
    "hints": [
     "Não recue o rei.",
     "Mova o rei para o lado, na sexta fileira."
    ],
    "success": "O rei abre a passagem e continua protegendo as próximas duas casas do peão."
   },
   {
    "position": "4k3/4P3/3K4/8/8/8/8/8 b",
    "prompt": "Jogue a única defesa legal das pretas e observe a resposta branca.",
    "moves": [
     "e8f7"
    ],
    "hints": [
     "O rei branco impede a captura em e7.",
     "f7 é a única saída legal."
    ],
    "success": "Rd7 protege a casa de promoção e8. O rei preto terá de mover, e o peão poderá promover.",
    "reply": "d6d7"
   }
  ]
 },
 {
  "id": "calculo",
  "title": "Cálculo · Sacrifício e mate",
  "takeaway": "Calcule a resposta forçada antes de decidir se vale sacrificar material.",
  "stages": [
   {
    "position": "r5k1/5ppp/8/8/8/8/4Q3/4R1K1 w",
    "prompt": "Sacrifique a dama dando xeque para atrair a torre preta.",
    "moves": [
     "e2e8"
    ],
    "hints": [
     "Procure um xeque na oitava fileira.",
     "Depois de De8+ Txe8, olhe a torre branca em e1."
    ],
    "success": "De8+ força …Txe8. A torre preta fica na mesma coluna que a torre branca.",
    "reply": "a8e8"
   },
   {
    "position": "4r1k1/5ppp/8/8/8/8/8/4R1K1 w",
    "prompt": "A torre preta capturou a dama. Termine a combinação.",
    "moves": null,
    "hints": [
     "A torre branca pode capturar a torre preta.",
     "Verifique f7, g7 e h7 antes de chamar de mate."
    ],
    "success": "Txe8# termina a variante. O sacrifício funcionou porque a resposta era forçada."
   }
  ]
 }
];
academyModules.splice(2,0,{id:"mate",title:"Táticas · Mate do corredor",takeaway:"Verifique fuga, captura e bloqueio antes de chamar um lance de mate.",stages:backRankStages});
academyModules.splice(4,0,{
 "id": "linhas",
 "title": "Táticas · Cravada e ataque descoberto",
 "takeaway": "Alinhe as peças em uma linha e verifique o que acontece quando a peça que está no meio sai.",
 "stages": [
  {
   "position": "4k3/4n3/8/8/8/8/8/R5K1 w",
   "prompt": "Crave o cavalo de e7 contra o rei. A torre terá de atacar o cavalo pela mesma coluna do rei.",
   "moves": [
    "a1e1"
   ],
   "hints": [
    "Rei e cavalo ocupam a coluna e.",
    "Leve a torre para e1."
   ],
   "success": "Te1 cria uma cravada absoluta. Se o cavalo sair de e7, deixa o próprio rei em xeque, o que seria ilegal."
  },
  {
   "position": "5k2/4n3/8/8/8/8/8/4R1K1 b",
   "prompt": "O rei preto agora está em f8. Retire o cavalo do ataque e coloque-o em d5.",
   "moves": [
    "e7d5"
   ],
   "hints": [
    "Observe que o rei saiu da coluna e.",
    "d5 é uma casa central ao alcance do cavalo."
   ],
   "success": "…Cd5 é legal porque o rei ficou em f8. A torre ataca o cavalo, mas já não existe uma cravada."
  },
  {
   "position": "4k3/8/8/8/8/8/4B3/4R1K1 w",
   "prompt": "Mova o bispo para que tanto ele quanto a torre deem xeque ao rei preto.",
   "moves": [
    "e2b5",
    "e2h5"
   ],
   "hints": [
    "Ao sair de e2, o bispo abre a coluna da torre.",
    "Procure as diagonais que chegam a e8."
   ],
   "success": "A torre dá xeque pela coluna e e o bispo dá xeque pela diagonal. No xeque duplo, o rei precisa se mover."
  }
 ]
});
const repertoireModules=[
 {
  "id": "italiana-planos",
  "title": "Italiana · Leia a posição",
  "side": "wb",
  "takeaway": "Na Italiana, observe três coisas antes de decidir: o avanço d4 tem apoio? O rei pode rocar? Um ataque ao centro ganha tempo sobre uma peça?",
  "stages": [
    {
      "position": "@e2e4 e7e5 g1f3 b8c6",
      "prompt": "Você quer preparar o roque e apontar uma segunda peça para o campo adversário. Em que diagonal o bispo de f1 passa a mirar o ponto f7?",
      "moves": [
        "f1c4"
      ],
      "hints": [
        "Trace a diagonal que termina em f7. Qual casa dela o bispo já alcança?",
        "Conte o caminho de f1 até c4."
      ],
      "success": "De c4 o bispo olha para f7, defendido apenas pelo rei. Isso dá um alvo para os próximos lances. Capturar agora exigiria mais apoio.",
      "reply": "f8c5",
      "replyNote": "O bispo preto também sai com um alvo: de c5 ele mira f2. Os dois lados já desenvolveram duas peças.",
      "alternatives": {
        "f1b5": "Bb5 é a Espanhola. Em b5 o bispo pressiona o cavalo de c6. Qual diagonal conduz ao alvo desta aula?"
      }
    },
    {
      "position": "@e2e4 e7e5 g1f3 b8c6 f1c4 f8c5",
      "prompt": "As brancas querem jogar d4. Se o peão de e5 capturar lá, qual peão branco poderia estar pronto para recapturar? Prepare esse apoio.",
      "moves": [
        "c2c3"
      ],
      "hints": [
        "Um peão branco em c3 controla d4.",
        "Experimente avançar o peão de c2 uma casa."
      ],
      "success": "c3 prepara uma dupla de peões em e4 e d4. Há um custo: o cavalo de b1 perde a casa c3 por enquanto.",
      "reply": "g8f6",
      "replyNote": "As pretas desenvolvem o cavalo com pressão sobre e4. Agora o momento da ruptura importa.",
      "alternatives": {
        "b1c3": "Cc3 desenvolve uma peça, mas ocupa a casa de que o peão c precisa para apoiar d4."
      }
    },
    {
      "position": "@e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6",
      "prompt": "O cavalo preto acaba de atacar e4. Use o peão apoiado por c3 para atacar o bispo de c5 e disputar o centro.",
      "moves": [
        "d2d4"
      ],
      "hints": [
        "O peão precisa atacar c5 a partir de uma casa central.",
        "Avance o peão de d2 duas casas."
      ],
      "success": "d4 ataca o bispo e o peão de e5 de uma vez. O apoio de c3 faz diferença se as pretas trocarem peões.",
      "reply": "e5d4",
      "replyNote": "Depois de …exd4, olhe para c3: aquele peão pode recapturar em d4 e voltar a atacar o bispo."
    },
    {
      "position": "@e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 d2d3 g8f6 b1c3",
      "prompt": "Agora você joga de pretas. As brancas escolheram d3 e o centro está fechado por enquanto. Aproveite o tempo para proteger o rei e ativar a torre em um só lance.",
      "moves": [
        "e8g8"
      ],
      "hints": [
        "Observe as casas entre o rei e a torre de h8.",
        "Toque no rei em e8 e depois em g8 para fazer o roque."
      ],
      "success": "Com o roque curto, o rei chega a g8, atrás dos seus peões, e a torre entra em f8. Você pode preparar …d5 com o rei mais seguro.",
      "reply": "e1g1",
      "replyNote": "As brancas também rocam. Compare os reis com a posição inicial e observe como as duas torres ficaram mais perto do centro."
    }
  ]
},
 {
  "id": "italiana",
  "title": "Italiana · Construir o centro",
  "side": "w",
  "takeaway": "Na Italiana, ligue o desenvolvimento do bispo ao preparo de d4.",
  "stages": [
   {
    "position": "@e2e4 e7e5 g1f3 b8c6",
    "prompt": "Entre na Italiana desenvolvendo o bispo de f1 com pressão sobre f7.",
    "moves": [
     "f1c4"
    ],
    "hints": [
     "Procure uma diagonal para o bispo que mire f7.",
     "Em c4, o bispo olha para f7."
    ],
    "success": "Bc4 desenvolve com uma ameaça potencial. Bb5 também é jogável, mas leva à Espanhola.",
    "reply": "f8c5",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 e7e5 g1f3 b8c6 f1c4 f8c5",
    "prompt": "Prepare d4 com o peão lateral para poder recapturar após …exd4.",
    "moves": [
     "c2c3"
    ],
    "hints": [
     "O peão da coluna c pode apoiar d4.",
     "Leve o peão de c2 a c3."
    ],
    "success": "c3 apoia d4. Enquanto você prepara o centro, …Cf6 pode pressionar e4.",
    "reply": "g8f6",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6",
    "prompt": "Na linha clássica, execute a ruptura que o peão de c3 preparou.",
    "moves": [
     "d2d4"
    ],
    "hints": [
     "O peão de c3 protege d4.",
     "Avance o peão de d2 duas casas."
    ],
    "success": "d4 desafia e5. Depois de …exd4, a recaptura cxd4 é possível.",
    "reply": "e5d4",
    "result": "Resposta demonstrada no tabuleiro"
   }
  ]
 },
 {
  "id": "espanhol-e-petroff",
  "title": "Espanhola e Petroff · Respostas a 1.e4 e5",
  "side": "wb",
  "takeaway": "Compare como a Espanhola aumenta a pressão sobre c6 e como a Petroff contra-ataca e4.",
  "stages": [
   {
    "position": "@e2e4 e7e5 g1f3 b8c6",
    "prompt": "Com as brancas, entre na Espanhola pressionando o cavalo de c6.",
    "moves": [
     "f1b5"
    ],
    "hints": [
     "O cavalo de c6 defende e5.",
     "Leve o bispo de f1 a b5."
    ],
    "success": "Bb5 desenvolve o bispo e coloca pressão indireta sobre e5. …a6 questiona o bispo.",
    "reply": "a7a6",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 e7e5 g1f3 b8c6 f1b5 a7a6",
    "prompt": "Depois de …a6, preserve o bispo numa casa que mantém a mesma diagonal.",
    "moves": [
     "b5a4"
    ],
    "hints": [
     "Você pode recuar uma casa pela diagonal do bispo.",
     "Jogue Ba4."
    ],
    "success": "Ba4 mantém o bispo ativo. Bxc6 também é jogável e entra na Variante das Trocas.",
    "reply": "g8f6",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 e7e5 g1f3",
    "prompt": "Com as pretas, escolha a Petroff contra-atacando e4 em vez de defender e5.",
    "moves": [
     "g8f6"
    ],
    "hints": [
     "Um cavalo pode ameaçar o peão branco de e4.",
     "Desenvolva com …Cf6."
    ],
    "success": "…Cf6 iguala a pressão sobre os peões centrais. Cxe5 é uma continuação possível. Se ocorrer, …d6 pode desalojar o cavalo."
   }
  ]
 },
 {
  "id": "siciliana-brancas",
  "title": "Siciliana · Aberta e Alapin",
  "side": "w",
  "takeaway": "Contra …c5, compare recapturar em d4 com o cavalo ou com um peão.",
  "stages": [
   {
    "position": "@e2e4 c7c5",
    "prompt": "Comece o caminho da Siciliana Aberta desenvolvendo o cavalo que poderá recapturar em d4.",
    "moves": [
     "g1f3"
    ],
    "hints": [
     "O cavalo pode preparar a recaptura em vez de colocar um peão em c3.",
     "Leve o cavalo de g1 a f3."
    ],
    "success": "Cf3 prepara d4. Após …cxd4, o cavalo pode ocupar d4.",
    "reply": "d7d6",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 c7c5 g1f3 d7d6 d2d4 c5d4",
    "prompt": "Recupere o peão em d4 e centralize uma peça.",
    "moves": [
     "f3d4"
    ],
    "hints": [
     "O cavalo em f3 alcança d4.",
     "Capture com Cxd4."
    ],
    "success": "Cxd4 recupera o material e deixa o cavalo ativo. As pretas podem desenvolver com …Cf6.",
    "reply": "g8f6",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 c7c5",
    "prompt": "Agora escolha a Alapin: prepare d4 para recapturar com um peão, sem desenvolver o cavalo antes.",
    "moves": [
     "c2c3"
    ],
    "hints": [
     "Use o peão da coluna c como apoio.",
     "Jogue c3."
    ],
    "success": "O peão em c3 apoia d4. A Alapin muda a estrutura e as pretas podem reagir imediatamente com …d5.",
    "reply": "d7d5",
    "result": "Resposta demonstrada no tabuleiro"
   }
  ]
 },
 {
  "id": "francesa-caro-brancas",
  "title": "Francesa e Caro-Kann · Variante do Avanço",
  "side": "w",
  "takeaway": "Avançar e5 ganha espaço, mas o adversário pode atacar a base da cadeia em d4.",
  "stages": [
   {
    "position": "@e2e4 e7e6 d2d4 d7d5",
    "prompt": "Escolha a Variante do Avanço da Francesa e feche o centro.",
    "moves": [
     "e4e5"
    ],
    "hints": [
     "O peão de e4 está sob tensão.",
     "Avance de e4 a e5."
    ],
    "success": "e5 ganha espaço, mas a base da cadeia em d4 vira alvo de …c5.",
    "reply": "c7c5",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 e7e6 d2d4 d7d5 e4e5 c7c5",
    "prompt": "Apoie d4 com um peão em resposta a …c5.",
    "moves": [
     "c2c3"
    ],
    "hints": [
     "Procure um peão capaz de recapturar em d4.",
     "Jogue c3."
    ],
    "success": "c3 sustenta d4. Repare que a luta é pela base da cadeia, mesmo que e5 seja o peão mais avançado."
   },
   {
    "position": "@e2e4 c7c6 d2d4 d7d5",
    "prompt": "Jogue a Variante do Avanço da Caro-Kann e observe a saída do bispo preto.",
    "moves": [
     "e4e5"
    ],
    "hints": [
     "Use o mesmo princípio de ganho de espaço da Francesa.",
     "Avance e4 para e5."
    ],
    "success": "Aqui o bispo de c8 pode sair para f5 antes de …e6. Essa é uma diferença importante para a Francesa.",
    "reply": "c8f5",
    "result": "Resposta demonstrada no tabuleiro"
   }
  ]
 },
 {
  "id": "dama-brancas",
  "title": "Gambito da Dama e Londres",
  "side": "w",
  "takeaway": "Compare criar pressão com c4 e desenvolver o bispo antes de fechar a diagonal com e3.",
  "stages": [
   {
    "position": "@d2d4 d7d5",
    "prompt": "Inicie o Gambito da Dama atacando d5 pelo flanco.",
    "moves": [
     "c2c4"
    ],
    "hints": [
     "Um peão lateral pode atacar o peão central de d5.",
     "Avance c2 a c4."
    ],
    "success": "c4 desafia d5. …e6 mantém a tensão e sustenta o peão preto.",
    "reply": "e7e6",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@d2d4 d7d5 c2c4 d5c4",
    "prompt": "No Gambito Aceito, abra a diagonal do bispo para poder recuperar c4.",
    "moves": [
     "e2e3"
    ],
    "hints": [
     "O bispo de f1 precisa de uma diagonal livre.",
     "Avance o peão de e2 só uma casa."
    ],
    "success": "e3 libera f1–c4. Observe se as pretas conseguem sustentar c4 antes de capturá-lo."
   },
   {
    "position": "@d2d4 d7d5",
    "prompt": "Entre no Sistema Londres tirando o bispo de c1 antes de jogar e3.",
    "moves": [
     "c1f4"
    ],
    "hints": [
     "Imagine a diagonal do bispo depois de e3.",
     "Leve o bispo a f4."
    ],
    "success": "Bf4 põe o bispo fora da futura cadeia de peões. Depois você pode reforçar d4 com e3 ou c3, conforme a resposta.",
    "reply": "g8f6",
    "result": "Resposta demonstrada no tabuleiro"
   }
  ]
 },
 {
  "id": "escandinava-brancas",
  "title": "Escandinava · Ganhar tempo sobre a dama",
  "side": "w",
  "takeaway": "Quando uma dama sai cedo, procure desenvolver com ataque, preservando o centro.",
  "stages": [
   {
    "position": "@e2e4 d7d5",
    "prompt": "Capture o peão avançado e observe a recaptura de dama.",
    "moves": [
     "e4d5"
    ],
    "hints": [
     "O peão de e4 captura na diagonal.",
     "Jogue exd5."
    ],
    "success": "exd5 remove a pressão imediata sobre e4. Após …Dxd5, a dama ficará exposta ao desenvolvimento do cavalo.",
    "reply": "d8d5",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 d7d5 e4d5 d8d5",
    "prompt": "Desenvolva uma peça com ataque à dama em d5.",
    "moves": [
     "b1c3"
    ],
    "hints": [
     "Um cavalo em c3 alcança d5.",
     "Jogue Cc3."
    ],
    "success": "Cc3 ataca a dama, que precisa responder à ameaça. Você desenvolveu sem dar às pretas tempo livre para desenvolver.",
    "reply": "d5a5",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 d7d5 e4d5 d8d5 b1c3 d5a5",
    "prompt": "Com a dama longe do centro, ocupe d4 e abra caminho para o bispo de c1.",
    "moves": [
     "d2d4"
    ],
    "hints": [
     "O peão de d2 pode avançar duas casas.",
     "Jogue d4."
    ],
    "success": "d4 ganha presença central. Depois, desenvolva os bispos e avalie quando rocar."
   }
  ]
 },
 {
  "id": "e4-pretas",
  "title": "Contra 1.e4 · Francesa, Caro-Kann e Escandinava",
  "side": "b",
  "takeaway": "Cada defesa disputa o centro de um jeito. Compare o tempo de …d5 e a saída do bispo de c8.",
  "stages": [
   {
    "position": "@e2e4",
    "prompt": "Comece a Francesa e prepare …d5 com o peão de e.",
    "moves": [
     "e7e6"
    ],
    "hints": [
     "Você quer sustentar o futuro peão em d5.",
     "Jogue …e6."
    ],
    "success": "…e6 prepara …d5. A mesma estrutura pode restringir o bispo de c8.",
    "reply": "d2d4",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 c7c6 d2d4 d7d5 e4e5",
    "prompt": "Na Caro-Kann, desenvolva o bispo de c8 para a casa de onde ele mira c2.",
    "moves": [
     "c8f5"
    ],
    "hints": [
     "A diagonal c8–f5 está livre.",
     "Coloque o bispo em f5."
    ],
    "success": "…Bf5 tira o bispo antes de …e6. Em f5 ele mira c2 pela diagonal f5–e4–d3–c2."
   },
   {
    "position": "@e2e4",
    "prompt": "Escolha a Escandinava e confronte o peão de e4 imediatamente.",
    "moves": [
     "d7d5"
    ],
    "hints": [
     "Desta vez, não prepare d5 com outro peão.",
     "Avance d7 a d5."
    ],
    "success": "…d5 ataca e4 no primeiro lance. Depois de exd5, recapturar de dama permite Cc3 com tempo.",
    "reply": "e4d5",
    "result": "Resposta demonstrada no tabuleiro"
   }
  ]
 },
 {
  "id": "siciliana-pretas",
  "title": "Contra 1.e4 · Siciliana e Najdorf",
  "side": "b",
  "takeaway": "Na Siciliana, desafie d4 pelo flanco e desenvolva prestando atenção a e4 e à casa b5.",
  "stages": [
   {
    "position": "@e2e4",
    "prompt": "Comece a Siciliana atacando d4 pelo flanco.",
    "moves": [
     "c7c5"
    ],
    "hints": [
     "Evite espelhar o peão em e4.",
     "Jogue …c5."
    ],
    "success": "…c5 controla d4 e cria uma estrutura assimétrica.",
    "reply": "g1f3",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 c7c5 g1f3 d7d6 d2d4",
    "prompt": "Capture o peão central branco com o peão da coluna c.",
    "moves": [
     "c5d4"
    ],
    "hints": [
     "O peão de c5 ataca d4.",
     "Jogue …cxd4."
    ],
    "success": "A troca abre a coluna c para as pretas e deixa um peão central a menos para as brancas.",
    "reply": "f3d4",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3",
    "prompt": "Jogue o lance que caracteriza a Najdorf e controla b5.",
    "moves": [
     "a7a6"
    ],
    "hints": [
     "Observe os saltos do cavalo branco e para onde o peão de a pode avançar.",
     "Leve o peão de a7 a a6."
    ],
    "success": "…a6 controla b5 e prepara a possibilidade de …b5. As brancas ainda têm várias escolhas de desenvolvimento."
   }
  ]
 },
 {
  "id": "d4-pretas",
  "title": "Contra 1.d4 · Eslava, Recusado e Nimzo-Índia",
  "side": "b",
  "takeaway": "Escolha uma estrutura e compare o que cada uma permite ao bispo de c8.",
  "stages": [
   {
    "position": "@d2d4 d7d5 c2c4",
    "prompt": "Entre na Eslava, sustentando d5 com o peão de c e mantendo livre a diagonal do bispo de c8.",
    "moves": [
     "c7c6"
    ],
    "hints": [
     "O peão de c7 pode proteger d5 da casa c6.",
     "Jogue …c6."
    ],
    "success": "…c6 sustenta d5 e deixa o bispo de c8 livre para sair por f5."
   },
   {
    "position": "@d2d4 d7d5 c2c4",
    "prompt": "Agora entre no Gambito da Dama Recusado sustentando d5 com o peão de e.",
    "moves": [
     "e7e6"
    ],
    "hints": [
     "O peão de e7 pode proteger d5 da casa e6.",
     "Jogue …e6."
    ],
    "success": "…e6 defende d5, mas o bispo de c8 fica atrás da cadeia. …c5 pode desafiar o centro mais tarde."
   },
   {
    "position": "@d2d4 g8f6 c2c4 e7e6 b1c3",
    "prompt": "Entre na Nimzo-Índia com o bispo de f8 pressionando o cavalo de c3.",
    "moves": [
     "f8b4"
    ],
    "hints": [
     "Em uma diagonal, o bispo pode atacar c3 através de b4.",
     "Jogue …Bb4."
    ],
    "success": "…Bb4 crava o cavalo em c3 contra o rei. O cavalo fica limitado na disputa por e4."
   }
  ]
 },
 {
  "id": "flancos",
  "title": "Inglesa, Réti e Índia do Rei",
  "side": "wb",
  "takeaway": "É possível disputar o centro com as peças e com peões de flanco. Confira quais casas você controla antes de avançar.",
  "stages": [
   {
    "position": "@c2c4 e7e5",
    "prompt": "Na Inglesa, desenvolva o cavalo de b1 para disputar d5.",
    "moves": [
     "b1c3"
    ],
    "hints": [
     "O cavalo em c3 alcança d5.",
     "Jogue Cc3."
    ],
    "success": "Cc3 apoia o controle de d5 que c4 começou. O centro pode continuar flexível.",
    "reply": "g8f6",
    "result": "Resposta demonstrada no tabuleiro"
   },
   {
    "position": "@g1f3 d7d5",
    "prompt": "Na Réti, desafie o peão preto de d5 com seu peão de c.",
    "moves": [
     "c2c4"
    ],
    "hints": [
     "c4 ataca d5 pela diagonal.",
     "Avance duas casas de c2 a c4."
    ],
    "success": "c4 pressiona d5 sem ocupar d4. Esta é uma maneira de disputar o centro pelos flancos."
   },
   {
    "position": "@d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4",
    "prompt": "Jogue de pretas. Na Índia do Rei, apronte o centro para …e5 com seu peão de d.",
    "moves": [
     "d7d6"
    ],
    "hints": [
     "De d6, o peão de d pode apoiar e5.",
     "Jogue …d6."
    ],
    "success": "…d6 prepara …e5. Compare com …d5, ruptura característica da Grünfeld em posições apropriadas."
   }
  ]
 }
];
academyModules.push(...repertoireModules);
let academyModule=academyModules[0],openingActive=false;
let academyCompleted={};
try{academyCompleted=JSON.parse(localStorage.getItem("xadrez-academia-30")||"{}")||{}}catch{}
function refreshTrack(){
 const select=$("academyTrack");
 select.replaceChildren();
 const groups=[
  ["Trilha de aprendizado",academyModules.filter(module=>!module.side)],
  ["Aberturas · Brancas",repertoireModules.filter(module=>module.side==="w")],
  ["Aberturas · Pretas",repertoireModules.filter(module=>module.side==="b")],
  ["Aberturas · Ambos os lados",repertoireModules.filter(module=>module.side==="wb")]
 ];
 for(const [label,modules] of groups){
  const group=document.createElement("optgroup");
  group.label=label;
  for(const module of modules){
   const option=document.createElement("option");
   option.value=module.id;
   option.textContent=module.title+(academyCompleted[module.id]?" ✓":"");
   group.appendChild(option);
  }
  select.appendChild(group);
 }
 select.value=academyModule.id;
}
function fromUci(position,uci){return mv(position,uci.slice(0,4)+uci.slice(4).toUpperCase())}
function fromLine(line,notation=[]){
 let position=fen(DF);
 for(const [i,uci] of line.split(" ").filter(Boolean).entries()){
  const move=fromUci(position,uci);
  if(!move)throw Error("Lance inválido na abertura: "+uci);
  notation.push((i%2?"":Math.floor(i/2)+1+". ")+nt(position,move));
  position=ap(position,move);
 }
 return position;
}
let guidedActive=false,guidedStage=0,guidedHintIndex=0,guidedSolved=false;

function showGuidedPanel(enabled){
 $("guidedLesson").hidden=!enabled;
 $("standardLessons").hidden=enabled||openingActive||inPieceLesson();
 $("ls").hidden=studyView==="demos";
 $("academyTopic").hidden=!enabled;
 $("openingLesson").hidden=!openingActive;
 $("guidedToggle").setAttribute("aria-pressed",String(enabled));
 $("demosToggle").setAttribute("aria-pressed",String(studyView==="demos"));
 $("openingToggle").setAttribute("aria-pressed",String(openingActive));
}
let missedStages=new Set(), reviewQueue=null, pendingReply=null;
function startGuidedLesson(){
 missedStages.clear();
 reviewQueue=null;
 openGuidedStage(0);
}
function openGuidedStage(index){
 pendingReply=null;
 $("guidedReview").hidden=true;
 guidedStage=index;
 guidedHintIndex=0;
 guidedSolved=false;
 const stage=academyModule.stages[index];
 stopCoach();
 const notation=[];
 S=stage.position.startsWith("@")?fromLine(stage.position.slice(1),notation):fen(stage.position);
 flip=!!academyModule.side&&S.t==="b";
 $("guidedLine").hidden=!academyModule.side;
 $("guidedLine").textContent=academyModule.side?(S.t==="w"?"Você joga de brancas":"Você joga de pretas")+(notation.length?" · "+notation.join(" "):""):"";
 coachPosition=S;coachAttempt=null;
 $("coach").disabled=false;
 $("coachFeedback").textContent="";
 last=null;sel=-1;tg=[];hint=null;
 $("guidedTitle").textContent=academyModule.title+" · Etapa "+(index+1)+"/"+academyModule.stages.length;
 $("guidedPrompt").textContent=stage.prompt;
 $("guidedFeedback").textContent="";
 $("guidedHint").disabled=false;
 $("guidedNext").disabled=true;
 $("guidedNext").textContent=index+1===academyModule.stages.length?"Concluir aula":"Próxima etapa";
 $("st").textContent=S.t==="w"?"Brancas jogam":"Pretas jogam";
 draw();
}
function guidedClick(square){
 if(guidedSolved)return;
 const stage=academyModule.stages[guidedStage];
 const move=tg.find(candidate=>candidate.t===square);
 if(!move){
  sel=S.b[square]?.[0]===S.t?square:-1;
  tg=sel<0?[]:legal(S).filter(candidate=>candidate.f===sel);
  draw();
  return;
 }
 stopCoach();
 coachAttempt=move;
 $("coach").disabled=false;
 $("coachFeedback").textContent="";
 const next=ap(S,move);
 const check=inChk(next);
 const replies=legal(next);
 const targets=stage.moves??(stage.move?[stage.move]:null);
 const solved=targets?targets.some(uci=>sameMove(move,fromUci(S,uci))):check&&!replies.length;
 sel=-1;tg=[];
 if(!solved){
  const escape=replies.find(reply=>next.b[reply.f]?.[1]==="K");
  if(academyModule.side)missedStages.add(guidedStage);
  const alternative=stage.alternatives?.[SQ(move.f)+SQ(move.t)];
  const feedback=alternative??(targets?nt(S,move)+". "+ex(S,move,true)+" Volte ao objetivo: "+stage.hints[0]:!check?"Esse lance não dá xeque. Procure uma casa de onde a torre ataque o rei.":escape?"É xeque, mas o rei pode escapar para "+SQ(escape.t)+".":"É xeque, mas as peças podem responder com "+nt(next,replies[0])+".");
  $("guidedFeedback").textContent=feedback;
  draw();
  return;
 }
 S=next;last=move;
 if(stage.reply && academyModule.side){
  pendingReply=stage.reply;
 }else if(stage.reply){
  last=mv(S,stage.reply);
  S=ap(S,last);
 }
 guidedSolved=true;
 $("guidedFeedback").textContent=stage.success;
 $("guidedHint").disabled=true;
 $("guidedNext").disabled=false;
 if(pendingReply)$("guidedNext").textContent="Ver resposta das "+(S.t==="w"?"brancas":"pretas");
 $("st").textContent=pendingReply?"Seu lance · "+nt(coachPosition,move):stage.result??(stage.reply?"Veja a resposta no tabuleiro":check&&!replies.length?"Xeque-mate":"Objetivo alcançado");
 draw();
}
$("guidedToggle").onclick=()=>{
 if(studyView==="demos"){setStudyView("lessons");return}
 if(guidedActive)return;
 setTacticsMode(false);
 openingActive=false;
 guidedActive=true;
 showGuidedPanel(true);
 startGuidedLesson();
};
$("guidedHint").onclick=()=>{
 if(academyModule.side)missedStages.add(guidedStage);
 const hints=academyModule.stages[guidedStage].hints;
 $("guidedFeedback").textContent=hints[guidedHintIndex];
 guidedHintIndex=Math.min(guidedHintIndex+1,hints.length-1);
};
$("guidedNext").onclick=()=>{
 if(!guidedSolved)return;
 if(pendingReply){
  const stage=academyModule.stages[guidedStage];
  const reply=fromUci(S,pendingReply);
  const label=nt(S,reply);
  S=ap(S,reply);last=reply;pendingReply=null;
  $("guidedFeedback").textContent=stage.replyNote??("Resposta: "+label+". "+stage.success);
  $("st").textContent="Resposta · "+label;
  $("guidedNext").textContent=reviewQueue?(reviewQueue.length?"Próximo desafio":"Concluir revisão"):guidedStage+1===academyModule.stages.length?"Concluir aula":"Próxima etapa";
  draw();return;
 }
 if(reviewQueue?.length){openGuidedStage(reviewQueue.shift());return}
 if(!reviewQueue && guidedStage+1<academyModule.stages.length){openGuidedStage(guidedStage+1);return}
 academyCompleted[academyModule.id]=true;
 try{localStorage.setItem("xadrez-academia-30",JSON.stringify(academyCompleted))}catch{}
 refreshTrack();
 $("guidedFeedback").textContent=(reviewQueue?"Revisão concluída. ":"Aula concluída. ")+academyModule.takeaway;
 $("guidedReview").hidden=missedStages.size===0;
 $("guidedReview").textContent="Refazer desafios com erro ou dica ("+missedStages.size+")";
 $("guidedNext").disabled=true;
};
$("guidedReview").onclick=()=>{
 reviewQueue=[...missedStages].sort((a,b)=>a-b);
 missedStages.clear();
 if(reviewQueue.length)openGuidedStage(reviewQueue.shift());
};
$("openingClass").onclick=()=>setStudyView("lessons","italiana-planos");
$("academyTrack").onchange=()=>{
 academyModule=academyModules.find(module=>module.id===$("academyTrack").value);
 if(guidedActive)startGuidedLesson();
};

let coachController=null,coachPosition=null,coachAttempt=null;
function stopCoach(){
 coachController?.abort();
 coachController=null;
}
function coachScore(line){
 if(line.mate===null)return (line.score/100).toFixed(2);
 return line.mate<0?"sofre mate em "+Math.abs(line.mate):"dá mate em "+line.mate;
}
$("coach").onclick=async()=>{
 stopCoach();
 const controller=new AbortController();
 coachController=controller;
 const position=coachPosition,attempt=coachAttempt;
 $("coach").disabled=true;
 $("coachFeedback").textContent="Stockfish está calculando…";
 let engine;
 try{
  engine=window.createReviewEngine(controller.signal);
  await engine.ready();
  const [candidate]=await engine.evaluate(position);
  const move=fromUci(position,candidate.uci);
  let comparison="";
  if(attempt&&!sameMove(move,attempt)){
   const uci=SQ(attempt.f)+SQ(attempt.t)+(attempt.p||"").toLowerCase();
   const [played]=await engine.evaluate(position,uci);
   comparison=" Seu lance: "+nt(position,attempt)+" ("+coachScore(played)+"). "+ex(position,attempt,true);
  }
  if(controller.signal.aborted)return;
  $("coachFeedback").textContent="Stockfish sugere "+nt(position,move)+" ("+coachScore(candidate)+", para o lado a jogar). "+ex(position,move,true)+comparison+" Compare esses lances com o objetivo da etapa.";
 }catch{
  if(!controller.signal.aborted)$("coachFeedback").textContent="Stockfish indisponível. As dicas da aula continuam disponíveis.";
 }finally{
  engine?.close();
  if(coachController===controller){coachController=null;$("coach").disabled=false}
 }
};

const openingBook={
 "": {
  "title": "Posição inicial",
  "plan": "Compare ocupar o centro com o peão do rei ou da dama.",
  "choices": [
   "e2e4",
   "d2d4",
   "c2c4",
   "g1f3"
  ]
 },
 "e2e4": {
  "title": "Peão do rei",
  "plan": "e4 abre caminho para bispo e dama. As pretas podem ocupar e5, atacar d4 pelo flanco ou preparar …d5.",
  "choices": [
   "e7e5",
   "c7c5",
   "e7e6",
   "c7c6",
   "d7d5"
  ]
 },
 "e2e4 e7e5": {
  "title": "Jogo aberto",
  "plan": "Desenvolva atacando e5 e compare as respostas pretas.",
  "choices": [
   "g1f3"
  ]
 },
 "e2e4 e7e5 g1f3": {
  "title": "Pressão em e5",
  "plan": "…Cc6 defende e5. …Cf6 ataca e4 em troca.",
  "choices": [
   "b8c6",
   "g8f6"
  ]
 },
 "e2e4 e7e5 g1f3 g8f6": {
  "title": "Petroff",
  "plan": "As pretas contra-atacam e4. Confira os dois peões centrais antes de capturar.",
  "choices": []
 },
 "e2e4 e7e5 g1f3 b8c6": {
  "title": "Italiana ou Espanhola",
  "plan": "Bc4 mira f7. Bb5 pressiona o cavalo que sustenta e5.",
  "choices": [
   "f1c4",
   "f1b5"
  ]
 },
 "e2e4 e7e5 g1f3 b8c6 f1c4": {
  "title": "Italiana",
  "plan": "Compare …Bc5, que mira f2, com …Cf6, que ataca e4.",
  "choices": [
   "f8c5",
   "g8f6"
  ]
 },
 "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5": {
  "title": "Italiana clássica",
  "plan": "c3 prepara d4 com apoio. Se as pretas capturarem em d4, o peão de c3 pode recapturar.",
  "choices": [
   "c2c3"
  ]
 },
 "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3": {
  "title": "Plano de ruptura",
  "plan": "As pretas podem jogar …Cf6 e pressionar e4. Antes de avançar d4, confira o centro e a segurança do rei.",
  "choices": [
   "g8f6"
  ]
 },
 "e2e4 e7e5 g1f3 b8c6 f1c4 g8f6": {
  "title": "Dois Cavalos",
  "plan": "As pretas pressionam e4 sem atrasar o desenvolvimento.",
  "choices": []
 },
 "e2e4 e7e5 g1f3 b8c6 f1b5": {
  "title": "Espanhola",
  "plan": "O bispo pressiona c6. Roque e d4 são planos comuns, conforme a resposta preta.",
  "choices": [
   "a7a6"
  ]
 },
 "e2e4 c7c5": {
  "title": "Siciliana",
  "plan": "…c5 disputa d4. Compare a preparação com cavalo e a preparação apoiada por peão.",
  "choices": [
   "g1f3",
   "c2c3"
  ]
 },
 "e2e4 c7c5 g1f3": {
  "title": "Siciliana · preparação da variante aberta",
  "plan": "Após d4 e …cxd4, o cavalo pode recuperar o peão em d4.",
  "choices": [
   "d7d6"
  ]
 },
 "e2e4 c7c5 c2c3": {
  "title": "Siciliana Alapin",
  "plan": "c3 apoia d4. As pretas podem reagir com …d5 ou …Cf6.",
  "choices": [
   "d7d5",
   "g8f6"
  ]
 },
 "e2e4 e7e6": {
  "title": "Francesa",
  "plan": "…e6 prepara …d5. O bispo de c8 pode ficar atrás da corrente de peões.",
  "choices": [
   "d2d4"
  ]
 },
 "e2e4 e7e6 d2d4": {
  "title": "Centro da Francesa",
  "plan": "As pretas desafiam e4 jogando …d5.",
  "choices": [
   "d7d5"
  ]
 },
 "e2e4 e7e6 d2d4 d7d5": {
  "title": "Francesa · tensão central",
  "plan": "e5 fecha o centro. exd5 muda a estrutura. Quando o centro fecha, …c5 pressiona d4.",
  "choices": [
   "e4e5",
   "e4d5"
  ]
 },
 "e2e4 c7c6": {
  "title": "Caro-Kann",
  "plan": "…c6 prepara …d5 e mantém livre a diagonal do bispo de c8.",
  "choices": [
   "d2d4"
  ]
 },
 "e2e4 c7c6 d2d4": {
  "title": "Centro da Caro-Kann",
  "plan": "…d5 força as brancas a decidir como tratar o peão de e4.",
  "choices": [
   "d7d5"
  ]
 },
 "e2e4 c7c6 d2d4 d7d5": {
  "title": "Caro-Kann · disputa de e4",
  "plan": "Compare a casa c8 com a Francesa. Aqui o bispo pode sair antes de …e6.",
  "choices": [
   "e4e5",
   "b1c3"
  ]
 },
 "d2d4": {
  "title": "Peão da dama",
  "plan": "d4 ocupa o centro e controla e5. Compare …d5, que ocupa, e …Cf6, que controla e4.",
  "choices": [
   "d7d5",
   "g8f6"
  ]
 },
 "d2d4 d7d5": {
  "title": "Pressão no centro",
  "plan": "c4 desafia d5. Bf4 desenvolve o bispo antes de fechar a diagonal com e3.",
  "choices": [
   "c2c4",
   "c1f4"
  ]
 },
 "d2d4 d7d5 c2c4": {
  "title": "Gambito da Dama",
  "plan": "Compare aceitar com …dxc4 e sustentar d5 com …e6 ou …c6.",
  "choices": [
   "d5c4",
   "e7e6",
   "c7c6"
  ]
 },
 "d2d4 d7d5 c2c4 d5c4": {
  "title": "Gambito da Dama Aceito",
  "plan": "As brancas podem recuperar c4 após e3. As pretas cedem presença no centro ao aceitar.",
  "choices": [
   "e2e3"
  ]
 },
 "d2d4 d7d5 c2c4 e7e6": {
  "title": "Gambito da Dama Recusado",
  "plan": "…e6 sustenta d5 e restringe o bispo de c8. …c5 é uma ruptura típica.",
  "choices": []
 },
 "d2d4 d7d5 c2c4 c7c6": {
  "title": "Defesa Eslava",
  "plan": "…c6 sustenta d5 e mantém livre a diagonal do bispo de c8.",
  "choices": []
 },
 "d2d4 d7d5 c1f4": {
  "title": "Sistema Londres",
  "plan": "O bispo sai antes de e3. c3 pode defender d4, mas fique atento à pressão em b2.",
  "choices": [
   "g8f6"
  ]
 },
 "d2d4 g8f6": {
  "title": "Defesas Índias",
  "plan": "As pretas controlam e4 pelo cavalo. As brancas podem ocupar mais espaço com c4.",
  "choices": [
   "c2c4"
  ]
 },
 "d2d4 g8f6 c2c4": {
  "title": "Estruturas índias",
  "plan": "…g6 prepara o fianqueto. …e6 permite disputar d5 ou cravar um futuro cavalo em c3.",
  "choices": [
   "g7g6",
   "e7e6"
  ]
 },
 "d2d4 g8f6 c2c4 g7g6": {
  "title": "Fianqueto de rei",
  "plan": "Após Cc3 Bg7 e e4, …d6 tende à Índia do Rei e …d5 à Grünfeld.",
  "choices": [
   "b1c3"
  ]
 },
 "d2d4 g8f6 c2c4 e7e6": {
  "title": "Estruturas de …e6",
  "plan": "Após Cc3, …Bb4 inicia a Nimzo-Índia. …d5 permite transposições.",
  "choices": [
   "b1c3"
  ]
 },
 "c2c4": {
  "title": "Abertura Inglesa",
  "plan": "Em c4, o peão controla d5. As pretas podem ocupar o centro com …e5 ou copiar com …c5.",
  "choices": [
   "e7e5",
   "c7c5"
  ]
 },
 "c2c4 e7e5": {
  "title": "Inglesa · Siciliana invertida",
  "plan": "As pretas ocupam e5. As brancas podem somar a pressão de Cc3 à do peão em c4.",
  "choices": [
   "b1c3"
  ]
 },
 "c2c4 e7e5 b1c3": {
  "title": "Inglesa · Desenvolvimento",
  "plan": "Cc3 controla d5. As pretas podem desenvolver …Cf6 e esperar para definir os peões.",
  "choices": []
 },
 "c2c4 c7c5": {
  "title": "Inglesa Simétrica",
  "plan": "Os peões se espelham e disputam d5 e d4. Desenvolva e veja quem consegue romper primeiro.",
  "choices": [
   "g1f3"
  ]
 },
 "c2c4 c7c5 g1f3": {
  "title": "Inglesa Simétrica · Cavalo em f3",
  "plan": "Cf3 desenvolve e apoia d4. O próximo avanço depende da reação das pretas.",
  "choices": []
 },
 "g1f3": {
  "title": "Abertura Réti",
  "plan": "Cf3 controla e5 e deixa seus peões centrais livres. Compare como responder a …d5.",
  "choices": [
   "d7d5"
  ]
 },
 "g1f3 d7d5": {
  "title": "Réti · Resposta a …d5",
  "plan": "Você pode desafiar d5 com c4 ou construir uma posição de fianqueto com g3.",
  "choices": [
   "c2c4",
   "g2g3"
  ]
 },
 "g1f3 d7d5 c2c4": {
  "title": "Réti · Pressão em d5",
  "plan": "c4 ataca d5. As pretas podem avançar o peão a d4, mantê-lo ou capturar em c4.",
  "choices": []
 },
 "g1f3 d7d5 g2g3": {
  "title": "Fianqueto de rei",
  "plan": "g3 prepara Bg2. O bispo pressiona o centro à distância e o rei pode rocar cedo.",
  "choices": []
 },
 "e2e4 d7d5": {
  "title": "Defesa Escandinava",
  "plan": "…d5 confronta e4 imediatamente. Depois de exd5, observe a escolha de recaptura.",
  "choices": [
   "e4d5"
  ]
 },
 "e2e4 d7d5 e4d5": {
  "title": "Escandinava · Após exd5",
  "plan": "…Dxd5 recupera o peão já. …Cf6 desenvolve primeiro e pode buscar o peão depois.",
  "choices": [
   "d8d5",
   "g8f6"
  ]
 },
 "e2e4 d7d5 e4d5 d8d5": {
  "title": "Escandinava com …Dxd5",
  "plan": "As brancas podem ganhar um tempo desenvolvendo Cc3 com ataque à dama.",
  "choices": [
   "b1c3"
  ]
 },
 "e2e4 d7d5 e4d5 g8f6": {
  "title": "Escandinava com …Cf6",
  "plan": "As pretas priorizam o desenvolvimento e pressionam d5 sem expor a dama.",
  "choices": []
 },
 "e2e4 e7e5 g1f3 b8c6 f1b5 a7a6": {
  "title": "Espanhola · Defesa Morphy",
  "plan": "…a6 pergunta ao bispo se vai recuar ou trocar pelo cavalo.",
  "choices": [
   "b5a4",
   "b5c6"
  ]
 },
 "e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4": {
  "title": "Espanhola · Bispo preservado",
  "plan": "Ba4 mantém o bispo na diagonal e deixa as brancas prontas para rocar após …Cf6.",
  "choices": []
 },
 "e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6": {
  "title": "Espanhola · Variante das Trocas",
  "plan": "Bxc6 troca o bispo pelo cavalo. Após …dxc6, as pretas aceitam peões dobrados e conservam o par de bispos.",
  "choices": []
 },
 "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6": {
  "title": "Italiana · Pressão sobre e4",
  "plan": "Apesar da ameaça a e4, as brancas podem jogar d4 para ocupar o centro com apoio de c3.",
  "choices": [
   "d2d4"
  ]
 },
 "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4": {
  "title": "Italiana · Ruptura em d4",
  "plan": "d4 desafia e5 e ataca o bispo de c5. Se …exd4, o peão de c3 pode recapturar.",
  "choices": []
 },
 "e2e4 c7c5 g1f3 d7d6": {
  "title": "Siciliana · Estrutura com …d6",
  "plan": "…d6 controla e5. As brancas podem escolher d4 para abrir o centro.",
  "choices": [
   "d2d4"
  ]
 },
 "e2e4 c7c5 g1f3 d7d6 d2d4": {
  "title": "Siciliana Aberta · Ruptura",
  "plan": "O peão branco de d4 desafia c5. A troca abre a coluna c para as pretas.",
  "choices": [
   "c5d4"
  ]
 },
 "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4": {
  "title": "Siciliana Aberta · Captura",
  "plan": "As pretas trocam o peão de flanco pelo peão central de d4. O cavalo branco pode recapturar.",
  "choices": [
   "f3d4"
  ]
 },
 "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4": {
  "title": "Siciliana Aberta · Centralização",
  "plan": "Cxd4 centraliza o cavalo branco. …Cf6 desenvolve e pressiona e4.",
  "choices": [
   "g8f6"
  ]
 },
 "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6": {
  "title": "Siciliana Aberta · Pressão em e4",
  "plan": "O cavalo preto pressiona e4. Cc3 defende o peão e desenvolve.",
  "choices": [
   "b1c3"
  ]
 },
 "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3": {
  "title": "Siciliana · Escolha da variante",
  "plan": "As pretas podem dar início à Najdorf com …a6 ou ao Dragão com …g6.",
  "choices": [
   "a7a6",
   "g7g6"
  ]
 },
 "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6": {
  "title": "Siciliana Najdorf",
  "plan": "…a6 controla b5 e deixa aberta a possibilidade de …b5.",
  "choices": []
 },
 "e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 g7g6": {
  "title": "Siciliana Dragão",
  "plan": "…g6 prepara …Bg7 e pressiona a grande diagonal.",
  "choices": []
 },
 "e2e4 c7c5 c2c3 d7d5": {
  "title": "Alapin · Contra-ataque imediato",
  "plan": "…d5 desafia e4 antes de as brancas montarem o centro com d4.",
  "choices": []
 },
 "e2e4 c7c5 c2c3 g8f6": {
  "title": "Alapin · Cavalo ataca e4",
  "plan": "…Cf6 pressiona o peão. e5 pode ganhar espaço atacando o cavalo.",
  "choices": []
 },
 "e2e4 e7e6 d2d4 d7d5 e4e5": {
  "title": "Francesa · Avanço",
  "plan": "e5 ganha espaço. …c5 contra-ataca a base branca em d4.",
  "choices": [
   "c7c5"
  ]
 },
 "e2e4 e7e6 d2d4 d7d5 e4e5 c7c5": {
  "title": "Francesa · Ruptura em c5",
  "plan": "…c5 força as brancas a decidir como sustentar d4. c3 é uma resposta típica.",
  "choices": []
 },
 "e2e4 e7e6 d2d4 d7d5 e4d5": {
  "title": "Francesa · Troca",
  "plan": "A troca dá às pretas a recaptura com o peão de e6 e pode levar a uma estrutura simétrica.",
  "choices": []
 },
 "e2e4 c7c6 d2d4 d7d5 e4e5": {
  "title": "Caro-Kann · Avanço",
  "plan": "e5 fecha o centro. O bispo de c8 ainda tem a diagonal para f5.",
  "choices": [
   "c8f5"
  ]
 },
 "e2e4 c7c6 d2d4 d7d5 e4e5 c8f5": {
  "title": "Caro-Kann · Bispo fora da cadeia",
  "plan": "…Bf5 ativa o bispo antes de …e6. Compare com o bispo da Francesa.",
  "choices": []
 },
 "e2e4 c7c6 d2d4 d7d5 b1c3": {
  "title": "Caro-Kann · Desenvolvimento com Cc3",
  "plan": "Cc3 defende e4. Após …dxe4, o cavalo pode recapturar.",
  "choices": []
 },
 "d2d4 d7d5 c2c4 d5c4 e2e3": {
  "title": "Gambito Aceito · Preparar a recaptura",
  "plan": "e3 permite ao bispo de f1 mirar c4. Confira se as pretas conseguem sustentar o peão.",
  "choices": []
 },
 "d2d4 d7d5 c1f4 g8f6": {
  "title": "Londres · Desenvolvimento preto",
  "plan": "…Cf6 controla e4. As brancas podem consolidar com e3 e escolher a casa do cavalo.",
  "choices": []
 },
 "d2d4 g8f6 c2c4 e7e6 b1c3": {
  "title": "Índias · Cavalo em c3",
  "plan": "Cc3 apoia e4. Compare a cravada …Bb4 com a ocupação do centro por …d5.",
  "choices": [
   "f8b4",
   "d7d5"
  ]
 },
 "d2d4 g8f6 c2c4 e7e6 b1c3 f8b4": {
  "title": "Defesa Nimzo-Índia",
  "plan": "…Bb4 crava o cavalo de c3 e disputa indiretamente a casa e4.",
  "choices": []
 },
 "d2d4 g8f6 c2c4 e7e6 b1c3 d7d5": {
  "title": "Transposição ao Gambito Recusado",
  "plan": "…d5 reforça o centro. A mesma posição pode surgir pela ordem de lances do Gambito da Dama.",
  "choices": []
 },
 "d2d4 g8f6 c2c4 g7g6 b1c3": {
  "title": "Fianqueto · Escolha das pretas",
  "plan": "…Bg7 segue o fianqueto. …d5 entra na Grünfeld e desafia o centro de imediato.",
  "choices": [
   "d7d5",
   "f8g7"
  ]
 },
 "d2d4 g8f6 c2c4 g7g6 b1c3 d7d5": {
  "title": "Defesa Grünfeld",
  "plan": "As pretas desafiam c4 e entram numa luta contra o centro branco após trocas.",
  "choices": []
 },
 "d2d4 g8f6 c2c4 g7g6 b1c3 f8g7": {
  "title": "Fianqueto · Bispo em g7",
  "plan": "Depois de e4, …d6 prepara a ruptura …e5 da Índia do Rei.",
  "choices": [
   "e2e4"
  ]
 },
 "d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4": {
  "title": "Índia do Rei · Centro branco",
  "plan": "As brancas ocupam e4 e d4. As pretas podem preparar …e5 com …d6.",
  "choices": [
   "d7d6"
  ]
 },
 "d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6": {
  "title": "Índia do Rei · Preparação",
  "plan": "…d6 sustenta um futuro peão em e5. A ruptura preta questiona o espaço branco.",
  "choices": []
 },
 "e2e4 d7d5 e4d5 d8d5 b1c3": {
  "title": "Escandinava · Ataque à dama",
  "plan": "Cc3 desenvolve com ataque a d5. A dama pode recuar para d8 ou procurar a5.",
  "choices": [
   "d5a5",
   "d5d8"
  ]
 },
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5": {
  "title": "Escandinava · Dama em a5",
  "plan": "As brancas podem ocupar o centro com d4 e desenvolver o bispo de c1.",
  "choices": []
 },
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d8": {
  "title": "Escandinava · Dama de volta",
  "plan": "As pretas devolvem a dama à posição inicial, evitando exposição no flanco.",
  "choices": []
 }
};
const openingTopics=[
 ["e2e4 e7e5 g1f3 b8c6 f1c4","Italiana","italiana"],
 ["e2e4 e7e5 g1f3 b8c6 f1b5","Espanhola","espanhol-e-petroff"],
 ["e2e4 e7e5 g1f3 g8f6","Petroff","espanhol-e-petroff"],
 ["e2e4 c7c5","Siciliana","siciliana-brancas"],
 ["e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6","Najdorf","siciliana-pretas"],
 ["e2e4 e7e6","Francesa","francesa-caro-brancas"],
 ["e2e4 c7c6","Caro-Kann","francesa-caro-brancas"],
 ["e2e4 d7d5","Escandinava","escandinava-brancas"],
 ["d2d4 d7d5 c2c4","Gambito da Dama","dama-brancas"],
 ["d2d4 d7d5 c2c4 c7c6","Eslava","d4-pretas"],
 ["d2d4 d7d5 c1f4","Sistema Londres","dama-brancas"],
 ["d2d4 g8f6 c2c4 e7e6 b1c3 f8b4","Nimzo-Índia","d4-pretas"],
 ["d2d4 g8f6 c2c4 g7g6","Índia do Rei e Grünfeld","flancos"],
 ["c2c4","Inglesa","flancos"],
 ["g1f3","Réti","flancos"]
];
const openingReplies={
 "e2e4 c7c5":"siciliana-pretas",
 "e2e4 e7e6":"e4-pretas",
 "e2e4 c7c6":"e4-pretas",
 "e2e4 d7d5":"e4-pretas",
 "d2d4 d7d5 c2c4":"d4-pretas"
};
function showOpeningTopics(){
 const select=$("openingJump");
 for(const [path,title] of openingTopics){
  const option=document.createElement("option");
  option.value=path;
  option.textContent=title;
  select.appendChild(option);
 }
}
let openingPath=[];
function renderOpening(){
 const path=openingPath.join(" ");
 const {title,plan,choices}=openingBook[path];
 const notation=[];
 S=fromLine(path,notation);
 flip=false;
 const topic=openingTopics.filter(([line])=>path===line||path.startsWith(line+" ")).sort((a,b)=>b[0].length-a[0].length)[0];
 $("openingJump").value=topic?.[0]??"";
 $("openingLine").hidden=!notation.length;
 $("openingLine").textContent=notation.join(" ");
 const replyModule=topic?openingReplies[topic[0]]:null;
 $("practiceOpening").hidden=!topic;
 $("practiceOpening").textContent=replyModule?"Treinar de brancas":"Treinar esta abertura";
 $("practiceOpening").onclick=topic?()=>setStudyView("lessons",topic[2]):null;
 $("practiceOpeningReply").hidden=!replyModule;
 $("practiceOpeningReply").onclick=replyModule?()=>setStudyView("lessons",replyModule):null;
 last=null;sel=-1;tg=[];hint=null;
 $("openingTitle").textContent=title;
 $("openingPlan").textContent=plan;
 $("openingBack").disabled=!openingPath.length;
 $("openingReset").disabled=!openingPath.length;
 $("st").textContent=S.t==="w"?"Brancas jogam":"Pretas jogam";
 $("openingChoices").replaceChildren();
 for(const uci of choices){
  const button=document.createElement("button");
  button.type="button";
  button.textContent=nt(S,fromUci(S,uci));
  button.onclick=()=>advanceOpening(uci);
  $("openingChoices").appendChild(button);
 }
 draw();
}
function advanceOpening(uci){
 openingPath.push(uci);
 renderOpening();
}
function openingClick(square){
 const move=tg.find(candidate=>candidate.t===square);
 if(!move){
  sel=S.b[square]?.[0]===S.t?square:-1;
  tg=sel<0?[]:legal(S).filter(candidate=>candidate.f===sel);
  draw();
  return;
 }
 const uci=openingBook[openingPath.join(" ")].choices.find(candidate=>sameMove(move,fromUci(S,candidate)));
 if(uci){advanceOpening(uci);return}
 sel=-1;tg=[];
 $("openingPlan").textContent=openingBook[openingPath.join(" ")].plan+" Este lance está fora das variantes do explorador.";
 draw();
}
$("openingToggle").onclick=()=>{
 if(studyView==="demos"){studyView="lessons";pieceLesson=null;$("ls").hidden=false}
 if(openingActive)return;
 stopCoach();
 setTacticsMode(false);
 guidedActive=false;openingActive=true;openingPath=[];
 showGuidedPanel(false);
 renderOpening();
};
$("openingJump").onchange=()=>{
 openingPath=$("openingJump").value.split(" ").filter(Boolean);
 renderOpening();
};
showOpeningTopics();
$("openingBack").onclick=()=>{openingPath.pop();renderOpening()};
$("openingReset").onclick=()=>{openingPath=[];renderOpening()};
let studyView="theory",legacyLessonIndex=0,tacticLessonIndex=null;
function setStudyView(view,moduleId){
 cancelSimulation();
 const previous=studyView;
 stopCoach();
 guidedActive=false;openingActive=false;
 studyView=view;
 const reading=view==="theory",practice=view==="practice",demos=view==="demos";
 $("workspace").classList.toggle("study-reading",reading);
 $("studyTheory").hidden=!reading;
 $("studyActivities").hidden=reading;
 $("lessonNav").hidden=view!=="lessons"&&!demos;
 $("courseStats").hidden=$("courseProgress").hidden=practice;
 $("activityTitle").textContent=practice?"Resolva no tabuleiro":"Demonstrações passo a passo";
 $("activityHelp").textContent=practice
  ?"Escolha um desafio e tente resolver no tabuleiro. A resposta fica oculta até você pedir uma dica."
  :"Escolha uma posição para acompanhar os lances comentados.";
 for(const [id,section] of [["studyTheoryTab","theory"],["studyLessonsTab","lessons"],["studyPracticeTab","practice"]]){
  $(id).setAttribute("aria-pressed",String(section===view||(demos&&section==="lessons")));
 }
 if(previous==="practice")tacticLessonIndex=Number($("ls").value);
 pieceLesson=null;
 setTacticsMode(practice);
 showGuidedPanel(false);
 if(reading)return;
 if(demos){selectDemonstration($("demoChoice").value||"N");return}
 if(practice){
  flip=false;
  const first=LL.indexOf(D.find(([group])=>group===tacticsGroup)[1][0]);
  $("ls").value=tacticLessonIndex??first;
  $("ls").onchange();
  return;
 }
 $("ls").value=legacyLessonIndex;
 LS=LL[legacyLessonIndex];
 if(moduleId)academyModule=academyModules.find(module=>module.id===moduleId)??academyModule;
 refreshTrack();
 $("guidedToggle").onclick();
}
$("studyTheoryTab").onclick=()=>{if(studyView!=="theory")setStudyView("theory")};
$("studyLessonsTab").onclick=()=>{if(studyView!=="lessons"&&studyView!=="demos")setStudyView("lessons")};
$("studyPracticeTab").onclick=()=>{if(studyView!=="practice")setStudyView("practice")};
$("demosToggle").onclick=()=>{
 if(studyView!=="demos")setStudyView("demos");
 $("demoMenuButton").focus();
};
function selectDemonstration(value){
 $("demoChoice").value=value;
 const piece=pieceDemonstrations[value];
 pieceLesson=null;
 flip=false;
 if(piece){
  selectedPiece=value;
  startPieceStep(0);
 }else{
  $("ls").value=value;
  legacyLessonIndex=Number(value);
  LS=LL[legacyLessonIndex];
  $("pieceRule").textContent=LS[2];
  step(0);
 }
 showGuidedPanel(false);
}
$("demoChoice").onchange=()=>{selectDemonstration($("demoChoice").value);$("demoDrawer").close()};
$("demoMenuButton").onclick=()=>$("demoDrawer").showModal();
$("demoDrawerClose").onclick=()=>$("demoDrawer").close();
$("demoPrevious").onclick=()=>step(LN-1);
$("demoNext").onclick=()=>step(LN+1);
$("chapterSelect").onchange=()=>{
 for(const [i,chapter] of document.querySelectorAll(".study-chapter").entries()){
  chapter.hidden=i!==Number($("chapterSelect").value);
 }
};
for(const chapter of document.querySelectorAll(".study-chapter")){
 chapter.querySelector(".chapter-practice").onclick=()=>setStudyView("lessons",chapter.dataset.module);
}
refreshTrack();
let TXB="";$("rs").onclick=()=>step(0);
let liveReviewRun=null,opponentRun=null,liveBoardScore=null,reviewBoardScore=null;
const liveSamples=new Map();
let detailsHistory=null,detailsLength=-1,detailsLast=null;
function updateBoardEval(value){
 const bar=$("boardEval");
 bar.hidden=value===null;
 if(value===null)return;
 const limited=Math.max(-5,Math.min(5,value));
 bar.setAttribute("aria-valuenow",String(limited));
 bar.style.flexDirection=flip?"column":"column-reverse";
 $("boardEvalWhite").style.height=(50+limited*10)+"%";
 const text=value>20?"M brancas":value< -20?"M pretas":(value>0?"+":"")+value.toFixed(1);
 bar.setAttribute("aria-valuetext",text);
 $("boardEvalText").textContent=text;
}
function renderMatchDetails(){
 const mode=$("mode").value,viewingGame=!LS&&!AN;
 $("engineStatus").hidden=!viewingGame||(mode!=="w"&&mode!=="b");
 $("localResign").hidden=mode==="online";
 $("localResign").disabled=over||!H.length;
 $("un").disabled=!!localResult&&mode!=="online";
 $("moveHistoryPanel").hidden=!viewingGame||!H.length;
 updateBoardEval(simulation?null:AN?reviewBoardScore:liveTrainingEnabled()&&opponentRun?.after===S?opponentRun.score:liveTrainingEnabled()&&liveReviewRun?.after===S?liveBoardScore:null);
 if(!viewingGame||!H.length)return;
 if(detailsHistory===H&&detailsLength===H.length&&detailsLast===last)return;
 detailsHistory=H;detailsLength=H.length;detailsLast=last;
 const history=$("moveHistory"),captured={w:[],b:[]},material={w:0,b:0};
 history.replaceChildren();
 for(const [i,{s}] of H.entries()){
  const move=H[i+1]?.l??last;
  if(!move)continue;
  const piece=s.b[move.e?move.t+(s.t==="w"?8:-8):move.t];
  if(piece){captured[s.t].push(piece);material[s.t]+=VAL[piece[1]]??0}
  if(move.p)material[s.t]+=(VAL[move.p]??1)-1;
  const item=document.createElement("li");
  item.textContent=(Math.floor(i/2)+1)+(s.t==="w"?". ":"… ")+nt(s,move);
  history.appendChild(item);
 }
 history.scrollTop=history.scrollHeight;
 renderCapturedPieces(captured,material.w-material.b);
}
function renderCapturedPieces(captured,difference){
 const panel=$("captures");
 panel.replaceChildren();
 for(const [side,label] of [["w","Brancas"],["b","Pretas"]]){
  const row=document.createElement("span");
  row.className="capture-row";
  const title=document.createElement("span");
  title.className="capture-label";
  title.textContent=label;
  row.appendChild(title);
  const icons=document.createElement("span");
  icons.className="capture-icons";
  const pieces=captured[side].slice().sort((a,b)=>VAL[b[1]]-VAL[a[1]]);
  if(!pieces.length){
   icons.textContent="—";
   icons.setAttribute("aria-label","Nenhuma peça capturada");
  }
  for(const piece of pieces){
   const icon=document.createElement("span");
   icon.className="capture-piece "+(piece[0]==="w"?"pw":"pb");
   icon.textContent=U[piece[1]]+"\uFE0E";
   icon.title=PW[piece[1]]+(piece[0]==="w"?" (brancas)":" (pretas)");
   icon.setAttribute("role","img");
   icon.setAttribute("aria-label",icon.title);
   icons.appendChild(icon);
  }
  row.appendChild(icons);
  if((side==="w"?difference:-difference)>0){
   const badge=document.createElement("strong");
   badge.className="material-edge";
   badge.textContent="+"+Math.abs(difference);
   badge.setAttribute("aria-label","Vantagem de material de "+label.toLowerCase()+": "+Math.abs(difference)+" pontos");
   row.appendChild(badge);
  }
  panel.appendChild(row);
 }
 if(difference===0){
  const equal=document.createElement("span");
  equal.className="material-even";
  equal.textContent="Material igual";
  panel.appendChild(equal);
 }
}
function liveTrainingAvailable(){
 const mode=$("mode").value;
 return (mode==="w"||mode==="b")&&!LS&&!AN;
}
function liveTrainingEnabled(){
 return liveTrainingAvailable()&&$("liveTraining").checked;
}
function clearLiveTraining(){
 liveReviewRun?.controller.abort();
 liveReviewRun=null;
 liveBoardScore=null;
 $("liveBalance").hidden=true;
 $("liveFeedback").textContent="Jogue um lance para receber feedback.";
}
function syncLiveTraining(){
 const available=liveTrainingAvailable(),enabled=available&&$("liveTraining").checked;
 $("liveTrainingLabel").hidden=!available;
 $("liveReview").hidden=!enabled;
 if(!enabled||(liveReviewRun&&!H.includes(liveReviewRun.entry)))clearLiveTraining();
 if(opponentRun&&(!enabled||opponentRun.after!==S))stopOpponentReview();
 for(const item of liveSamples.keys())if(!H.includes(item))liveSamples.delete(item);
 renderLiveGraph();
}
function renderLiveGraph(){
 const graph=$("liveGraph"),scores=H.filter(entry=>liveSamples.has(entry)).map(entry=>liveSamples.get(entry));
 graph.hidden=!scores.length;
 if(scores.length)drawEvaluationGraph(graph,scores,scores.length);
}
$("liveTraining").onchange=()=>{
 clearLiveTraining();
 stopOpponentReview();
 liveSamples.clear();
 syncLiveTraining();
 renderMatchDetails();
};
function stopOpponentReview(){
 opponentRun?.controller.abort();
 opponentRun=null;
}
async function reviewOpponentPosition(entry){
 stopOpponentReview();
 const after=S;
 const controller=new AbortController(),run={controller,after,score:null};
 opponentRun=run;
 let engine;
 try{
  if(!legal(after).length){
   run.score=inChk(after)?(after.t==="w"?-100:100):0;
  }else{
   engine=window.createReviewEngine(controller.signal);
   await engine.ready();
   const [line]=await engine.evaluate(after);
   run.score=(after.t==="w"?1:-1)*line.score/100;
  }
  if(opponentRun!==run||!liveTrainingEnabled()||S!==after)return;
  liveSamples.set(entry,run.score*100);
  renderLiveGraph();
  if(!simulation)updateBoardEval(run.score);
 }catch{
  // The player's feedback remains available if this position cannot be scored.
 }finally{engine?.close()}
}
async function reviewTrainingMove(entry,move){
 clearLiveTraining();
 const controller=new AbortController(),run={controller,entry,after:S};
 liveReviewRun=run;
 const before=entry.s,uci=SQ(move.f)+SQ(move.t)+(move.p||"").toLowerCase();
 $("liveFeedback").textContent="Stockfish está avaliando seu lance…";
 let engine;
 try{
  engine=window.createReviewEngine(controller.signal);
  await engine.ready();
  const lines=await engine.evaluate(before);
  const candidate=lines[0];
  const played=lines.find(line=>line.uci===uci)??(await engine.evaluate(before,uci))[0];
  if(liveReviewRun!==run||!liveTrainingEnabled())return;
  const suggested=fromUci(before,candidate.uci);
  if(!suggested||played.uci!==uci)throw Error("Avaliação inválida");
  const label=LB[gr({bm:suggested,l:Math.max(0,candidate.score-played.score)},move)][0];
  const whiteScore=(before.t==="w"?1:-1)*played.score/100;
  const scoreText=played.mate===null?(whiteScore>0?"+":"")+whiteScore.toFixed(2)+" para as brancas":(whiteScore>0?"Brancas":"Pretas")+" têm mate em "+Math.abs(played.mate);
  liveBoardScore=whiteScore;
  liveSamples.set(entry,whiteScore*100);
  renderLiveGraph();
  if(run.after===S&&!simulation)updateBoardEval(whiteScore);
  $("liveBalance").value=whiteScore;
  $("liveBalance").hidden=false;
  $("liveFeedback").textContent=nt(before,move)+" — "+label+". "+scoreText+". "+ex(before,move,true)+(sameMove(move,suggested)?"":" Alternativa do Stockfish: "+nt(before,suggested)+". "+ex(before,suggested,true));
 }catch{
  if(liveReviewRun===run&&!controller.signal.aborted)$("liveFeedback").textContent="Stockfish indisponível para avaliar este lance.";
 }finally{engine?.close()}
}

let simulation=null;

function canSimulate(){
 const mode=$("mode").value;
 if(AN||mode==="online"||inPieceLesson())return false;
 return LS?studyView!=="theory":!localResult&&mode===S.t&&legal(S).length>0;
}
function cancelSimulation(){
 if(simulation)$("pr").style.display="none";
 simulation=null;
}
function syncSimulation(){
 const available=canSimulate();
 if(!available||(simulation&&simulation.base!==S))cancelSimulation();
 $("simulateMove").hidden=!available;
 $("simulateMove").textContent=simulation?"Sair da simulação":"Simular lance";
 $("simulateMove").setAttribute("aria-pressed",String(!!simulation));
 $("simulationReset").hidden=!simulation?.move;
 const output=$("simulationStatus");
 output.hidden=!simulation;
 if(!simulation){output.textContent="";return}
 if(!simulation.move){
  output.textContent=simulation.source<0?"Simulação ativa. Selecione uma peça e um destino.":"Toque em um destino para ver os ataques.";
  return;
 }
 const targets=simulation.targets.filter(i=>simulation.position.b[i]);
 const named=targets.map(i=>PW[simulation.position.b[i][1]]+" em "+SQ(i));
 const count=simulation.targets.length-targets.length;
 output.textContent="Prévia "+nt(S,simulation.move)+". "+(named.length?"Ataca "+named.join(" e ")+". ":"Nenhuma peça adversária atacada. ")+(count?count+(count===1?" casa livre sob ataque.":" casas livres sob ataque."):"");
}
function prospectiveAttacks(position,origin){
 const color=position.b[origin][0];
 // Keep friendly pieces as blockers while testing attacks by the moved piece alone.
 const board=position.b.map((piece,cell)=>piece?.[0]===color&&cell!==origin?"-":piece);
 return board.flatMap((piece,cell)=>piece==="-"||cell===origin||!att(board,cell,color)?[]:[cell]);
}
function applySimulationPreview(move){
 if(!simulation||simulation.base!==S)return;
 simulation.move=move;
 simulation.position=ap(S,move);
 simulation.targets=prospectiveAttacks(simulation.position,move.t);
 draw();
}
function selectSimulatedSquare(square){
 if(simulation.base!==S||!canSimulate()){cancelSimulation();draw();return}
 const candidates=simulation.moves.filter(move=>move.t===square);
 if(candidates.length){
  if(candidates[0].p)promo(candidates,applySimulationPreview);
  else applySimulationPreview(candidates[0]);
  return;
 }
 simulation.source=S.b[square]?.[0]===S.t?square:-1;
 simulation.moves=simulation.source<0?[]:legal(S).filter(move=>move.f===simulation.source);
 simulation.position=null;
 simulation.move=null;
 simulation.targets=[];
 draw();
}
function drawSimulationArrows(board){
 if(!simulation?.move)return;
 const attacks=simulation.targets.filter(i=>simulation.position.b[i]);
 if(!attacks.length)return;
 const canvas=document.createElement("canvas");
 canvas.width=canvas.height=800;
 canvas.className="simulation-arrows";
 canvas.setAttribute("aria-hidden","true");
 const ctx=canvas.getContext("2d");
 if(!ctx)return;
 const coordinates=index=>{
  const cell=flip?63-index:index;
  return [(cell%8)*100+50,Math.floor(cell/8)*100+50];
 };
 const [x,y]=coordinates(simulation.move.t);
 for(const target of attacks){
  const [tx,ty]=coordinates(target);
  const angle=Math.atan2(ty-y,tx-x);
  const endX=tx-19*Math.cos(angle),endY=ty-19*Math.sin(angle);
  ctx.strokeStyle="#d78b22";
  ctx.fillStyle="#d78b22";
  ctx.lineWidth=12;
  ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(x+23*Math.cos(angle),y+23*Math.sin(angle));
  ctx.lineTo(endX,endY);ctx.stroke();
  ctx.beginPath();ctx.moveTo(tx,ty);
  ctx.lineTo(tx-28*Math.cos(angle-.55),ty-28*Math.sin(angle-.55));
  ctx.lineTo(tx-28*Math.cos(angle+.55),ty-28*Math.sin(angle+.55));
  ctx.closePath();ctx.fill();
 }
 board.appendChild(canvas);
}
function startSimulation(){
 simulation={base:S,source:-1,moves:[],position:null,move:null,targets:[]};
 draw();
}
$("simulateMove").onclick=()=>{
 if(simulation){cancelSimulation();draw();return}
 if(canSimulate())startSimulation();
};
$("simulationReset").onclick=startSimulation;
const pieceDemonstrations={
 "N": {
  "name": "Cavalo",
  "rule": "Duas casas numa direção e uma para o lado. O cavalo salta por cima de peças, mas não pode pousar numa peça sua.",
  "steps": [
   [
    "6k1/8/8/8/3N4/8/8/6K1 w",
    "d4"
   ],
   [
    "6k1/8/4p3/1P3r2/3N4/8/2P5/6K1 w",
    "d4"
   ],
   [
    "4k3/8/6p1/3p4/8/7b/4r3/K5N1 w",
    "g1",
    true
   ],
   [
    "6k1/6p1/b7/8/3P4/1P6/4P3/N5K1 w",
    "a1"
   ],
   [
    "k7/3b1p2/6r1/4N3/6P1/8/2P5/K7 w",
    "e5",
    true
   ],
   [
    "6k1/8/2b2r2/7p/8/8/3P4/1N4K1 w",
    "b1",
    true
   ],
   [
    "3r3k/8/6p1/5b2/3P3N/8/6P1/KR6 w",
    "h4"
   ]
  ]
 },
 "R": {
  "name": "Torre",
  "rule": "A torre percorre colunas e fileiras. Ela para na primeira peça que encontra em cada direção e só pode capturá-la se for adversária.",
  "steps": [
   [
    "6k1/8/8/8/3R4/8/8/6K1 w",
    "d4"
   ],
   [
    "6k1/3p4/8/8/1P1R2r1/8/3P4/7K w",
    "d4"
   ],
   [
    "6k1/8/8/p7/8/R2p4/PR6/6K1 w",
    "a3",
    true
   ]
  ]
 },
 "B": {
  "name": "Bispo",
  "rule": "O bispo segue as diagonais e permanece em casas da mesma cor. Uma peça no caminho interrompe a diagonal.",
  "steps": [
   [
    "6k1/8/8/8/3B4/8/8/6K1 w",
    "d4"
   ],
   [
    "6k1/6p1/8/2P5/3B4/8/1r3P2/6K1 w",
    "d4"
   ],
   [
    "6k1/8/8/3p4/8/5B2/6P1/3b2K1 w",
    "f3",
    true
   ]
  ]
 },
 "Q": {
  "name": "Dama",
  "rule": "A dama combina torre e bispo: anda em linhas retas ou diagonais e não pula peças.",
  "steps": [
   [
    "6k1/8/8/8/3Q4/8/8/6K1 w",
    "d4"
   ],
   [
    "6k1/8/1p1r1p2/8/1P1Q1p2/8/1P1P2b1/6K1 w",
    "d4"
   ],
   [
    "6k1/5p2/8/3P1Q1r/8/3p1P2/8/6K1 w",
    "f5",
    true
   ]
  ]
 },
 "K": {
  "name": "Rei",
  "rule": "O rei anda uma casa em qualquer direção. Ele só pode pousar numa casa que não está atacada.",
  "steps": [
   [
    "6k1/8/8/8/3K4/8/8/8 w",
    "d4"
   ],
   [
    "6k1/4r3/8/2PP4/3K4/2p5/8/8 w",
    "d4"
   ],
   [
    "6k1/8/8/2p1p3/3K4/2P5/8/8 w",
    "d4",
    true
   ]
  ]
 },
 "P": {
  "name": "Peão",
  "rule": "O peão avança em linha reta e captura na diagonal. Da casa inicial, pode avançar duas casas se o caminho estiver livre.",
  "steps": [
   [
    "6k1/8/8/8/8/3p1p2/4P3/6K1 w",
    "e2"
   ],
   [
    "6k1/8/8/8/4p3/3p1P2/4P3/6K1 w",
    "e2"
   ],
   [
    "6k1/8/3p1b2/4P3/8/8/2p5/6K1 w",
    "e5",
    true
   ]
  ]
 }
};
let selectedPiece="N";
let pieceLesson=null;

function inPieceLesson(){
 return !!LS&&studyView==="demos"&&!!pieceLesson;
}
function startPieceStep(index){
 const demonstration=pieceDemonstrations[selectedPiece];
 const [position,square,capturesOnly]=demonstration.steps[index];
 const origin=(8-Number(square[1]))*8+"abcdefgh".indexOf(square[0]);
 S=fen(position);
 flip=false;last=null;sel=-1;tg=[];hint=null;
 const moves=legal(S).filter(move=>move.f===origin);
 const answers=new Set(moves.filter(move=>!capturesOnly||S.b[move.t]).map(move=>move.t));
 pieceLesson={
  index,origin,answers,capturesOnly,marks:new Set(),mistakes:new Set(),
  target:index===0?moves[0].t:null,passed:false
 };
 const article=demonstration.name==="Torre"||demonstration.name==="Dama"?"a":"o";
 $("pieceTitle").textContent="Como "+article+" "+demonstration.name.toLowerCase()+" se move";
 $("piecePrompt").textContent=index===0?"Toque numa casa destacada para ver o movimento.":index+" de "+(demonstration.steps.length-1)+" · "+(capturesOnly?"Marque só as capturas.":"Marque todos os destinos válidos, incluindo capturas.");
 $("pieceRule").textContent=demonstration.rule;
 $("demoNote").textContent="";
 $("pieceFeedback").textContent="";
 draw();
}
function openPieceLesson(){
 if(AN||$("mode").value==="online")return;
 if(!LS)lrn(1);
 $("demoChoice").value="N";
 setStudyView("demos");
 $("pieceTitle").focus();
}
function syncPieceLesson(){
 const active=inPieceLesson();
 $("pieceQuick").hidden=!!LS||!!AN||$("mode").value==="online";
 const demos=!!LS&&studyView==="demos"&&!AN;
 $("demoMenuButton").hidden=!demos;
 $("demoDock").hidden=!demos||active||!LS[3].length;
 if(demos&&!active){
  $("demoPrevious").disabled=LN===0;
  $("demoNext").disabled=LN===LS[3].length;
 }
 $("piecePanel").hidden=!active;
 $("pieceControls").hidden=!active;
 $("st").hidden=active;
 if(!active)return;
 const {index,passed,marks,capturesOnly}=pieceLesson;
 const testing=index>0;
 $("pieceCheck").hidden=!testing||passed;
 $("pieceCheck").disabled=!marks.size;
 $("pieceReset").hidden=!testing||passed;
 $("pieceReset").disabled=!marks.size;
 $("pieceNext").hidden=testing&&!passed;
 $("pieceNext").textContent=index===0?"Começar testes":index<pieceDemonstrations[selectedPiece].steps.length-1?"Próximo desafio":"Repetir lição";
 $("pieceNone").hidden=!capturesOnly||passed;
 $("pieceNone").disabled=!!marks.size;
}
function decoratePieceSquare(square,index,piece){
 const {origin,target,answers,marks,mistakes,index:step}=pieceLesson;
 square.type="button";
 square.dataset.pieceSquare=index;
 square.setAttribute("aria-label",SQ(index)+(piece?" · "+PW[piece[1]]+" "+(piece[0]==="w"?"das brancas":"das pretas"):""));
 if(step>0)square.setAttribute("aria-pressed",String(marks.has(index)));
 if(index===origin)square.classList.add("piece-origin");
 if(step===0&&answers.has(index))square.classList.add("piece-option");
 if(index===target)square.classList.add("piece-destination");
 if(marks.has(index))square.classList.add("piece-mark");
 if(mistakes.has(index))square.classList.add("piece-mistake");
}
function clickPieceSquare(index){
 const lesson=pieceLesson;
 if(lesson.index===0){
  if(lesson.answers.has(index)){
   lesson.target=index;
   $("pieceFeedback").textContent=SQ(lesson.origin)+" → "+SQ(index)+". "+pieceDemonstrations[selectedPiece].rule;
   draw();
  }
  return;
 }
 if(lesson.passed)return;
 if(lesson.marks.has(index))lesson.marks.delete(index);
 else lesson.marks.add(index);
 lesson.mistakes.clear();
 $("pieceFeedback").textContent=lesson.marks.size===1?"1 casa marcada.":lesson.marks.size+" casas marcadas.";
 draw();
}
function drawPieceArrow(board){
 const {origin,target}=pieceLesson;
 if(target===null)return;
 const canvas=document.createElement("canvas");
 canvas.width=canvas.height=800;
 canvas.className="simulation-arrows";
 canvas.setAttribute("aria-hidden","true");
 const ctx=canvas.getContext("2d");
 if(!ctx)return;
 const x=(origin%8)*100+50,y=(origin>>3)*100+50;
 const tx=(target%8)*100+50,ty=(target>>3)*100+50;
 const across=Math.abs(tx-x)>Math.abs(ty-y);
 const elbowX=selectedPiece==="N"?(across?tx:x):x,elbowY=selectedPiece==="N"?(across?y:ty):y;
 const angle=Math.atan2(ty-elbowY,tx-elbowX);
 ctx.strokeStyle="#9b470b";ctx.fillStyle="#9b470b";
 ctx.lineWidth=13;ctx.lineCap=ctx.lineJoin="round";
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(elbowX,elbowY);
 ctx.lineTo(tx-18*Math.cos(angle),ty-18*Math.sin(angle));ctx.stroke();
 ctx.beginPath();ctx.moveTo(tx,ty);
 ctx.lineTo(tx-29*Math.cos(angle-.6),ty-29*Math.sin(angle-.6));
 ctx.lineTo(tx-29*Math.cos(angle+.6),ty-29*Math.sin(angle+.6));ctx.closePath();ctx.fill();
 board.appendChild(canvas);
}
const demoIndices=LL.map((lesson,index)=>({lesson,index})).filter(({lesson})=>
 !Object.values(pieceDemonstrations).some(piece=>piece.name===lesson[0])&&
 !D.find(([group])=>group===tacticsGroup)[1].includes(lesson)
).map(({index})=>index);
const legacyDemos=document.createElement("optgroup");
legacyDemos.label="Outras demonstrações";
for(const index of demoIndices){
 const option=document.createElement("option");
 option.value=String(index);
 option.textContent=LL[index][0];
 legacyDemos.appendChild(option);
}
$("demoChoice").appendChild(legacyDemos);
$("pieceQuick").onclick=openPieceLesson;
document.querySelector(".knightStudyShortcut").onclick=openPieceLesson;
$("pieceClose").onclick=()=>{$("demoDrawer").close();lrn(0)};
$("pieceNext").onclick=()=>{
 const {index}=pieceLesson;
 startPieceStep(index>=pieceDemonstrations[selectedPiece].steps.length-1?0:index+1);
};
$("pieceReset").onclick=()=>{
 pieceLesson.marks.clear();
 pieceLesson.mistakes.clear();
 $("pieceFeedback").textContent="";
 draw();
};
$("pieceCheck").onclick=()=>checkPieceAnswers(false);
$("pieceNone").onclick=()=>checkPieceAnswers(true);
function checkPieceAnswers(noCaptures){
 const lesson=pieceLesson;
 lesson.mistakes=new Set([...lesson.marks].filter(index=>!lesson.answers.has(index)));
 const missing=[...lesson.answers].filter(index=>!lesson.marks.has(index)).length;
 lesson.passed=!missing&&!lesson.mistakes.size;
 const suffix=lesson.capturesOnly?(noCaptures?"Nenhuma peça está ao alcance nesta posição.":"Você encontrou todas as capturas."):"Você encontrou todos os destinos válidos.";
 const errors=lesson.mistakes.size;
 $("pieceFeedback").textContent=lesson.passed?"Acertou todas! "+suffix:
  (missing?(missing===1?"Falta 1 casa. ":"Faltam "+missing+" casas. "):"")+
  (errors?(errors===1?"Desmarque a casa em vermelho. ":"Desmarque as "+errors+" casas em vermelho. "):"")+
  (noCaptures?"Há pelo menos uma captura nesta posição.":pieceDemonstrations[selectedPiece].rule);
 draw();
}
reset();
if("serviceWorker" in navigator){
 const prepareEngine=()=>{
  if(navigator.onLine!==false)navigator.serviceWorker.controller?.postMessage("prepare-engine");
 };
 navigator.serviceWorker.addEventListener("controllerchange",prepareEngine);
 addEventListener("online",prepareEngine);
 addEventListener("load",()=>{
  navigator.serviceWorker.register("sw.js").then(prepareEngine).catch(()=>{});
 });
}
