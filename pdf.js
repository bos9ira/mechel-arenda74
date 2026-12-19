async function pdf(i,btn){
 btn.disabled=true;btn.textContent='Готовим PDF…'
 try{
 const o=items[i],doc=new window.jspdf.jsPDF({compress:true})
 let font=await (await fetch('600.ttf')).arrayBuffer(),str=''
 for(let b of new Uint8Array(font))str+=String.fromCharCode(b)
 doc.addFileToVFS('Manrope.ttf',btoa(str));doc.addFont('Manrope.ttf','Manrope','normal');doc.setFont('Manrope')
 const loadImg=async path=>{let m=new Image();m.src=path;await m.decode();return m}
 let logo=await loadImg('logo.png'),y
 function head(newpage=false){
 if(newpage)doc.addPage()
 doc.setFillColor(12,44,96).rect(0,0,210,25,'F');doc.addImage(logo,'PNG',14,7,40,10.5)
 doc.setTextColor(255).setFontSize(11).text('Аренда недвижимости     /     '+date(today()),196,15,{align:'right'})
 doc.setTextColor(43,75,124).setFontSize(10).text('Илья     ·     8 968 127-77-72     ·     ilyaShulga@mechel.ru',14,284)
 doc.text(String(doc.getNumberOfPages()),196,284,{align:'right'});y=39}
 function line(s,size=11,blue=false){
 if(!s)return
 doc.setFontSize(size)
 for(let row of doc.splitTextToSize(s,181)){
 if(y+size*.43>276)head(true)
 doc.setFontSize(size);doc.setTextColor(...(blue?[16,79,196]:[24,38,61]));doc.text(row,14,y);y+=size*.45}y+=2}
 async function photo(k,x,top,w,h){
 let im=await loadImg(k+'.webp'),c=document.createElement('canvas'),s=Math.min(w/im.width,h/im.height),a=im.width*s,b=im.height*s
 c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0)
 doc.addImage(c.toDataURL('image/jpeg',.91),'JPEG',x+(w-a)/2,top+(h-b)/2,a,b)}
 head();line(o.title+' · '+size(o),20);line(addr(o),13);line(cost(o)+(o.price?' в месяц    /    '+sqm(o):''),16,true);line(status(o))
 let pics=o.photos.filter((_,j)=>j!==o.plan).slice(0,3)
 if(pics.length){if(y>193)head(true);let w=184/pics.length;for(let j=0;j<pics.length;j++)await photo(pics[j],14+j*w,y,w-2,70);y+=80}
 line(o.info);for(let [k,v] of Object.entries(o.facts))line(k+'  ·  '+v);line(o.more);line('Наличие и условия уточняйте в отделе аренды.',10,true)
 if(o.plan!=null){head(true);line('Планировка',19);line(addr(o));await photo(o.photos[o.plan],14,y,182,270-y)}
 download(doc.output('blob'),o.id+'.pdf');log('pdf',o.id)
 }catch(e){say('Не удалось создать PDF. Проверьте фото и повторите.');console.error(e)}finally{btn.disabled=false;btn.textContent='Скачать КП в PDF'}
}
