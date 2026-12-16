const $=s=>document.querySelector(s), main=$('main')
const money=n=>'$ '+n.toLocaleString('es-AR',{maximumFractionDigits:2})
// Los avisos animados los define js/efectos.js; sin ese archivo se usa la alerta del navegador.
const notify=(m,kind)=>window.toast?window.toast(m,kind):alert(m)
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icons={
 search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
 user:'M20 21v-2q0-5-8-5t-8 5v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 cart:'M1 3h3l3 13h12l3-10H5M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 truck:'M2 17V5h13v12H9m6-9h4l3 5v4h-2M7 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 card:'M2 5h20v14H2zM2 10h20M6 15h4',percent:'M5 19L19 5M10 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)))
// Ilustración vectorial del equipo. Los tonos y las ondas cambian según el modelo.
let serial=0
function art(p,hero=false){
 if(!hero)return `<img class="machine" src="${p.image}" alt="${p.name}">`
 const u='n'+serial++, fill=k=>'url(#'+u+k+')'
 const lines=Array.from({length:76},(_,i)=>'<path d="M0 '+(95+i*3)+' C230 '+(460-i*5)+' 345 '+(-210+i*6)+' 650 '+(158+i*1.4)+'"/>').join('')
 return `<svg class="machine" role="img" aria-label="Ilustración de ${p.name}" viewBox="0 0 650 400">
 <defs>
 <linearGradient id="${u}metal"><stop stop-color="#505978"/><stop offset=".1" stop-color="#b7c1d7"/><stop offset=".45" stop-color="#687287"/><stop offset=".94" stop-color="#bcc7de"/><stop offset="1" stop-color="#485066"/></linearGradient>
 <linearGradient id="${u}waves" x2="1" y2=".25"><stop stop-color="${p.a}"/><stop offset=".48" stop-color="#f2eaff"/><stop offset="1" stop-color="${p.b}"/></linearGradient>
 <radialGradient id="${u}wall" cx="35%" cy="75%" r="78%"><stop stop-color="${p.a}"/><stop offset=".49" stop-color="#231361"/><stop offset="1" stop-color="#070c21"/></radialGradient>
 <linearGradient id="${u}shine"><stop stop-color="white" stop-opacity="0"/><stop offset=".6" stop-color="#d6fcff" stop-opacity=".24"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
 <pattern id="${u}keys" width="29" height="20" patternUnits="userSpaceOnUse"><rect width="26" height="17" rx="3" fill="#151a2a" stroke="#959db2"/></pattern>
 </defs>
 <g class="lid"><g transform="translate(68 13) skewX(-4)">
 <rect width="526" height="310" rx="14" fill="#0b0c15" stroke="${fill('metal')}" stroke-width="3"/>
 <circle cx="263" cy="6" r="2" fill="#52668e"/>
 <svg x="10" y="11" width="506" height="285" viewBox="0 0 650 366" overflow="hidden">
 <rect width="650" height="366" fill="${fill('wall')}"/>
 <g class="wallpaper">
 <g fill="none" stroke="${fill('waves')}" stroke-width="2" opacity=".85" transform="translate(0 ${p.id*6})">${lines}</g>
 <g fill="none" stroke="${fill('waves')}" opacity=".42" transform="translate(650 400) rotate(180)">${lines}</g>
 </g>
 <rect class="power-on" width="650" height="366" fill="#070c19" opacity="0"/>
 <g class="reflection" opacity="0"><rect x="-280" width="260" height="366" transform="skewX(-22)" fill="${fill('shine')}"/></g>
 </svg></g></g>
 <path fill="${fill('metal')}" d="M46 321H572L641 373Q640 385 622 385H26Q9 385 8 373Z"/>
 <path fill="#252c41" d="M8 373H641L635 379H13Z"/>
 <g transform="matrix(1 0 .3 .32 60 325)"><rect width="493" height="98" fill="${fill('keys')}"/><rect x="174" y="100" width="156" height="42" rx="5" fill="#848ea3" stroke="#464c65"/></g></svg>`
}
function readCart(){
 try{
  const saved=JSON.parse(localStorage.getItem('pp-store-cart')||'{}')
  return Object.fromEntries(products.filter(p=>Number.isInteger(saved[p.id])&&saved[p.id]>0&&saved[p.id]<=10).slice(0,2).map(p=>[p.id,saved[p.id]]))
 }catch{return {}}
}
let cart=readCart(), compare=[], user=localStorage.getItem('portatilpro_token')?localStorage.getItem('portatilpro_user'):'', route, params
const selected=()=>products.filter(p=>cart[p.id]>0)
const total=()=>selected().reduce((n,p)=>n+p.price*cart[p.id],0)
function badge(){localStorage.setItem('pp-store-cart',JSON.stringify(cart));$('#count').textContent=selected().reduce((n,p)=>n+cart[p.id],0)}
function card(p){return `<article><a href="#producto?id=${p.id}"><div class="picture"><small>${p.uso}</small>${art(p)}</div><h3>${p.name}</h3></a><p>${p.cpu} · ${p.ram} GB · ${p.ssd} GB SSD</p><strong>${money(p.price)}</strong><div class="row"><a class="btn" href="#producto?id=${p.id}">Ver detalles →</a><button class="light" data-add="${p.id}" aria-label="Agregar ${p.name} al carrito">${icon('cart')}</button></div>${route==='catalogo'?`<label><input type="checkbox" data-compare="${p.id}" ${compare.includes(p.id)?'checked':''}> Comparar</label>`:''}</article>`}
const benefits=()=>`<section class="benefits">${[['truck','Envío gratis','En compras mayores a $500.000'],['card','Medios de pago','Tarjeta, transferencia o contra entrega'],['percent','Promociones','Consultá antes de comprar']].map(([i,t,d])=>`<a href="#ofertas">${icon(i)}<div><b>${t}</b><small>${d}</small></div></a>`).join('')}</section>`
function home(){return `<section class="hero showcase"><div><em>PORTÁTILPRO &nbsp; / &nbsp; NOTEBOOKS</em><h1>Potencia que<br><span>te acompaña.</span></h1><p>Encontrá tu próxima notebook para estudiar, trabajar, crear o jugar.</p><div class="row"><a class="btn" href="#catalogo">Explorar catálogo →</a><a class="secondary" href="#ofertas">Ver promociones</a></div></div><a class="featured-device" href="#producto?id=0">${art(products[0],true)}</a>
<button type="button" id="motion" aria-label="Pausar animación" title="Pausar animación">
<svg aria-hidden="true" viewBox="0 0 24 24"><path class="pause" d="M8 5v14M16 5v14" stroke-width="3"/><path class="play" d="M6 4L19 12 6 20Z" fill="currentColor"/></svg></button></section>${benefits()}<div class="row"><h2>Notebooks destacadas</h2><a href="#catalogo">Ver todas →</a></div><div class="grid">${products.slice(0,3).map(card).join('')}</div>`}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function catalog(){
 const q=params.get('q')||''
 const opts=(k,title,values)=>`<label>${title}<select name="${k}"><option value="">Todos</option>${values.map(v=>`<option ${params.get(k)===String(v)?'selected':''}>${v}</option>`).join('')}</select></label>`
 const list=products.filter(p=>['uso','cpu','ram'].every(k=>!params.get(k)||params.get(k)===String(p[k]))&&(!params.get('max')||p.price<=+params.get('max'))&&norm(q).trim().split(/\s+/).every(term=>norm(p.name+' '+p.spec+' '+p.cpu+' '+p.uso+' '+p.ram+' GB '+p.ssd+' SSD notebook').includes(term)))
 if(params.get('orden'))list.sort((a,b)=>(a.price-b.price)*Number(params.get('orden')))
 return `<h1>Notebooks${q?' · '+escapeText(q):''}</h1><div class="layout"><form id="filters" class="panel"><div class="row"><b>Filtros</b><a href="#catalogo">Limpiar</a></div>${opts('uso','Uso',['Trabajo','Estudio','Gaming'])}${opts('cpu','Procesador',[...new Set(products.map(p=>p.cpu))])}${opts('ram','Memoria RAM (GB)',[8,16])}<label>Precio máximo ($)<input type="number" min="0" name="max" value="${escapeText(params.get('max')||'')}"></label><label>Ordenar por<select name="orden"><option value="">Relevancia</option><option value="1" ${params.get('orden')==='1'?'selected':''}>Menor precio</option><option value="-1" ${params.get('orden')==='-1'?'selected':''}>Mayor precio</option></select></label><button>Aplicar filtros</button></form><section><div class="row"><b>${list.length} resultados</b><a id="compare" href="#comparar">Comparar (${compare.length}/3)</a></div><div class="grid">${list.map(card).join('')||'<p>Probá con otra búsqueda o quitá los filtros.</p>'}</div></section></div>`
}
function detail(p){return `<div class="split"><div class="picture">${art(p)}</div><section class="panel"><em>${p.uso}</em><h1>${p.name}</h1><strong>${money(p.price)}</strong><p>${p.spec}</p>${[['Procesador',p.cpu],['Memoria',p.ram+' GB'],['SSD',p.ssd+' GB'],['Pantalla',p.size+'″']].map(([k,v])=>`<div class="row line">${k}<b>${v}</b></div>`).join('')}<button data-add="${p.id}">Agregar al carrito</button><a href="#contacto">Consultar por este equipo</a></section></div>`}
const back='<a class="back" href="#catalogo">← Volver al catálogo</a>'
function basket(){return !total()?'<h2>Tu carrito está vacío</h2>'+back:`<h1>Tu carrito</h1><div class="split"><section>${selected().map(p=>`<article class="item">${art(p)}<div><h3>${p.name}</h3><p>${money(p.price*cart[p.id])}</p><div class="row"><button aria-label="Restar" data-change="${p.id}" data-d="-1">−</button>${cart[p.id]}<button aria-label="Sumar" data-change="${p.id}" data-d="1" ${cart[p.id]>=10?'disabled':''}>+</button><button class="light" data-change="${p.id}" data-d="-10">Quitar</button></div></div></article>`).join('')}${back}</section><aside class="panel"><h2>Resumen del pedido</h2>Envío gratis<strong>${money(total())}</strong><p>Elegí la forma de pago en el próximo paso.</p><a class="btn" href="#compra">Continuar compra →</a></aside></div>`}
const field=(name,label,type='text')=>`<label>${label}<input name="${name}" type="${type}" required maxlength="120" ${type==='password'?'minlength="4" placeholder="Mínimo 4 caracteres"':''}></label>`
const email=field('email','Correo electrónico','email'), full=field('nombre','Nombre y apellido')
function form(action,title,content,button){
 if(offline&&action!=='consultas')return '<div class="panel narrow"><h2>'+title+'</h2><p>Las cuentas y los pedidos en línea requieren el servidor de PortátilPro. Podés consultar disponibilidad por correo.</p><a class="btn" href="#contacto">Contactar a la tienda</a>'+back+'</div>'
 return `<form method="post" class="panel narrow" data-api="${action}"><h2>${title}</h2>${content}<small>${action==='consultas'?'Se abrirá tu aplicación de correo.':''}</small><button>${button}</button><output role="status"></output></form>`}
function checkout(){
 if(offline&&total()){
  const list=selected().map(p=>cart[p.id]+' × '+p.name).join(', ')
  const body=encodeURIComponent('Hola, quisiera consultar disponibilidad y formas de pago para '+list+'.')
  return '<section class="panel narrow"><h2>Consultá por tu carrito</h2><p>'+escapeText(list)+'</p><strong>'+money(total())+'</strong><p>Los pedidos en línea requieren conexión al servidor. Podés preparar una consulta por correo. Esto no confirma la compra.</p><a class="btn" href="mailto:PortatilPro@notebooks.com?subject=Consulta%20de%20compra&amp;body='+body+'">Preparar correo</a><a href="#carrito">Volver al carrito</a></section>'
 }

 if(!total())return basket()
 if(!user)return '<section class="panel narrow"><h2>Continuá con tu cuenta</h2><p>Guardamos tu carrito. Iniciá sesión para registrar el pedido.</p><a class="btn" href="#cuenta?volver=compra">Ingresar</a>'+back+'</section>'
 return form('pedidos','Finalizá tu compra','<b>1 · Datos personales</b>'+field('nombre','Nombre')+field('apellido','Apellido')+email+field('celular','Teléfono','tel')+'<b>2 · Envío gratis</b>'+field('direccion','Calle y número')+field('ciudad','Localidad y provincia')+field('cp','Código postal')+`<label>3 · Medio de pago<select name="metodoPago"><option>Transferencia bancaria</option><option>Pago contra entrega</option><option>Tarjeta de crédito</option></select></label><strong id="amount">Total · ${money(total())}</strong><section id="review" hidden></section>`,'Revisar pedido')}
function render(){
 [route,params]=location.hash.slice(1).split('?');params=new URLSearchParams(params)
 $('#search input').value=params.get('q')||''
 $('#account').lastChild.textContent=user?'Mi cuenta':'Ingresar'
 const views={catalogo:catalog,producto:()=>back+detail(products[+params.get('id')]||products[0]),carrito:basket,compra:checkout,
 comparar:()=>back+'<h1>Comparar equipos</h1>'+(compare.length<2?'<p>Marcá “Comparar” en dos o tres equipos del catálogo.</p>':'<div class="compare">'+compare.map(id=>detail(products[id])).join('')+'</div><button id="clear">Limpiar comparación</button>'),
 ofertas:()=>'<h1>Promociones</h1>'+benefits()+'<section class="panel"><h2>Elegí cómo pagar</h2><p>Consultá por el descuento del 10% en un pago y las 12 cuotas sin interés con tarjetas bancarias. Los pedidos se registran a precio de lista. <a href="#contacto">Consultar condiciones</a></p>'+back+'</section>',
 nosotros:()=>$('#sobre-nosotros').innerHTML,
 contacto:()=>form('consultas','Contacto',full+email+field('asunto','Asunto')+'<label>Tu mensaje<textarea required maxlength="1200" name="mensaje"></textarea></label>','Preparar correo'),
 cuenta:()=>user?'<div class="panel narrow"><h2>Mi cuenta</h2>'+escapeText(user)+'<a href="#carrito">Ver carrito</a><button id="logout">Cerrar sesión</button></div>':form('login','Ingresar',field('username','Usuario')+field('password','Contraseña','password')+'<a href="#registro?volver='+(params.get("volver")==="compra"?"compra":"cuenta")+'">Crear cuenta</a>','Ingresar'),
 registro:()=>form('register','Crear cuenta',field('username','Usuario')+field('password','Contraseña','password')+'<a href="#cuenta?volver='+(params.get("volver")==="compra"?"compra":"cuenta")+'">Ya tengo cuenta</a>','Registrarme')}
 main.innerHTML=Object.hasOwn(views,route)?views[route]():home()
 badge();document.title=(main.querySelector('h1,h2')?.innerText||'Inicio')+' | PortátilPro'
 main.focus({preventScroll:true});scrollTo(0,0)
}
// GitHub Pages solo sirve recursos estáticos. La API externa se configura en index.html.
const base=document.querySelector('meta[name="api-base"]').content.replace(/\/$/,'')
const offline=location.protocol==='file:'||(!base && location.hostname.endsWith('.github.io'))
function logout(){
 localStorage.removeItem('portatilpro_token')
 localStorage.removeItem('portatilpro_user')
 user=''
}
async function api(path,data){
 if(offline)throw Error('El servidor de PortátilPro no está configurado en esta versión.')
 const headers={'Content-Type':'application/json'}
 if(path==='enviar')headers.Authorization='Bearer '+localStorage.getItem('portatilpro_token')
 const r=await fetch(base+'/'+path,{method:'POST',headers,body:JSON.stringify(data)})
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('No se pudo conectar con la API.')
 const result=await r.json()
 if(r.status===401&&path==='enviar'){
  logout()
  location.hash='cuenta?volver=compra'
  throw Error('Ingresá nuevamente.')
 }
 if(!r.ok)throw Error(result.error||'No se pudo completar la operación.')
 return result
}
window.onhashchange=render
main.onclick=async e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.id==='motion'){
   const paused=b.closest('.showcase').classList.toggle('paused')
   b.title=paused?'Reanudar animación':'Pausar animación'
   b.setAttribute('aria-label',b.title)
   return
 }
 const {add,change,d}=b.dataset
 if(add!==undefined){
 if(!cart[add]&&selected().length>=2)return notify('Cada pedido admite hasta dos modelos. Quitá uno del carrito para agregar otro.','warn')
 if(cart[add]>=10)return notify('Máximo de 10 unidades por modelo.','warn');cart[add]=(cart[add]||0)+1;badge();notify(products[add].name+' se agregó al carrito');location.hash='carrito'}
 if(change!==undefined){cart[change]+=Number(d);if(cart[change]<=0)delete cart[change];badge();const pos=scrollY;render();scrollTo(0,pos)}
 if(b.id==='clear'){compare=[];location.hash='catalogo'}
 if(b.id==='logout'){logout();render();notify('Cerraste sesión')}
}
main.onchange=e=>{
 const id=Number(e.target.dataset.compare)
 if(Number.isInteger(id)){
 if(e.target.checked&&compare.length===3){e.target.checked=false;return notify('Podés comparar hasta tres equipos.','warn')}
 compare=e.target.checked?[...compare,id]:compare.filter(i=>i!==id);$('#compare').textContent='Comparar ('+compare.length+'/3)'
 }
}
main.oninput=()=>{if($('#review')){$('#review').hidden=true;$('#review').closest('form').querySelector('button').textContent='Revisar pedido'}}
document.onsubmit=async e=>{
 e.preventDefault()
 const f=e.target, data=Object.fromEntries(new FormData(f)), action=f.dataset.api
 if(!action){if(f.id==='filters'&&params.get('q'))data.q=params.get('q');location.hash='catalogo?'+new URLSearchParams(data);return}
 const out=f.querySelector('output'),button=f.querySelector('button')
 if(Object.values(data).some(v=>!v.trim())){out.textContent='Completá todos los campos.';return}
 if(action==='consultas'){
  location.href='mailto:PortatilPro@notebooks.com?subject='+encodeURIComponent(data.asunto)+'&body='+encodeURIComponent([data.mensaje,data.nombre,data.email].join('\n'))
  out.textContent='Si no se abre tu correo, escribí a PortatilPro@notebooks.com.'
  return
 }
 if(action==='pedidos'){
 const r=$('#review')
 if(r.hidden){r.hidden=false;r.innerHTML='<b>Revisá tu pedido</b><p>'+selected().map(p=>cart[p.id]+' × '+p.name).join(' · ')+'</p>'+escapeText([data.nombre,data.apellido,data.direccion,data.ciudad,data.cp,data.metodoPago].join(' · '));button.textContent='Confirmar pedido';button.scrollIntoView({block:'center'});return}
 const [first,second]=selected()
 data.producto=first.key
 data.cantidad=cart[first.id]
 if(second){data.otroProducto=second.key;data.otraCantidad=cart[second.id]}
 data.direccion=[data.direccion,data.ciudad,data.cp].join(', ')
 }
 button.disabled=true
 try{
 if(action!=='pedidos'){
  const result=await api(action,data)
  user=result.username
  localStorage.setItem('portatilpro_user',user)
  localStorage.setItem('portatilpro_token',result.token)
  notify('Hola, '+user)
  location.hash=params.get('volver')==='compra'?'compra':'cuenta'
  render()
  return
 }
 const prices=await fetch(base+'/api/productos',{cache:'no-store'}).then(r=>r.json())
 if(selected().some(p=>prices[p.key]!==p.price)){
  throw Error('El precio cambió. Actualizá la página y revisá el carrito antes de confirmar.')
 }
 const res=await api('enviar',data)
 cart={}
 badge()
 main.innerHTML='<div class="panel narrow"><h2>Pedido #'+escapeText(res.orderId)+' registrado</h2><strong>'+money(Number(res.total))+'</strong><p>El pago se coordina por separado.</p>'+back+'</div>'
 scrollTo(0,0)
 }catch(err){out.textContent=err.message}finally{button.disabled=false}
}
render()
if(!offline)fetch(base+'/api/productos')
 .then(r=>r.json()).then(prices=>{
  if(!products.every(p=>Number.isFinite(prices[p.key])&&prices[p.key]>0))return
  if(products.some(p=>prices[p.key]!==p.price)){
   products.forEach(p=>p.price=prices[p.key])
   if(!['contacto','registro','cuenta','nosotros'].includes(route))render()
  }
 }).catch(()=>{/* El catálogo estático sigue disponible sin conexión. */})
