const $ = s => document.querySelector(s)
const money = n => n.toLocaleString('ru-RU') + ' ₽'
const kg = n => n.toLocaleString('ru-RU') + ' кг'
const works = [
 [932,'Чайная роза','Кремовые гирлянды с нежными пастельными цветами.'],
 [930,'Жемчуг и розы','Розовые бутоны и каскад бусин на сливочном фоне.'],
 [933,'Алое сердце','Атласные бантики тон в тон и золотая надпись.'],
 [935,'Морская пена','Объёмные волны, звёзды и ракушки на бирюзовом креме.'],
 [934,'Кофейный шёлк','Тонкие ленты и лёгкие завитки в кофейных тонах.'],
 [931,'Бордовый бархат','Контрастные чёрные ленты и маленькие сердца.'],
 [936,'Вишни на макушке','Алый крем, пышные фестоны и глянцевые вишни сверху.'],
 ['w-godik','Первый годик','Розовые шары, мишка и золотая надпись с именем.',1],
 ['w-car','Машинка и облака','Бирюзовый торт на годик с машинкой, облаками и цифрой.',1],
 ['w-14','Четырнадцать','Торт к первому паспорту: синий декор, шоколадные шары и цифра 14.',1]
]
const categories = ['Торты','Бенто','Эскимо']
const menu = [
 [
  [15334768,'Кокос с малиной','Кокосовые коржи на сгущённом молоке, малиновое конфи, крем с маскарпоне и хрустящий миндаль.',2300,1.5],
  [15140787,'Фисташка с малиной','Бисквит с дроблёной фисташкой, фисташковый крем, ганаш на белом шоколаде и малиновое конфи.',2400,2],
  [15141848,'Зимняя вишня','Шоколадный бисквит, целые ягоды вишни с коньяком, сливочный крем и шоколадная крошка. Можно приготовить без коньяка.',2100,1.5],
  [15141738,'Лесное лукошко','Йогуртовый мусс, брусника, малина, земляника, черника и клубничный крем-чиз.',2000,1.5],
  [15141759,'Халва-латте','Бисквит с халвой и шоколадной крошкой, кофейный мусс на белом шоколаде, хрустящий слой с кусочками халвы.',2100,1.5]
 ],
 [
  [14133837,'Красный бархат','Шифоновый бисквит, вишнёвое компоте и сливочный мусс «Пломбир».'],
  [14135554,'Сникерс','Шифоновый шоколадный бисквит, домашняя карамель с дроблёным арахисом и шоколадный крем-чиз.'],
  [14135548,'Лимонный фрэш','Бисквит с лимонной цедрой, лимонные цукаты в сиропе или лимонный курд, крем-чиз.'],
  [14133912,'Тропики','Кокосовый бисквит, компоте и мусс из манго и маракуйи.'],
  [14135531,'Двойной шоколад','Шоколадный бисквит, ганаш на тёмном шоколаде и мусс на молочном шоколаде.'],
  [14133507,'Клубничный йогурт','Ванильный бисквит и клубничный йогуртовый мусс с кусочками клубники.']
 ],
 [
  [10075758,'Двойной шоколад','Два мусса с кусочками маршмеллоу в глазури из тёмного и молочного шоколада.',350,4],
  [10075748,'Тропиканка','Ванильный бисквит, манго и маракуйя в кокосовом муссе под белым шоколадом.',350,4]
 ]
]
const sizes = ['Мини, 350–400 г','Стандарт, 550–650 г']
const kind = ['Торт','Бенто','Эскимо']
let type = 0, index = 0, amount = 1.5, decor = 0, preview
const active = () => menu[type][index]
function gotoTaste(){
  $('#taste').scrollIntoView()
}
function renderMenu(){
  $('#types').innerHTML = categories.map((c,i)=>`<button aria-pressed="${type===i}">${c}</button>`).join('')
  const more=$('.more')
  $('#options').innerHTML = menu[type].map(([id,name,,price],i)=>`<button aria-pressed="${i===index}"><img width="74" height="74" alt="" src="img/${id}.webp"><span>${name}<small>${type===1?'от 1 350 ₽':money(price)+(type?' / шт.':' / кг')}</small></span></button>`).join('')
  if(!type) $('#options').append(more)
  else $('#options').after(more)
}
function changeType(t){
  type=t
  index=0
  decor=null
  selectTaste(0)
}
function selectTaste(i){
  index=i
  amount=type===1?0:active()[4]
  renderMenu()
  renderChoice()
}
function renderChoice(){
  const [id,name,descr,,min]=active()
  $('#selection').innerHTML=`<img src="img/${id}.webp" width="146" height="175" alt="${name}"><div><h3>${name}</h3><p>${descr}</p></div>`
  $('#portion').innerHTML=type===1?`<div class="switch">${sizes.map((s,i)=>`<button aria-pressed="${amount===i}">${s}</button>`).join('')}</div>
  <p>Включены короткая надпись (3–5 слов), простой рисунок, коробочка с лентой, свечка и ложечка. Сложный декор оплачивается отдельно.</p>`:
  `<div class="weight"><div>${type?'Количество':'Вес торта'}<small>от ${type?'4 шт. одного вкуса':kg(min)}</small></div><div class="counter"><button aria-label="Уменьшить" id="minus">−</button><output></output><button aria-label="Увеличить" id="plus">+</button></div></div>`
  $('#example').innerHTML=type?'':decor===null?'<a class="link" href="#decor">Добавить пример декора</a>':`<img src="img/${works[decor][0]}.webp" width="55" height="66" alt=""><div><small>Пример декора</small>${works[decor][1]}</div><button aria-label="Убрать декор" id="remove">×</button>`
  recalc()
}
const units=()=>type===1?sizes[amount]:type===2?amount+' шт.':kg(amount)
const total=()=>money(type===1?[1350,1800][amount]:active()[3]*amount)
function recalc(){
  if(type!==1){
    $('output').textContent=units()
    $('#minus').disabled=amount<=active()[4]
  }else{
    Array.from($('#portion .switch').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===amount))
  }
  $('#price').innerHTML=`<strong>${total()}</strong><small>${['Без декора и доставки','Без доп. декора и доставки','Без доставки'][type]}</small>`
}
function listen(selector,handler){
  const el=$(selector)
  el.onclick=e=>{
    const button=e.target.closest('button')
    if(button) handler([...el.children].indexOf(button),button)
  }
}
listen('#types',(t)=>{ if(t!==type){changeType(t);$('#types').children[t].focus({preventScroll:true})} })
listen('#options',i=>{
  if(index!==i){
    const previous=amount
    selectTaste(i)
    amount=Math.max(previous,amount)
    recalc()
  }
  if(innerWidth<=800) $('#calc').scrollIntoView({block:'start'})
  else $('#options').children[i].focus({preventScroll:true})
})
listen('#portion',(_,b)=>{
  if(type===1)amount=Number(b===b.parentNode.lastElementChild)
  else amount=Math.max(active()[4],amount+(type?1:.5)*(b.id==='minus'?-1:1))
  recalc()
})
listen('#example',()=>{decor=null;renderChoice()})
const tile=(w,i)=>`<button data-i="${i}"><img width="${w[3]?525:675}" height="${w[3]?700:900}" src="img/${w[0]}.webp" alt="" loading="lazy"><span>${w[1]}</span></button>`
$('#works').innerHTML=works.map((w,i)=>w[3]?'':tile(w,i)).join('')
$('#works2').innerHTML=works.map((w,i)=>w[3]?tile(w,i):'').join('')
$('#works').querySelector('img').removeAttribute('loading')
document.querySelectorAll('#works,#works2').forEach(el=>el.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const i=preview=+b.dataset.i
  const [id,n,d,other]=works[i]
  $('#large').src='img/'+id+'.webp'
  $('#large').alt=n
  $('#worktitle').textContent=n
  $('#caption').textContent=d
  $('#choose').textContent=other?'Хочу похожий торт':'Выбрать этот декор'
  $('#view').showModal()
})
$('#choose').onclick=()=>{
  $('#view').close()
  if(type!==0) changeType(0)
  decor=preview
  renderChoice()
  gotoTaste()
}
$('#start').onclick=()=>{if(type!==0)changeType(0)}
document.querySelectorAll('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close()
  d.addEventListener('click',e=>{
    if(e.target!==d)return
    const r=d.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
  })
})
function toggle(open){
  $('#menu').classList.toggle('open',open)
  $('#burger').setAttribute('aria-expanded',open)
}
$('#burger').onclick=()=>toggle(!$('#menu').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#burger')) toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
renderMenu()
renderChoice()
const form=$('#lead'), phone=form.elements.phone, date=form.elements.date
const LEAD_URL = 'https://script.google.com/macros/s/AKfycby3_mdaCfx-Kv0MWD1RiwXnmTO47GtAS9zrH0WZsPcyeEGYHIRrXQjAU_EtMCfIypOW/exec'
const clean=s=>s.trim().replace(/\s*\n\s*/g,', ').replace(/\s+/g,' ')
const summary=()=>[kind[type],active()[1],units(),type===0&&decor!==null?'Декор «'+works[decor][1]+'»':'',total(),$('#price small').textContent].filter(Boolean).join(' · ')
$('#order').onclick=()=>{
  date.min=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Moscow'})
  $('#summary').textContent=summary()
  form.hidden=false
  $('#success').hidden=$('#error').hidden=true
  $('#request').showModal()
  $('#request').scrollTop=0
}
phone.oninput=()=>{
  const number=phone.value.replace(/[-()\s]/g,'')
  phone.setCustomValidity(/^(?:\+?7|8)?[3489]\d{9}$/.test(number)?'':'Введите номер телефона с кодом города или оператора')
}
form.onsubmit=async e=>{
  e.preventDefault()
  const send=$('#lead button')
  if(send.disabled||form.elements.website.value)return
  phone.oninput()
  if(!form.reportValidity())return
  const input=new FormData(form)
  const data={site:location.hostname,name:clean(input.get('name')),phone:clean(phone.value),details:'Макет nata-happy-cake37, '+summary()+', дата '+date.value.split('-').reverse().join('.'),comment:clean(input.get('comment')),website:''}
  send.disabled=$('#order').disabled=true
  send.textContent='Отправляю…'
  $('#error').hidden=true
  try{
    const response=await fetch(LEAD_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(data),signal:AbortSignal.timeout(25000)})
    if(!response.ok||!(await response.json()).ok) throw Error()
    form.hidden=true
    $('#success').hidden=false
    form.reset()
  }catch{
    $('#error').hidden=false
    $('#error').scrollIntoView({block:'nearest'})
  }finally{
    send.disabled=$('#order').disabled=false
    send.textContent='Отправить заявку'
  }
}
