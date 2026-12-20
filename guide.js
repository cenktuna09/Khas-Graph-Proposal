const source=await fetch('results.json').then(r=>r.json())
let filtered=false,d={...source,...source.raw},c=d.comparison
const {ids,events}=d, app=document.querySelector('#app')
let lang=localStorage.getItem('guideLang')==='tr'?'tr':'en',step=0,tab=0,event=4,pair=d.pairs.findIndex(x=>x.i===7&&x.j===9),response=0
const t=(en,tr)=>lang==='tr'?tr:en, esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const blue='#254eda',green='#04775f',red='#ba374a',gray='#63748b',ink='#162439'
const palette=[blue,'#008577','#c46023','#7354bb','#a73f72','#207998','#556484','#924231','#137044','#875611','#424891']
const names=g=>g.map(i=>ids[i]),edge=([i,j])=>ids[i]+' – '+ids[j],sign=x=>x==null?'—':x>0?'+'+x:String(x),pct=x=>(100*x).toFixed(2)+'%'
const chips=(g,size='')=>`<div class="chips ${size}">${g.map(x=>`<span>${x}</span>`).join('')}</div>`
const table=(cols,rows)=>`<div class="scroll"><table><thead><tr>${cols.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const switcher=labels=>`<div class="switch">${labels.map((l,i)=>`<button class="${tab===i?'on':''}" aria-pressed="${tab===i}" data-tab="${i}">${l}</button>`).join('')}</div>`
const title=(a,b='')=>`<div class="row"><h2>${a}</h2>${b}</div>`
const note=x=>`<div class="note">${x}</div>`, caption=x=>`<div class="caption">${x}</div>`
const list=groups=>`<div class="list">${groups.map((g,i)=>`<div><span class="num" style="background:${palette[i%11]}">${i+1}</span> ${g.join(' · ')}</div>`).join('')}</div>`
const svg=(h,body,alt)=>`<svg viewBox="0 0 560 ${h}" aria-label="${alt}">${body}</svg>`
const text=(x,y,s,color=ink,size=15,anchor='middle')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="600" text-anchor="${anchor}">${s}</text>`
const box=(x,y,w,h,fill,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" fill="${fill}" stroke="${stroke}"/>`
const line=(x,y,X,Y,color,width=2)=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${color}" stroke-width="${width}"/>`
const select=(id,opts,val)=>`<select id="${id}" aria-label="${t('Example','Örnek')}">${opts.map(([key,label])=>`<option value="${key}" ${key==val?'selected':''}>${esc(label)}</option>`).join('')}</select>`
const sections=()=>t(['News links','Reactions','Stock graphs','Clusters','Balance','Baskets','Stability'],['Haberler','Tepkiler','Hisse grafları','Kümeler','Denge','Sepetler','Kararlılık'])
const bar=(counts,colors=palette)=>`<div class="bar">${counts.map((n,i)=>`<span style="background:${colors[i]};flex:${n}"></span>`).join('')}</div>`
function links(){
 const examples=[2,4,54,56],labels=t(['SME loans','Gold products','Trade payments','ATM technology'],['KOBİ kredileri','Altın ürünleri','Ticari ödemeler','ATM teknolojisi'])
 const stocks=names([0,7,8,9,19,29,30])
 const active=events[event]
 let paths='',nodes=''
 examples.forEach((k,i)=>{
  let y=66+i*80,on=k===event
  events[k].related.forEach(s=>{
   const Y=45+stocks.indexOf(s)*47
   const p=`<path d="M196 ${y} C290 ${y} 340 ${Y} 422 ${Y}" fill="none" stroke="${on?blue:'#cad6e8'}" stroke-width="${on?2.3:1.3}"/>`
   paths=on?paths+p:p+paths
  })
  nodes+=`<g role="button" tabindex="0" data-event="${k}" aria-pressed="${on}">${box(4,y-31,192,62,on?blue:'white','#cbd6e8')}${text(19,y-4,labels[i],on?'white':ink,16,'start')}${text(19,y+17,events[k].date,on?'#dce5ff':gray,13,'start')}<circle cx="196" cy="${y}" r="4.5" fill="${on?blue:'#aabbd3'}"/></g>`
 })
 stocks.forEach((s,i)=>{
  let y=45+i*47,on=active.related.includes(s)
  nodes+=box(422,y-18,131,36,on?'#e5ecff':'white',on?'#98aff7':'#cbd6e8')+text(487,y+5,s,on?blue:gray)+`<circle cx="422" cy="${y}" r="4" fill="${on?blue:'#aabbd3'}"/>`
 })
 return [t('Which stocks appear in the same news?','Hangi hisseler aynı haberde yer alıyor?'),
 t('We connect each news event to the companies it concerns. This bipartite graph has two types of nodes. Every edge runs from a news item to a stock.','Her haber olayını ilgili şirketlere bağlıyoruz. Bu iki parçalı grafta bir tarafta haberler, diğer tarafta hisseler var. Her kenar bir haberle bir hisseyi bağlıyor.'),
 t('288 news–stock links','288 haber–hisse bağlantısı'),
 t('96 events connect 31 companies that belonged to the BIST 30 at different dates.','96 olay, farklı tarihlerde BIST 30’da yer alan 31 şirketle ilişkili.'),
 title(t('Bipartite graph','İki parçalı graf'),`<small>${t('Example','Örnek')} · 4 / 96</small>`)+svg(353,paths+nodes,t('Select an event','Haber seçin'))+
 caption(t('Select a news item to highlight its links.','Bağlantılarını görmek için bir haber seçin.'))+
 note(`<b>${labels[examples.indexOf(event)]} · ${active.related.length} ${t('stocks','hisse')}</b>${esc(active[lang])}`),
 t('R records a link as 1 and its absence as 0. We use screened Interpress events and historical membership. Repeated reports are grouped by event.','R matrisinde bağlantı varsa 1, yoksa 0 yazıyoruz. İncelenen Interpress olaylarını ve tarihsel üyelikleri kullanıyoruz. Aynı olaya ait haberler birleştiriliyor.')+
 table([t('Date','Tarih'),t('Event','Olay'),'R = 1'],events.map(x=>[x.date,esc(x[lang]),x.related.join(' · ')]))]
}
function reactions(){
 const rows=events.flatMap(x=>x.responses.map(z=>({...z,date:x.date,id:x.id})))
 const valid=rows.filter(x=>x.label!=null),counts=[1,0,-1,null].map(n=>rows.filter(x=>x.label===n).length)
 const z=valid[response],v=z.series.flatMap(s=>[s.stock,s.index]),min=Math.min(...v)-.3,max=Math.max(...v)+.3
 const Y=x=>182-143*(x-min)/(max-min)
 let plot=''
 z.series.forEach((s,i)=>{
  let x=52+i*206
  plot+=line(x,30,x,190,'#dae2f1',1)+text(x,214,s.date,gray,13)
  for(const [key,color] of [['index',gray],['stock',blue]]){
   if(i)plot+=line(x-206,Y(z.series[i-1][key]),x,Y(s[key]),color,3)
   plot+=`<circle cx="${x}" cy="${Y(s[key])}" r="5" fill="${color}"/>`
  }
 })
 plot+=text(512,Y(z.series[2].stock)+4,z.series[2].stock.toFixed(2),blue)+text(512,Y(z.series[2].index)+4+(Math.abs(Y(z.series[2].stock)-Y(z.series[2].index))<19?(z.series[2].index>z.series[2].stock?-19:19):0),z.series[2].index.toFixed(2),gray)
 return [t('How did each stock react?','Her hisse nasıl tepki verdi?'),
 t('We subtract the BIST 100 return from the stock return over the next two trading sessions. A move beyond one historical standard deviation earns +1 or −1. Smaller moves receive 0.','Sonraki iki işlem gününde hissenin getirisinden BIST 100 getirisini çıkarıyoruz. Fark bir standart sapmayı aşarsa yönüne göre +1 veya −1, diğer durumlarda 0 veriyoruz.'),
 t('198 measured reactions','198 ölçülebilir tepki'),
 t('32 positive, 143 neutral and 23 negative. We leave 90 observations unlabelled because the data are incomplete.','32 pozitif, 143 nötr ve 23 negatif. Eksik verili 90 gözleme etiket vermedik.'),
 title(t('Two trading sessions','İki işlem günü'))+select('reaction',valid.map((x,i)=>[i,x.date+' · '+x.stock+' · '+sign(x.label)+' · #'+x.id]),response)+
 caption(`<b style="color:${blue}">● ${z.stock}</b>　● BIST 100　 ${t('Base','Başlangıç')} = 100`)+svg(225,plot,z.stock)+
 note(`<b>q = ${pct(z.q)}　 σ = ${pct(z.s)}　 →　 ${sign(z.label)}</b>${t('Raw closing prices. Corporate actions still need verification.','Ham kapanışlar kullanıldı. Bölünme ve temettü düzeltmeleri doğrulanmadı.')}`),
 t('q is the difference of log returns. σ is the sample deviation of 119 overlapping two-session excess returns from 120 prior daily returns. The thresholds are ±σ. Missing observations are masked separately.','q, logaritmik getirilerin farkı. σ, önceki 120 günlük getiriden elde edilen 119 örtüşen iki günlük göreli getirinin örnek standart sapması. Eşikler ±σ. Eksikler ayrı bir maskede tutuluyor.')+
 table([t('Date','Tarih'),t('Stock','Hisse'),'q','σ','M'],rows.map(x=>[x.date,x.stock,...[x.q,x.s].map(y=>y==null?'—':pct(y)),sign(x.label)]))]
}
function projection(){
 const {i,j,rows}=d.pairs[pair],v=d.W[i][j],n=d.E[i][j]
 const data=rows.map(([id,p,keep])=>{
  const x=events.find(x=>x.id===id),label=k=>sign(x.responses.find(z=>z.stock===ids[k]).label)
  return [x.date,label(i),label(j),(!filtered||keep)?sign(p):p==null?'—':t('Overlap','Çakışma')]
 })
 return [t('What connects two stocks?','İki hisseyi ne bağlıyor?'),
 t('The shared-news graph counts common events. In the signed graph, matching non-neutral reactions add +1 and opposite reactions add −1. We sum these contributions for each pair.','Ortak haber grafı iki hissenin birlikte yer aldığı olayları sayıyor. İşaretli grafta nötr olmayan tepkiler aynı yöndeyse +1, zıt yöndeyse −1 ekleyip topluyoruz.'),
 t('149 shared pairs · ','149 ortak haber çifti · ')+(filtered?26:27)+t(' signed edges',' işaretli kenar'),
 t('A pair can share many events and still have a net weight of zero.','Bir çiftin çok sayıda ortak haberi olsa bile net ağırlığı sıfır olabilir.'),
 title(t('Inspect a pair','Bir çifti incele'))+select('pair',d.pairs.map(({i,j},k)=>[k,edge([i,j])+'   ·   E = '+d.E[i][j]+'   ·   W = '+sign(d.W[i][j])]),pair)+
 svg(110,line(123,56,436,56,v<0?red:v?green:gray,3)+box(10,30,130,52,'white','#bccce6')+box(420,30,130,52,'white','#bccce6')+text(75,62,ids[i])+text(485,62,ids[j])+text(280,39,'E = '+n,blue,20)+text(280,88,'W = '+sign(v),v<0?red:green,20),edge([i,j]))+
 note(`<b>${n} ${t('shared events','ortak olay')} → ${d.C[i][j]} ${t('directional comparisons','yön karşılaştırması')}</b>${t('C counts retained pairs of non-neutral responses.','C, filtre sonrası iki tepkinin de nötr olmadığı olay sayısıdır.')}`)+table([t('Date','Tarih'),ids[i],ids[j],t('Product','Çarpım')],data.sort((a,b)=>Number(b[3]!=0&&b[3]!=='—')-Number(a[3]!=0&&a[3]!=='—')).slice(0,4)),
 t('E = offdiag(RᵀR). Raw W = offdiag(MᵀM). In filtered mode, we keep each pair’s valid windows in chronological order and skip overlaps. A dash marks missing data. The table lists all shared pairs.','E = offdiag(RᵀR). Ham W = offdiag(MᵀM). Filtreli modda her çift için geçerli pencereleri tarih sırasıyla alıp çakışmaları eliyoruz. Çizgi eksik veriyi gösteriyor. Tabloda tüm ortak çiftler var.')+
 table([t('Pair','Çift'),'E',t('Raw W','Ham W'),'W','C'],d.pairs.map(({i,j})=>[edge([i,j]),d.E[i][j],sign(d.Wraw[i][j]),sign(d.W[i][j]),d.C[i][j]]))]
}
function clusters(){
 const g=tab?d.groups.three:d.groups.two
 return [t('Which stocks cluster together?','Hangi hisseler birlikte kümeleniyor?'),
 t('Breadth-first search connects all 31 stocks in one component. We use the shared-news Laplacian to look for groups with few links between them.','Genişlik öncelikli arama 31 hissenin tek bağlı bileşende olduğunu gösteriyor. Ortak haber Laplasyeni ile aralarında az bağlantı bulunan grupları arıyoruz.'),
 g.groups.map(a=>a.length).join(' + ')+t(' stocks',' hisse'),
 t('The total weight crossing the groups is ','Gruplar arasındaki toplam kenar ağırlığı ')+g.cut+'. '+t('This exploratory split is highly uneven.','Bu keşifsel ayrımda grup büyüklükleri çok farklı.'),
 title(t('Spectral groups','Spektral gruplar'),switcher(['k = 2','k = 3']))+bar(g.groups.map(a=>a.length))+
 g.groups.map((a,i)=>`<h3 style="color:${palette[i]}">${t('Group','Grup')} ${i+1} · ${a.length}</h3>`+chips(names(a))).join('')+
 note(t('Of 18 pairs with the same sector label, ','Aynı sektör etiketli 18 çiftin ')+g.same+t(' fall in the same group. Only 19 stocks have pilot labels.',' tanesi aynı grupta. Yalnızca 19 hissede pilot etiket var.')),
 t('For two groups we split by the sign of the second eigenvector of L = D − E. For three we use k-means on the first three eigenvectors with 31 starting seeds. Large groups can inflate sector agreement.','İki grup için L = D − E matrisinin ikinci özvektörünün işaretini kullanıyoruz. Üç grup için ilk üç özvektöre 31 farklı başlangıçla k-means uyguluyoruz. Büyük gruplar sektör uyumunu yüksek gösterebilir.')+
 `<p>λ₂ = ${d.groups.lambda2.toFixed(6)} · BFS → ${names(d.groups.bfs[0]).join(' · ')}</p>`]
}
function balance(){
 const b=d.balance,s=b.solutions[tab-1],cycle=[0,9,10,21],positions=[[112,65],[448,65],[448,232],[112,232]]
 let drawing=''
 positions.forEach(([x,y],i)=>{
  const [X,Y]=positions[(i+1)%4],v=d.W[cycle[i]][cycle[(i+1)%4]],color=v>0?green:red
  drawing+=line(x,y,X,Y,color,i===3?4:2.5)+box((x+X)/2-25,(y+Y)/2-16,50,32,'#f8faff')+text((x+X)/2,(y+Y)/2+6,sign(v),color,19)
 })
 positions.forEach(([x,y],i)=>{
  const a=i!==2
  drawing+=box(x-83,y-27,166,54,a?'#e6edff':'#ffedda',a?'#9db5ff':'#e7ad78')+text(x,y+6,ids[cycle[i]]+'  ·  '+(a?'A':'B'),a?blue:'#a44c0c',18)
 })
 return [t('Can two groups satisfy every sign?','İki grup tüm işaretleri sağlayabilir mi?'),
 t('Positive edges require the same group. Negative edges require different groups. A cycle with three negative edges forces a contradiction.','Pozitif kenar aynı grubu, negatif kenar farklı grupları gerektiriyor. Üç negatif kenarlı bu çevrimde çelişki oluşuyor.'),
 filtered?t('25 of 26 signs satisfied','26 işaretin 25’i sağlanıyor'):t('26 of 27 signs satisfied','27 işaretin 26’sı sağlanıyor'),
 t('One violation is unavoidable. Checking all 2,048 assignments of the 12 active stocks gives two optimal splits, ignoring group swaps.','En az bir ihlal zorunlu. 12 aktif hissenin 2.048 farklı atamasını taradık. Grup isimlerini değiştirmeyi saymazsak iki optimum çözüm var.'),
 title(t('Structural balance','Yapısal denge'))+switcher(t(['Cycle','Split 1','Split 2'],['Çevrim','Ayrım 1','Ayrım 2']))+
 (!tab?svg(287,drawing,t('Negative cycle','Negatif çevrim'))+note(`<b>(+1) × (−1) × (−1) × (−1) = −1</b>${t('Start at AKBNK in A. The + edge keeps ISCTR in A. Two − edges switch to B for KCHOL and back to A for TCELL. The last − edge requires TCELL in B.','AKBNK A’da. Pozitif kenar ISCTR’yi A’da tutuyor. İki negatif kenarla KCHOL B’ye, TCELL tekrar A’ya geçiyor. Son negatif kenar TCELL’in B’de olmasını gerektiriyor.')}`):
 s.groups.map((a,i)=>`<h3>${t('Group','Grup')} ${i?'B':'A'}</h3>`+chips(names(a),'large')).join('')+note(`<b>${t('Only violation','Tek ihlal')} · ${edge(s.bad[0])}</b>${t('Both endpoints of this negative edge belong to the same group.','Bu negatif kenarın iki ucu aynı grupta.')}`)),
 t('The active component has signed Laplacian L = diag(Σ|W|) − W. Its smallest eigenvalue is ','Aktif bileşende işaretli Laplasyen L = diag(Σ|W|) − W. En küçük özdeğeri ')+b.lam.toFixed(6)+'. '+
 t('The 19 isolates add zero eigenvalues and can join either group. Fixing AKBNK in A removes symmetry. We minimize the number of violations, counting each edge once.','19 izole düğüm sıfır özdeğer ekler ve iki gruba da girebilir. AKBNK’yi A’da sabitleyerek simetriyi eliyoruz. Her kenarı bir kez sayarak ihlal sayısını en aza indiriyoruz.')+
 table([t('Edge','Kenar'),'W',t('Split 1','Ayrım 1'),t('Split 2','Ayrım 2')],d.pairs.filter(({i,j})=>d.W[i][j]).map(({i,j})=>[edge([i,j]),sign(d.W[i][j]),...b.solutions.map(a=>a.bad.some(([u,v])=>u===i&&v===j)?'✕':'✓')]))]
}
function baskets(){
 return [t('Which stocks can we select together?','Hangi hisseleri birlikte seçebiliriz?'),
 t('Two stocks conflict if they share even one recorded news event. We find the largest set without conflicts, then divide all 31 stocks into as few conflict-free baskets as possible.','İki hisse tek bir ortak haberde bile geçiyorsa aralarında kenar var. Önce aralarında kenar olmayan en büyük kümeyi, sonra 31 hisseyi kapsayan en az sepet sayısını buluyoruz.'),
 t('13 stocks · 11 baskets','13 hisse · 11 sepet'),
 t('These are separate optima. One maximizes the size of a single basket. The other minimizes the number needed to cover every stock.','İki ayrı optimum sonuç var. İlki tek sepetin boyutunu en büyük, ikincisi tüm hisseler için sepet sayısını en küçük yapıyor.'),
 switcher(t(['Largest set','All baskets','Proof'],['En büyük küme','Tüm sepetler','Kanıt']))+
 [`<h3>${t('Maximum independent set','Maksimum bağımsız küme')} · α = 13</h3>`+chips(d.selected,'large')+note(t('All 78 pairs share zero events. Each of the 96 observed events covers at most one selected stock.','78 çiftin hiçbirinde ortak olay yok. Gözlenen 96 olayın her biri seçilen hisselerden en fazla birini içeriyor.')),
 `<h3>${t('Minimum colouring','Minimum renklendirme')} · χ = 11</h3>`+list(d.baskets.map(names)),
 `<h3>${t('Why at least 11 baskets?','Neden en az 11 sepet?')}</h3>`+chips(names(d.clique))+caption(t('Every pair here shares news. These 11 stocks need separate colours. The colouring achieves that bound.','Buradaki her çift ortak haber taşıyor. Bu 11 hisse farklı renklere ihtiyaç duyuyor. Renklendirme bu sınıra ulaşıyor.'))+`<h3>${t('Why at most 13 stocks?','Neden en fazla 13 hisse?')}</h3>`+caption(t('The 13 cliques below cover all stocks. A selection can take at most one stock per clique.','Aşağıdaki 13 klik tüm hisseleri kapsıyor. Her klikten en fazla bir hisse seçilebilir.'))+list(d.cover)][tab],
 t('We use exact include/exclude search with memoization for the independent set and DSATUR with a matching clique bound for colouring. Both use E > 0, regardless of returns. Results describe historical links only. Future events and simultaneous tradability are outside this test.','Bağımsız küme için sonuçları saklayan tam dahil et / dışla araması, renklendirme için DSATUR ve eşit boyutlu klik kanıtı kullanıyoruz. İkisi de getiriden bağımsız olarak E > 0 koşuluna dayanıyor. Gelecekteki haberler ve eşzamanlı işlem yapılabilirlik bu testin dışında.')+
 table([t('Stock','Hisse'),t('Basket','Sepet'),t('Events','Olaylar')],ids.map((s,i)=>[s,d.baskets.findIndex(a=>a.includes(i))+1,events.filter(e=>e.related.includes(s)).length]))]
}
function stability(){
 const tree=tab===2?c.signedTree:c.news,a=c.pilot.rows[0],p=c.matched.rows[0],n=c.eligible.length
 return [t('Do the relationships persist?','İlişkiler zamanla korunuyor mu?'),
 t('We require at least three shared events and a nonzero net sign in each period. The 2010–2015 graph has ','Her iki dönemde de en az üç ortak olay ve sıfırdan farklı net işaret arıyoruz. 2010–2015 grafında bu koşulu sağlayan ')+n+t(' eligible pairs. Only GARAN–ISCTR qualifies in both 2010–2013 and 2014–2015.',' çift var. 2010–2013 ve 2014–2015 dönemlerinin ikisinde de yalnızca GARAN–ISCTR bu koşulu sağlıyor.'),
 t('6 of 30 tree edges match','30 ağaç kenarının 6’sı ortak'),
 t('We compared the shared-news and price-correlation trees for 2010–2015. This measures similarity within one period.','2010–2015 döneminde ortak haber ve fiyat korelasyonu ağaçlarını karşılaştırdık. Bu sonuç tek dönem içindeki benzerliği ölçüyor.'),
 switcher(t(['Pilot split','News MST','Signed MST'],['Ön test','Haber MST','İşaretli MST']))+
 (!tab?`<h3>2010–2013 → 2014–2015</h3>`+caption(t('An exploratory split inside the pilot. Only GARAN–ISCTR qualifies in both periods.','Pilot içinde yapılan ek test. İki dönemde de yalnızca GARAN–ISCTR koşulları sağlıyor.'))+
 table(['GARAN – ISCTR','2010–13','2014–15'],[['W',sign(a[2]),sign(a[3])],['ρ',p[2].toFixed(3),p[3].toFixed(3)]])+
 note(t('Both signs stay positive. One pair cannot establish general stability. Across the full price baseline, 462 of 465 correlations keep their sign.','İki işaret de pozitif kalıyor. Tek çift genel kararlılığı kanıtlamaz. Fiyat grafının tamamında 465 korelasyonun 462’si işaretini koruyor.')):
 `<h3>${t('Shared tree edges','Ortak ağaç kenarları')} · ${tree.common.length} / ${tree.news.length}</h3>`+bar([tree.common.length,tree.news.length-tree.common.length],[blue,'#dce4f2'])+chips(tree.common.map(edge),'large')+
 note((tab===1?t('31 stocks. News cost = 1/E.','31 hisse. Haber maliyeti = 1/E.'):t('12 active stocks. Signed cost = −W on nonzero edges.','12 aktif hisse. Sıfır olmayan kenarlarda maliyet = −W.'))+' '+t('Price distance = √(2(1−ρ)). Kruskal breaks ties by ticker order. Other optimal trees may overlap differently.','Fiyat uzaklığı = √(2(1−ρ)). Kruskal eşitlikleri hisse kodu sırasıyla çözüyor. Diğer optimal ağaçlarda örtüşme değişebilir.'))),
 t('We compute Pearson correlations of daily raw log returns over at least 60 common consecutive-session observations per pair. We use all available histories of the pilot stocks, including dates outside index membership. The three-event rule applies to sign stability only.','Her çiftte en az 60 ortak günlük logaritmik getiriyle Pearson korelasyonu hesaplıyoruz. Ham fiyat serilerini üyelik dönemi dışında da kullanıyoruz. Üç olay koşulu sadece işaret kararlılığı testi için geçerli.')+
 (tab?table(['MST · '+(tab===1?'E':'W'),'MST · ρ'],tree.news.map((x,i)=>[edge(x),edge(tree.price[i])])):table([t('Eligible pair','Uygun çift'),'E','W','C'],c.eligible.map(([i,j,w,k])=>[edge([i,j]),d.E[i][j],sign(w),k])))]
}

const pages=[links,reactions,projection,clusters,balance,baskets,stability]
function render(){
 document.documentElement.lang=lang
 const labels=sections(),end=step===7
 const [problem,intro,answer,why,visual,more]=end?[]:pages[step]()
 const next=t(['Measure each stock’s response','Turn events into stock pairs','Find groups in shared news','Test the signs for consistency','Select stocks without shared news','Compare periods and trees','Review all seven results'],['Hisselerin tepkisini ölç','Haberlerden hisse çiftlerine geç','Ortak haberlerden grupları bul','İşaretlerin tutarlılığını test et','Ortak habersiz hisseleri seç','Dönemleri ve ağaçları karşılaştır','Yedi adımın sonuçlarını gör'])
 const pdf=`<a href="methodology.pdf" target="_blank">${t('Methodology','Metodoloji')} PDF ↗</a>`
 app.innerHTML=`<header><div class="wrap"><button class="brand" data-step="0"><svg viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="${blue}"/><path d="M10 12L29 20L10 28Z" stroke="white" fill="none" stroke-width="1.7"/><g fill="white"><circle cx="10" cy="12" r="4"/><circle cx="10" cy="28" r="4"/><circle cx="29" cy="20" r="4"/></g></svg>Graph Lab <small>BIST 30</small></button>
 <div class="tools">${pdf}<a href="#8">${t('Results','Sonuçlar')}</a><div class="switch">${['en','tr'].map(k=>`<button data-lang="${k}" class="${lang===k?'on':''}" aria-pressed="${lang===k}">${k.toUpperCase()}</button>`).join('')}</div></div></header>
 <div class="wrap"><nav>${labels.map((l,i)=>`<button data-step="${i}" class="${i===step?'active':i<step?'past':''}" ${step===i?'aria-current="step"':''}><i>${i<step?'✓':i+1}</i>${l}</button>`).join('<b></b>')}</nav>
 <main>${[2,4,6,7].includes(step)?`<div class="mode row"><span>${t('Signed graph','İşaretli graf')} · ${filtered?t('Overlapping windows excluded per pair','Çift bazında çakışmalar elendi'):t('All valid responses','Tüm geçerli tepkiler')}</span><div class="switch"><button class="${filtered?'':'on'}" data-mode="0">PDF · MᵀM</button><button class="${filtered?'on':''}" data-mode="1">${t('Overlap filter','Çakışma filtresi')}</button></div></div>`:''}${end?`<article style="padding-bottom:0"><div class="tag">BIST 30 · 2010–2015</div><h1>${t('Results at a glance','Tüm sonuçlar')}</h1></article><div class="resultgrid">${pages.map((fn,i)=>{const a=fn();return `<button data-step="${i}"><div class="tag">0${i+1} · ${labels[i]} ↗</div><strong>${a[2]}</strong>${a[3]}</button>`}).join('')}<div class="note">${t('Scope · Sampled historical associations. Raw prices are provisional.','Kapsam · Seçilmiş tarihsel ilişkiler. Ham fiyat sonuçları geçici.')}</div></div>`:
 `<div class="stage"><article><div class="tag">${t('Step','Adım')} 0${step+1} / 07　·　2010–2015</div><h1>${problem}</h1><p>${intro}</p><div class="answer"><div class="tag">${t('Actual solution','Çözüm')}</div><strong>${answer}</strong><p>${why}</p></div></article><section>${visual}</section></div>`}
 <div class="actions"><button data-step="${step-1}" ${step===0?'disabled':''}>←　${t('Back','Geri')}</button><div class="next"><span>${next[step]||''}</span><button class="primary" data-step="${end?0:step+1}">${end?t('Start over','Başa dön'):step===6?t('Results','Sonuçlar'):t('Next Step','Sonraki Adım')}<b>→</b></button></div></div></main>
 ${end?'':`<details><summary>${t('Method & evidence','Yöntem ve veriler')}</summary><p>${more}</p></details>`}
 <footer><span>CE 608 · Bilal Emir Uçar &amp; Cenk Tuna</span><div class="tools">${pdf}</div></footer></div>`
 const current=app.querySelector('nav .active')
 if(current)current.parentNode.scrollLeft=current.offsetLeft-window.innerWidth/2+current.clientWidth/2
}
function route(){
 step=Math.max(0,Math.min(7,(parseInt(location.hash.slice(1),10)||1)-1))
 tab=0
 render()
 window.scrollTo(0,0)
}
function go(i){
 if(i<0||i>7)return
 if(location.hash==='#'+(i+1))route()
 else location.hash=i+1
}
app.onclick=e=>{
 const el=e.target.closest('button,[data-event]')
 if(!el)return
 const a=el.dataset
 if(a.step!=null)return go(+a.step)
 if(a.mode!=null){
  filtered=a.mode==='1'
  d=filtered?source:{...source,...source.raw}
  c=d.comparison
 }
 if(a.lang){lang=a.lang;localStorage.setItem('guideLang',lang)}
 if(a.tab!=null)tab=+a.tab
 if(a.event!=null)event=+a.event
 render()
 if(a.event!=null)app.querySelector('[data-event="'+event+'"]').focus({preventScroll:true})
}
app.onchange=e=>{
 if(e.target.id==='reaction')response=+e.target.value
 if(e.target.id==='pair')pair=+e.target.value
 render()
 document.getElementById(e.target.id)?.focus({preventScroll:true})
}
window.onkeydown=e=>{
 if(e.target.closest('select,input,textarea')||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='ArrowRight')go(step+1)
 if(e.key==='ArrowLeft')go(step-1)
 if(e.target.closest('[data-event]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
}
window.onhashchange=route
route()
