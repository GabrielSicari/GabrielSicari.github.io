const PROD={'Rural':'Rural','Cartão rotativo e parcelado':'Card, revolving and installments','Crédito pessoal':'Personal loans','Capital de giro':'Working capital','Consignado':'Payroll loans','Veículos':'Vehicles','Imobiliário':'Mortgages','Outros':'Other','Projetos e infraestrutura':'Projects and infrastructure','Cartão à vista':'Card, paid in full','Cheque especial':'Overdraft','Comércio exterior':'Foreign trade','Recebíveis':'Receivables','Microcrédito':'Microcredit'};
const pn=p=>en?PROD[p]||p:p,cn=c=>c==='PF'?t('pessoas','individuals'):t('empresas','companies');
const credito={id:'credito',st:{c:'',p:''},
 nome:()=>t('Radar de crédito','Credit radar'),
 res:()=>t('De onde veio a alta da inadimplência no Brasil e onde ela deve continuar','Where Brazil’s rise in credit delinquency came from and where it is likely to continue'),
 carrega:async()=>{credito.d=await dado('credito.json')},
 html(){const D=this.d,m=D.metricas.prova_final;return`
 <div class="hd"><div><h2>${t('A inadimplência subiu de 3,0% para 5,1% em menos de dois anos','Delinquency rose from 3.0% to 5.1% in under two years')}</h2>
 <p>${t('Quase toda a alta vem de produtos que pioraram, não de uma carteira mais arriscada. O crédito rural de pessoas tem 9% da carteira e responde por 28% da alta.','Almost all of the rise comes from products that got worse, not from a riskier portfolio. Rural credit to individuals is 9% of the portfolio and 28% of the rise.')}</p></div>
 <div class="ctl"><label>${t('Cliente','Client')}<select id="cc">${op([['',t('Todos','All')],['PF',t('Pessoas','Individuals')],['PJ',t('Empresas','Companies')]],this.st.c)}</select></label>
 <label>${t('Produto','Product')}<select id="cp"></select></label></div></div>
 <div class="g">
 <section class="c c12"><h3 id="ct"></h3><p class="sub">${t('Parte da carteira de crédito com parcela vencida há mais de 90 dias','Share of the credit portfolio with an installment more than 90 days late')}</p><div id="cl"></div></section>
 <section class="c c7"><h3>${t('De onde vieram os 2,1 pontos de alta','Where the 2.1-point rise came from')}</h3><p class="sub">${t('Contribuição de cada produto, em pontos percentuais, de dez/2024 a out/2026','Contribution of each product, in percentage points, Dec 2024 to Oct 2026')}</p><div id="cd"></div></section>
 <section class="c c5"><h3 id="ut"></h3><p class="sub"><span id="us"></span></p><div id="cu"></div></section>
 <section class="c c7"><h3>${t('A previsão ganha da regra simples em 13 de 15 trimestres','The forecast beats the simple rule in 13 of 15 quarters')}</h3><p class="sub">${t(`Erro médio ao prever a taxa 3 meses à frente. O modelo só treinou com o que já se sabia em cada data. Erro ${f(100*(1-m.mae_modelo/m.mae_fica_igual))}% menor no período todo.`,`Mean error when forecasting the rate 3 months ahead. The model trained only on what was known at each date. Error ${f(100*(1-m.mae_modelo/m.mae_fica_igual))}% lower over the whole period.`)}</p><div id="cb"></div></section>
 <section class="c c5"><h3>${t('Onde o modelo espera as maiores altas até jan/2027','Where the model expects the largest rises by Jan 2027')}</h3><p class="sub">${t('Recortes com carteira acima de R$ 1 bilhão','Segments with a portfolio above R$ 1 billion')}</p>
 <div class="tw"><table><thead><tr><th>${t('Recorte','Segment')}</th><th class="n">${t('Hoje','Now')}</th><th class="n">${t('Alta','Rise')}</th></tr></thead><tbody>${D.alerta.filter(x=>x[3]>=1).slice(0,7).map(x=>`<tr><td>${x[0]}, ${pn(x[2]).toLowerCase()}, ${cn(x[1])}</td><td class="n">${f(x[4],1)}%</td><td class="n">${sg(x[5])}</td></tr>`).join('')}</tbody></table></div></section>
 <section class="c c12"><h3>${t('Como foi feito','How it was built')}</h3>${passos([
  [t('Coleta','Ingestion'),t('118 meses do Banco Central, em blocos de 8 MB, com retomada e teste de integridade','118 months from the Central Bank, in 8 MB blocks, resumable and integrity-checked')],
  [t('Camada bruta','Raw layer'),t(`${f(D.linhas/1e6,1)} milhões de linhas em Parquet. Só relê o mês que mudou`,`${f(D.linhas/1e6,1)} million rows in Parquet. Only months that changed are reloaded`)],
  [t('Modelo de dados','Data model'),t('dbt e DuckDB, com 14 testes. O total confere com a origem ao centavo','dbt and DuckDB, with 14 tests. Totals match the source to the cent')],
  [t('Conferência','Reconciliation'),t(`Diferença média de ${f(D.conferencia.media,2)} ponto para a taxa oficial, em ${D.conferencia.meses} meses`,`Average gap of ${f(D.conferencia.media,2)} points to the official rate, over ${D.conferencia.meses} months`)],
  [t('Previsão','Forecast'),t('LightGBM avaliado em 15 trimestres que ele nunca viu','LightGBM evaluated on 15 quarters it had never seen')]])}</section>
 <section class="c c12" style="border-bottom:0;padding-bottom:0">${notas([
  [t('O que deu errado','What went wrong'),t('A primeira versão previa 6 meses e perdia para “fica igual a hoje”. Reduzi para 3 meses, o tempo que um atraso recente leva para virar inadimplência.','The first version forecast 6 months and lost to “same as today”. I cut it to 3 months, the time a recent late payment takes to become delinquency.')],
  [t('Limite','Limit'),t('O modelo acerta mais a direção (71%) do que o tamanho. Desde 2025, previu altas menores que as reais.','The model is better at direction (71%) than at size. Since 2025 it has predicted smaller rises than the real ones.')],
  [t('Cuidado na leitura','Read with care'),t('Em 2025, uma regra contábil passou a manter dívidas antigas por mais tempo na conta. Segundo o Banco Central, a taxa teria subido mesmo sem ela.','In 2025 an accounting rule began keeping old debts on the books for longer. According to the Central Bank, the rate would have risen even without it.')]])}
 <p class="lk"><a href="https://github.com/GabrielSicari/radar-credito">${t('Ver o código no GitHub','See the code on GitHub')}</a><a href="https://dadosabertos.bcb.gov.br/dataset/scr_data">${t('Dados do Banco Central','Central Bank data')}</a></p></section></div>`},
 liga(){const s=this.st;$('#cc').onchange=e=>{s.c=e.target.value;this.des()};$('#cp').onchange=e=>{s.p=e.target.value;this.des()};this.des()},
 des(){const D=this.d,s=this.st,n=D.meses.length,j=D.meses.indexOf(D.base);
  const tem=[...new Set(D.series.filter(x=>(!s.c||x.c===s.c)&&x.a[n-1]>1).map(x=>x.p))].sort((a,b)=>pn(a).localeCompare(pn(b)));if(!tem.includes(s.p))s.p='';
  $('#cp').innerHTML=op([['',t('Todos','All')],...tem.map(p=>[p,pn(p)])],s.p);
  const taxa=q=>D.meses.map((_,i)=>{const a=sum(q,x=>x.a[i]);return a>.5?100*sum(q,x=>x.i[i])/a:null}),tot=taxa(D.series),q=D.series.filter(x=>(!s.c||x.c===s.c)&&(!s.p||x.p===s.p)),v=taxa(q),fil=s.c||s.p;
  const nm=[s.p&&pn(s.p),s.c&&cn(s.c)].filter(Boolean).join(', '),Nm=nm.charAt(0).toUpperCase()+nm.slice(1);
  $('#ct').textContent=(fil?Nm:t('Crédito total no Brasil','Total credit in Brazil'))+t(`: ${f(v[n-1],1)}% em ${mes(D.fim)}, ${sg(v[n-1]-v[j])} ${Math.abs(v[n-1]-v[j])<2?'ponto':'pontos'} desde ${mes(D.base)}`,`: ${f(v[n-1],1)}% in ${mes(D.fim)}, ${sg(v[n-1]-v[j])} points since ${mes(D.base)}`);
  linha($('#cl'),D.meses,[...(fil?[{v:tot,cor:'#3a9bd0',nome:t('Brasil','Brazil'),fino:1}]:[]),{v,cor:'#d28e1c',nome:fil?t('Seleção','Selection'):t('Brasil','Brazil')}],{marca:{i:D.meses.indexOf('2025-01'),txt:[t('Jan/2025: muda a','Jan 2025: the'),t('regra contábil','accounting rule changes')]}});
  const dec=D.decomposicao,top=dec.slice(0,7),mix=sum(dec,x=>x[5]),resto=sum(dec.slice(7),x=>x[4]);
  $('#cd').innerHTML=barras([...top.map(x=>({n:pn(x[1])+', '+cn(x[0]),v:x[4],txt:sg(x[4],2),h:x[0]===(s.c||x[0])&&x[1]===(s.p||x[1])&&!!fil||(!fil&&x===top[0]),dica:`${pn(x[1])}, ${cn(x[0])}\n${t('Taxa','Rate')}: ${f(x[2],1)}% → ${f(x[3],1)}%\n${t('Carteira','Portfolio')}: R$ ${f(x[6])} ${t('bi','bn')}`})),{n:t('Outros produtos','Other products'),v:resto,txt:sg(resto,2)},{n:t('Mudança na carteira','Portfolio mix'),v:mix,txt:sg(mix,2)}],innerWidth<640?'150px':'245px');
  const u={};D.uf.filter(x=>(!s.c||x[1]===s.c)&&(!s.p||x[2]===s.p)).forEach(x=>{const o=u[x[0]]??=[0,0,0,0];for(let k=0;k<4;k++)o[k]+=x[3+k]});
  const l=Object.entries(u).filter(([,o])=>o[2]>.3).map(([k,o])=>({k,a:o[0]?100*o[1]/o[0]:0,b:100*o[3]/o[2]})).sort((a,b)=>b.b-a.b).slice(0,9),mx=Math.max(...l.flatMap(x=>[x.a,x.b]));
  $('#ut').textContent=t('Os estados com a maior taxa','States with the highest rate')+(fil?': '+nm.toLowerCase():'');
  $('#us').innerHTML=`<span class="key" style="margin:0"><span style="--k:#3a9bd0">${mes(D.base)}</span><span style="--k:#d28e1c">${mes(D.fim)}</span></span>`;
  $('#cu').innerHTML=`<div style="--l:34px">`+l.map(x=>`<div class="r" ${tip(`${x.k}\n${mes(D.base)}: ${f(x.a,1)}%\n${mes(D.fim)}: ${f(x.b,1)}%`)}><span>${x.k}</span><span class="t"><u style="left:${Math.min(x.a,x.b)/mx*96+1}%;width:${Math.abs(x.b-x.a)/mx*96}%"></u><em style="left:${x.a/mx*96+1}%"></em><em class="h" style="left:${x.b/mx*96+1}%"></em></span><b>${f(x.b,1)}%</b></div>`).join('')+'</div>';
  const B=D.backtest.filter(x=>x.m>='2023');
  linha($('#cb'),B.map(x=>x.m),[{v:B.map(x=>x.base),cor:'#3a9bd0',nome:t('Fica igual a hoje','Same as today')},{v:B.map(x=>x.mod),cor:'#d28e1c',nome:t('Modelo','Model')}],{h:235,un:'',d:2});
 }};
