// Idioma, formatos e gráficos. Todo texto nasce como t('português','inglês'), então as duas versões têm sempre o mesmo conteúdo.
let en=false;
const t=(p,e)=>en?e:p,$=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const f=(n,d=0)=>n==null||isNaN(n)?'–':n.toLocaleString(en?'en-US':'pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−');
const sg=(n,d=1)=>(n>0?'+':'')+f(n,d);
const sum=(a,g)=>a.reduce((s,x)=>s+g(x),0);
const MES=[['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']];
const mes=m=>{const[a,b]=m.split('-');return MES[+en][b-1]+(en?' ':'/')+a};
const tip=(s)=>`data-t="${esc(s)}"`;

// Linha do tempo. series:[{v:[],cor,nome,fino}] marca:{i,txt}
function linha(el,xs,series,{h=290,un='%',d=1,marca,rot=x=>x,ticks,min0=true,dica,semPonta}={}){
  const W=Math.max(300,el.clientWidth),m={l:44,r:W<520||semPonta?14:120,t:14,b:28},iw=W-m.l-m.r,ih=h-m.t-m.b;
  const all=series.flatMap(s=>s.v).filter(v=>v!=null),mx=Math.max(...all)*1.08,mn=min0?0:Math.min(...all)*.95;
  const X=i=>m.l+i/(xs.length-1)*iw,Y=v=>m.t+(1-(v-mn)/(mx-mn))*ih;
  const bruto=(mx-mn)/4,p=10**Math.floor(Math.log10(bruto)),st=[1,2,2.5,5,10].map(k=>k*p).find(k=>k>=bruto);
  let g='';for(let v=Math.ceil(mn/st)*st;v<=mx;v+=st)g+=`<line x1="${m.l}" x2="${m.l+iw}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2a4d5a" stroke-width="1"/><text x="${m.l-9}" y="${Y(v)+4}" text-anchor="end">${f(v,st<1?(st<.1?2:1):0)}${un}</text>`;
  (ticks||xs.map((x,i)=>x.endsWith('-01')?i:-1).filter(i=>i>=0)).filter((_,k,a)=>W>=640||k%2===(a.length-1)%2).forEach(i=>g+=`<text x="${X(i)>W-30?W:X(i)}" y="${h-6}" text-anchor="${X(i)>W-30?'end':'middle'}">${ticks?rot(xs[i]):xs[i].slice(0,4)}</text>`);
  if(marca){const x=X(marca.i),esq=x>W*.45;g+=`<line x1="${x}" x2="${x}" y1="${m.t}" y2="${m.t+ih}" stroke="#9db8c0" stroke-dasharray="3 4"/>`+marca.txt.map((s,k)=>`<text x="${x+(esq?-9:9)}" y="${m.t+12+k*17}" text-anchor="${esq?'end':'start'}">${esc(s)}</text>`).join('')}
  let ys=[];
  const linhas=series.map(s=>{let on=false;const dd=s.v.map((v,i)=>{if(v==null){on=false;return''}const c=(on?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);on=true;return c}).join('');return`<path d="${dd}" fill="none" stroke="${s.cor}" stroke-width="${s.fino?1.75:2.6}" stroke-linejoin="round" ${s.fino?'opacity=".95"':''}/>`}).join('');
  const pontas=series.map(s=>{const i=s.v.findLastIndex(v=>v!=null);return{s,i,y:Y(s.v[i])}}).sort((a,b)=>a.y-b.y);
  pontas.forEach((p,k)=>{p.ty=k?Math.max(p.y,pontas[k-1].ty+34):p.y});
  const nomes=semPonta?'':pontas.map(({s,i,y,ty})=>`<circle cx="${X(i)}" cy="${y}" r="4.5" fill="${s.cor}" stroke="#132c36" stroke-width="2"/>`+(W<520?'':`<text class="lb" x="${X(i)+12}" y="${ty+1}">${f(s.v[i],d)}${un}</text><text x="${X(i)+12}" y="${ty+17}">${esc(s.nome)}</text>`)).join('');
  el.innerHTML=(series.length>1&&(W<520||semPonta)?`<div class="key">${series.map(s=>`<span style="--k:${s.cor}">${esc(s.nome)}</span>`).join('')}</div>`:'')+`<svg viewBox="0 0 ${W} ${h}" height="${h}" role="img" aria-label="${esc(series.map(s=>s.nome+': '+f(s.v.find(v=>v!=null),d)+' → '+f(s.v.findLast(v=>v!=null),d)+un).join('; '))}">${g}${linhas}${nomes}<g class="cx" style="display:none"><line y1="${m.t}" y2="${m.t+ih}" stroke="#eaf2f3" stroke-width="1"/>${series.map(s=>`<circle r="4.5" fill="${s.cor}" stroke="#132c36" stroke-width="2"/>`).join('')}</g><rect x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" fill="transparent"/></svg>`;
  const v=el.querySelector('svg'),cx=v.querySelector('.cx');
  v.onpointermove=e=>{const b=v.getBoundingClientRect(),i=Math.max(0,Math.min(xs.length-1,Math.round(((e.clientX-b.left)*W/b.width-m.l)/iw*(xs.length-1))));cx.style.display='';const l=cx.querySelector('line');l.setAttribute('x1',X(i));l.setAttribute('x2',X(i));cx.querySelectorAll('circle').forEach((c,k)=>{const y=series[k].v[i];c.style.display=y==null?'none':'';if(y!=null){c.setAttribute('cx',X(i));c.setAttribute('cy',Y(y))}});
    mostra(e,(dica?dica(xs[i]):ticks?rot(xs[i]):mes(xs[i]))+'\n'+series.map(s=>`${s.nome}: ${f(s.v[i],Math.max(d,2))}${un}`).join('\n'))};
  v.onpointerleave=()=>{cx.style.display='none';$('#tip').style.display='none'};
}
function mostra(e,s){const q=$('#tip');q.textContent=s;q.style.display='block';q.style.left=Math.max(8,Math.min(e.clientX+15,innerWidth-q.offsetWidth-10))+'px';q.style.top=(e.clientY+q.offsetHeight+24>innerHeight?e.clientY-q.offsetHeight-12:e.clientY+16)+'px'}
// Barras: [{n,v,txt,h(destaque),dica}]
const barras=(l,w='190px',mx=Math.max(...l.map(x=>x.v)))=>`<div style="--l:${w}">`+l.map(x=>`<div class="r" ${tip(x.dica||x.n+': '+x.txt)}><span>${esc(x.n)}</span><span class="t"><i class="${x.h?'h':''}" style="width:${Math.max(0,x.v/mx*100)}%"></i></span><b>${x.txt}</b></div>`).join('')+'</div>';
const op=(l,s)=>l.map(([v,n])=>`<option value="${esc(v)}" ${v===s?'selected':''}>${esc(n)}</option>`).join('');
const passos=l=>`<div class="fl">${l.map(([a,b])=>`<div><b>${a}</b><p>${b}</p></div>`).join('')}</div>`;
const notas=l=>`<div class="nt">${l.map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>`;
