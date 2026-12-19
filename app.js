const statuses=['Свободно','Освободится','Забронировано','Сдано','Уточняется']
const $=q=>document.querySelector(q),icons={
heart:'M20 5c-2.5-2.3-6-1.6-8 1-2-2.6-5.5-3.3-8-1-3 3-2.1 7 0 9l8 7 8-7c2.1-2 3-6 0-9Z',
phone:'M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q0 3-4 2Q5 18 3 7q-1-4 2-4Z',
pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
building:'M3 21h18M5 21V3h10v18m0-14h5v14M8 7h1m2 0h1m-4 4h1m2 0h1m-4 4h1m2 0h1m-3 6v-3h2v3',
area:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6m4 2L17 7m-5 0h5v5M7 12v5h5',
wallet:'M20 10V7H5a2 2 0 0 1 0-4h13v4M3 5v13a2 2 0 0 0 2 2h15v-4m1-5h-5a2.5 2.5 0 0 0 0 5h5Z',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7Z',map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',close:'M5 5l14 14M19 5 5 19',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('i').forEach(el=>el.innerHTML=icon(el.dataset.i))
let map,markers,fav=false,geo=false,chosen=[],current,index,slide,shown
try{chosen=JSON.parse(localStorage.mechel||'[]')}catch{}
function heart(i){return '<button class="save '+(chosen.includes(i)?'active':'')+'" aria-label="В избранное" aria-pressed="'+chosen.includes(i)+'" onclick="save('+i+')">'+icon('heart')+'</button>'}
function save(i){chosen=chosen.includes(i)?chosen.filter(n=>n!==i):[...chosen,i];try{localStorage.mechel=JSON.stringify(chosen)}catch{}render()}
const closeBtn='<button class="close" aria-label="Закрыть" onclick="this.closest(\'dialog\').close()">'+icon('close')+'</button>'
const stage=`<div class="stage"><button class="step prev" aria-label="Назад" onclick="change(-1)">${icon('prev')}</button><img alt=""><button class="step" aria-label="Далее" onclick="change(1)">${icon('next')}</button></div>`
let db,items,stats,settings,checked=[],timer
const panel=$('#panel'),sub=$('#sub'),detail=$('#detail'),viewer=$('#viewer'),cards=$('#cards'),form=$('form')
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';'),num=n=>Number(n).toLocaleString('ru-RU'),size=o=>num(o.area)+' м²',cost=o=>o.price?num(o.price)+' ₽':'По запросу',sqm=o=>o.price?num(Math.round(o.price/o.area))+' ₽/м² в месяц':'',rate=o=>`<div class="cost">${cost(o)}${o.price?'<span> / мес.</span>':''}</div><div class="unit">${sqm(o)}</div>`
const today=()=>new Date(Date.now()+18e6).toISOString().slice(0,10),date=d=>d?d.split('-').reverse().join('.'):'',url=o=>new URL('?object='+o.id,document.baseURI).href,addr=o=>o.city+', ул. '+o.address,status=o=>o.status+(o.status==='Освободится'?' '+date(o.free):''),badge=o=>`<span class="badge s${statuses.indexOf(o.status)}">${esc(status(o))}</span>`
function say(s){let t=$('#toast');(document.querySelector('dialog:modal:last-of-type')||[sub,viewer,panel,detail].find(d=>d.open)||document.body).append(t);t.textContent=s;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>{t.hidden=true;document.body.append(t)},3400)}
function log(){}
async function start(){try{
items=[{"type":"Офис","title":"Офисный этаж","address":"Сталеваров, 54","area":433.7,"price":141720,"pos":[55.2544,61.4027],"photos":["02-kabinet","01-pustoy","03-kabinet","04-kabinet","05-koridor","06-plan"],"plan":5,"info":"Весь третий этаж с 12 кабинетами площадью от 10,8 до 64,3 м². Можно разместить все отделы компании на одном этаже. Аренда части этажа обсуждается.","facts":{"Этаж":"3-й, целиком","Площадь кабинетов":"236,2 м²","Ставка за кабинеты":"600 ₽/м² в месяц","Высота потолков":"3 м","Парковка":"Бесплатная уличная","Залог":"Без залога"},"more":"В стоимость входят коридоры и общие зоны без дополнительной платы. На этаже есть санузел, в кабинетах пластиковые окна, в части из них установлены кондиционеры. Возможны арендные каникулы. Условия по мебели и коммунальным платежам уточняйте при обращении.","avito":"https://www.avito.ru/chelyabinsk/kommercheskaya_nedvizhimost/ofisnyy_etazh_4337_m_8613597809","id":"stalevarov-54","city":"Челябинск","status":"Уточняется"},{"type":"Склад","title":"Склад-гараж","address":"Алчевская, 12","area":115.1,"price":33570,"pos":[55.25,61.3861],"photos":["garage","9-001","9-004","9-003"],"plan":3,"info":"Холодный гараж № 16 на охраняемой территории. Помещение подходит для хранения материалов и стоянки техники.","facts":{"Высота":"4,5–5 м","Электроснабжение":"Постоянное","Отопление":"Без отопления","Территория":"Охраняемая"},"more":"В галерее представлены боксы комплекса. Уточните доступность конкретного гаража перед просмотром.","id":"alchevskaya-12","city":"Челябинск","status":"Уточняется"},{"type":"Свободное назначение","title":"Помещение с отдельным входом","address":"Богдана Хмельницкого, 14","area":51.5,"price":25000,"pos":[55.2587,61.3921],"photos":["8-000","1000243833","1000243831","1000243832","1000243835","1000243838","8-002"],"plan":6,"info":"Два кабинета с отдельным входом со двора. Здание находится на оживлённом перекрёстке, рядом со сквером, детским парком и ледовым дворцом.","facts":{"Кабинеты":"2","Санузел":"В помещении","Подсобное помещение":"Есть","Коммуникации":"Центральные"},"id":"khmelnitskogo-14","city":"Челябинск","status":"Уточняется"},{"type":"Склад","title":"Склад красок и масел","address":"Мраморная","area":236.7,"price":0,"pos":[55.237877,61.454753],"photos":["red","warehouse","6-001","6-002"],"info":"Территория Челябинского электродного завода. На фотографиях показана база. Наличие помещения и ставку по нему необходимо уточнить.","facts":{"Мощность на здание":"10–30 кВт","Коммунальные платежи":"Отдельно"},"more":"На карте отмечен ориентир на территории завода. Согласуйте место встречи перед поездкой.","id":"mramornaya-236","city":"Челябинск","status":"Уточняется","hidden":false},{"type":"Офис","title":"Офисный блок","address":"2-я Павелецкая, 26","area":264,"price":82500,"pos":[55.268,61.408482],"photos":["7-000","7-003","7-001"],"plan":2,"info":"Кабинетная планировка в административном здании. В пешей доступности остановки, столовая, магазин и спортзал.","facts":{"Этаж":"3-й","Аренда по частям":"Возможна","Коммунальные платежи":"Отдельно"},"more":"Помещения сдаются в состоянии после выезда предыдущего арендатора.","id":"paveletskaya-26","city":"Челябинск","status":"Уточняется"},{"type":"Свободное назначение","title":"Помещение в цоколе","address":"Липецкая, 12","area":92.3,"price":19383,"pos":[55.2562,61.3849],"photos":["4-000","4-003","4-002"],"plan":2,"info":"Помещение со смешанной планировкой и отдельным входом с улицы в жилом доме в центре микрорайона.","facts":{"Этаж":"Цокольный","Коммуникации":"Центральные","Вход":"Отдельный","Коммунальные платежи":"Включены"},"id":"lipetskaya-12","city":"Челябинск","status":"Уточняется"},{"type":"Склад","title":"Склад запчастей","address":"Мраморная","area":576,"price":0,"pos":[55.237877,61.454753],"photos":["warehouse","red","6-001","6-002"],"info":"Территория Челябинского электродного завода. На фотографиях показана база. Наличие помещения и ставку по нему необходимо уточнить.","facts":{"Мощность на здание":"10–30 кВт","Коммунальные платежи":"Отдельно"},"more":"На карте отмечен ориентир на территории завода. Согласуйте место встречи перед поездкой.","id":"mramornaya-1","city":"Челябинск","status":"Уточняется","hidden":false}];db={items,hero:"8-000"};
 const i=items.findIndex(o=>o.id===new URLSearchParams(location.search).get('object')&&!o.hidden)
 if(i>=0)$('#city').value=items[i].city
 render();if(i>=0)openItem(i);else if(location.search.includes('object='))say('Объект не представлен в каталоге')
 }catch(e){cards.innerHTML='<div class="empty">Не удалось загрузить данные. <button class="primary" onclick="location.reload()">Попробовать снова</button></div>'}}
function mode(m){geo=m;render();$('#catalog').scrollIntoView()}
function reset(){fav=false;form.reset();$('#availability').value='';$('#city').value='Все города';render()}
$('#reset').onclick=reset
$('#favs').onclick=()=>{let on=!fav;reset();fav=on;mode(false)}
form.onsubmit=e=>{e.preventDefault();fav=false;mode(geo)}
form.onchange=$('#sort').onchange=$('#city').onchange=$('#availability').onchange=()=>render()
function render(){
 if(!items)return
 $('.hero').style.setProperty('--photo','url("'+db.hero+'.webp")')
 const a=+$('#area').value,p=+$('#price').value,t=$('#type').value,s=$('#availability').value,c=$('#city').value,k=$('#sort').value
 shown=items.map((o,i)=>i).filter(i=>{let o=items[i];return !o.hidden&&(!fav||chosen.includes(i))&&(!p||o.price>0&&o.price<=p)&&(!t||t===o.type)&&(!s||o.status===s)&&(c==='Все города'||o.city===c)&&(!a||(o.area>[0,0,100,250,500][a]&&o.area<=[0,100,250,500,Infinity][a]))})
 const by=o=>k==='rate'?o.price/o.area||Infinity:k==='price'?o.price||Infinity:k==='area'?o.area:-(o.created||0)
 if(k)shown.sort((a,b)=>by(items[a])-by(items[b]))
 checked=checked.filter(i=>!items[i].hidden)
 $('#heading').textContent=fav?'Избранное':'Каталог объектов';$('small').textContent=shown.length
 $('#favs b').hidden=!chosen.length;$('#favs b').textContent=chosen.length;$('#favs').classList.toggle('active',fav);$('#reset').hidden=!(p||t||a||fav||s||!shown.length);$('#reset').textContent=fav?'Все объекты':'Сбросить фильтры'
 $('#list').setAttribute('aria-pressed',!geo);$('#geo').setAttribute('aria-pressed',geo);$('#map').hidden=!geo||!shown.length
 $('#compare').textContent='Сравнение'+(checked.length?' · '+checked.length:'')
 cards.innerHTML=shown.map(i=>{let o=items[i];return `<article class="card"><button class="open" onclick="openItem(${i})"><div class="pic"><img src="${o.photos[0]}.webp" alt="${esc(o.title)}"><span class="tag">${esc(o.type)}</span><span class="count">1 / ${o.photos.length}</span></div><div class="desc">${badge(o)}<strong>${esc(o.title)}, ${size(o)}</strong><p>${icon('pin')}${esc(addr(o))}</p>${rate(o)}</div></button>${heart(i)}${o.photos.length>1?[-1,1].map(n=>`<button aria-label="${n<0?'Предыдущее':'Следующее'} фото" class="flip ${n<0?'left':''}" onclick="flip(this,${i},${n})">${icon(n<0?'prev':'next')}</button>`).join(''):''}<div class="actions"><button onclick="toggleCmp(${i})">${checked.includes(i)?'✓ В сравнении':'Сравнить'}</button><button onclick="share(${i})">Поделиться</button></div></article>`}).join('')||'<div class="empty">'+(fav?'Нет подходящих объектов в избранном':'Подходящих предложений пока нет')+'<button class="primary" onclick="reset()">Все объекты</button></div>'
 if(geo&&shown.length)drawMap()
}
function flip(el,i,n){const c=el.closest('article'),arr=items[i].photos,j=(+(c.dataset.photo||0)+n+arr.length)%arr.length;c.dataset.photo=j;c.querySelector('img').src=arr[j]+'.webp';c.querySelector('.count').textContent=(j+1)+' / '+arr.length}
function drawMap(){
 if(!map){map=L.map('map',{scrollWheelZoom:false,zoomSnap:.25,minZoom:3,maxZoom:18});L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);markers=L.layerGroup().addTo(map)
 const ctl=L.control({position:'topright'});ctl.onAdd=()=>{let btn=document.createElement('button');btn.className='expand';btn.textContent='Развернуть';L.DomEvent.disableClickPropagation(btn);btn.onclick=()=>{let big=$('#map').classList.toggle('big');btn.textContent=big?'Свернуть':'Развернуть';map.invalidateSize()};return btn};ctl.addTo(map)}
 map.invalidateSize();markers.clearLayers()
 let groups={};for(let i of shown)(groups[items[i].pos.join(',')]??=[]).push(i)
 for(let ids of Object.values(groups)){
 let o=items[ids[0]],label=ids.length>1?ids.length+' предл.':cost(o)
 L.marker(o.pos,{icon:L.divIcon({className:'marker',iconSize:[0,0],html:'<button aria-label="'+esc(o.address)+', '+label+'">'+label+'</button>'}),title:o.address}).on('click',()=>ids.length===1?openItem(ids[0]):popup(panel,o.address,ids.map(i=>`<button class="line" onclick="panel.close();openItem(${i})">${esc(items[i].title)} · ${size(items[i])} · ${cost(items[i])}</button>`).join(''))).addTo(markers)}
 map.fitBounds(shown.map(i=>items[i].pos),{padding:[65,58],maxZoom:16,animate:false})
}
function toggleCmp(i){checked=checked.includes(i)?checked.filter(n=>n!==i):checked.concat(i);render()}
function comparison(){let rows=['Площадь','В месяц','Ставка','Статус',...new Set(checked.flatMap(i=>Object.keys(items[i].facts)))]
 popup(panel,'Сравнение',!checked.length?'Нажмите «Сравнить» под интересующими помещениями.':`<div class="scroll"><table><tr><th>Объекты</th>${checked.map(i=>`<th><button onclick="panel.close();openItem(${i})">${esc(items[i].address)} · ${esc(items[i].title)}</button><button onclick="toggleCmp(${i});comparison()">Убрать</button></th>`).join('')}</tr>${rows.map((r,j)=>'<tr><td>'+esc(r)+'</td>'+checked.map(i=>{let o=items[i];return '<td>'+esc([size(o),cost(o),sqm(o),status(o)][j]||o.facts[r]||'–')+'</td>'}).join('')+'</tr>').join('')}</table></div>`)}
async function share(i){let u=url(items[i]);try{await navigator.clipboard.writeText(u);say('Ссылка скопирована. Доступ только у владельца')}catch{popup(sub,'Ссылка для владельца','<input readonly onclick="this.select()" value="'+u+'">')}}
function popup(d,title,body){d.innerHTML=closeBtn+'<div class="inside"><h2>'+esc(title)+'</h2>'+body+'</div>';if(!d.open)d.showModal();d.scrollTop=0}
function openItem(i){
 index=i;let o=current=items[i];slide=0;log('view',o.id)
 history.replaceState(null,'',url(o));document.title=o.title+' · '+addr(o)
 detail.innerHTML=closeBtn+`<div class="layout"><div class="gallery">${stage}<div class="thumbs">${o.photos.map((f,j)=>`<button onclick="show(${j})" aria-label="Фото ${j+1}"><img src="${f}.webp" alt=""></button>`).join('')}</div></div><div class="details">${badge(o)}<h2>${esc(o.title)}, ${size(o)}</h2><button class="address" onclick="locate()">${icon('pin')}${esc(addr(o))}</button>${rate(o)}<div class="actions"><button onclick="share(index)">Поделиться</button><button onclick="pdf(index,this)">Скачать КП в PDF</button></div><button class="primary" onclick="lead(index)">Запросить просмотр по почте</button><p>${esc(o.info)}</p>${Object.entries(o.facts).map(([k,v])=>'<div class="row"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')}<p>${esc(o.more)}</p>${o.plan!=null?'<button onclick="zoom(current.plan)">'+icon('area')+'Планировка</button>':''}${o.tour?'<button onclick="tour()">Панорама 360°</button>':''}<a href="https://yandex.ru/maps/?rtext=~${o.pos.join(',')}" target="_blank" rel="noopener">${icon('map')}Построить маршрут</a>${o.avito?'<a target="_blank" rel="noopener" href="'+esc(o.avito)+'">Объявление на Авито</a>':''}<a onclick="log('phone',current.id)" href="tel:+79681277772">${icon('phone')}Илья · 8 968 127-77-72</a><a onclick="log('mail',current.id)" href="mailto:ilyaShulga@mechel.ru?subject=${encodeURIComponent('Аренда, '+addr(o))}">Написать в отдел аренды</a></div></div>`
 detail.querySelector('.stage img').onclick=()=>zoom(slide);detail.showModal();detail.scrollTop=0;show(0)
}
detail.onclose=()=>{history.replaceState(null,'','./');document.title='Мечел | Аренда недвижимости'}
function tour(){popup(sub,'Панорама 360°','<div id="pano" style="height:65vh"></div>');let v=pannellum.viewer('pano',{type:'equirectangular',panorama:current.tour+'.webp',autoLoad:true});sub.addEventListener('close',()=>v.destroy(),{once:true})}
function locate(){detail.close();mode(true);map.setView(current.pos,16,{animate:false})}
function zoom(n){viewer.innerHTML=closeBtn+stage+'<p></p>';viewer.querySelector('img').onclick=()=>viewer.close();viewer.showModal();show(n)}
function change(n){show((slide+n+current.photos.length)%current.photos.length)}
function show(n){slide=n;document.querySelectorAll('dialog[open] .stage img').forEach(el=>{el.src=current.photos[n]+'.webp';el.alt=current.address+' · '+(n===current.plan?'Планировка':'Фото '+(n+1))});document.querySelectorAll('.thumbs button').forEach((el,j)=>el.classList.toggle('current',j===n));if(viewer.open)viewer.querySelector('p').textContent=(n+1)+' / '+current.photos.length}
document.onkeydown=e=>{if(!sub.open&&detail.open&&['ArrowLeft','ArrowRight'].includes(e.key))change(e.key==='ArrowLeft'?-1:1)}
for(let dialog of [detail,viewer]){dialog.onclick=e=>{if(e.target===dialog)dialog.close()};let x;dialog.ontouchstart=e=>x=e.touches[0].clientX;dialog.ontouchend=e=>{if(e.target.closest('.stage')&&Math.abs(e.changedTouches[0].clientX-x)>60)change(e.changedTouches[0].clientX>x?-1:1)}}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function lead(i){
 const o=items[i],subject=o?'Просмотр · '+addr(o)+' · '+size(o):'Подбор помещения'
 location.href='mailto:ilyaShulga@mechel.ru?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(o?'Здравствуйте! Хочу договориться о просмотре помещения. '+url(o):'Здравствуйте! Помогите подобрать помещение. Город, площадь и бюджет: ')
}
