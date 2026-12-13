/* Nata Happy Cake: страница строится из window.SITE_DATA (data.js), который меняет режим мастера. */
const D = window.SITE_DATA
const $ = s => document.querySelector(s)
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const money = n => Math.round(n).toLocaleString('ru-RU') + ' ₽'
const num = s => Number(String(s ?? '').replace(',', '.').replace(/[^\d.]/g, '')) || 0
const kgText = n => n.toLocaleString('ru-RU') + ' кг'
const TAGS = {lambeth: 'Ламбет', kids: 'Детские', holiday: 'Праздничные', mini: 'Капкейки и бенто'}
const STAMP = {cake: 's-lambeth', bento: 's-bento', eskimo: 's-eskimo'}

/* --- постоянные тексты, фото и контакты --- */
const staticFields = {texts: [], photos: []}
document.querySelectorAll('[data-t]').forEach(el => {
  const key = el.dataset.t
  const sec = el.closest('section,header,footer')
  const title = sec?.querySelector('h1,h2')?.textContent.trim() || 'Шапка'
  staticFields.texts.push({key, title, value: el.textContent.trim()})
  if (D.texts[key] != null) el.textContent = D.texts[key]
})
document.querySelectorAll('[data-p]').forEach(el => {
  const key = el.dataset.p
  staticFields.photos.push({key, title: el.alt || key, label: el.alt, value: el.getAttribute('src')})
  if (D.photos[key]) el.src = D.photos[key]
})
const C = D.contacts
const telHref = t => 'tel:+' + t.replace(/\D/g, '').replace(/^8/, '7')
document.querySelectorAll('[data-c]').forEach(el => {
  const k = el.dataset.c, v = C[k]
  if (!v) return
  if (k === 'tel') { el.textContent = v; el.href = telHref(v) }
  else if (k === 'addr') el.textContent = v
  else el.href = v
})
if (C.avito) { $('#avito').href = C.avito; $('#avito').hidden = false }

/* --- ассортимент --- */
const cats = D.cats.filter(c => c.show !== '0')
const fillsOf = id => D.fills.filter(f => f.cat === id)
const opts = c => String(c.opts || '').split('\n').map(l => l.split('=')).filter(p => p.length === 2).map(([n, p]) => ({n: n.trim(), p: num(p)}))
const priceLine = (c, f) => {
  if (c.kind === 'kg') return `<b>${money(num(f.p))} за кг</b><span>от ${kgText(num(f.min) || 1.5)}</span>`
  if (c.kind === 'pcs') return `<b>${money(num(f.p))} за шт.</b><span>от ${num(c.opts) || 1} шт.</span>`
  return f.p ? `<b>${esc(f.p)}</b>` : ''
}
const tile = (href, img, t, from) => `<a class="tile" href="${href}"><img src="${esc(img)}" alt="" width="600" height="750" loading="lazy"><div><h3>${esc(t)}</h3><b>${esc(from)}</b><span>Начинки и цены</span></div></a>`
let offer = cats.map(c => tile('#cat-' + c.id, c.img, c.t, c.from))
if (D.hol.show === '1' && D.hols.length) offer.push(tile('#holiday', D.hols[0].img, D.hol.t, D.hols.length + ' ' + (D.hols.length < 5 ? 'идеи' : 'идей') + ' к празднику').replace('Начинки и цены', 'Смотреть подборку'))
else offer.push(tile('#works', D.works[0]?.img || '', 'Портфолио', 'мои работы').replace('Начинки и цены', 'Смотреть работы'))
$('#offer').innerHTML = offer.join('')

$('#assort').outerHTML = cats.map(c => `<section class="cat" id="cat-${esc(c.id)}" aria-labelledby="h-${esc(c.id)}"><div class="wrap cat-in">
<div class="cat-side"><h2 id="h-${esc(c.id)}">${esc(c.t)}</h2><p class="from">${esc(c.from)}</p><p>${esc(c.d)}</p>
${c.kind === 'size' ? `<div class="sizes">${opts(c).map(o => `<p><span>${esc(o.n)}</span><b>${money(o.p)}</b></p>`).join('')}</div>` : ''}
<ul>${String(c.terms || '').split('\n').filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
<button class="btn" type="button" data-order="${esc(c.id)}">Заказать</button></div>
<div class="fills">${fillsOf(c.id).map(f => `<article class="fill">${f.img ? `<img src="${esc(f.img)}" alt="${esc(f.n)}" width="300" height="375" loading="lazy">` : `<div class="ph" aria-hidden="true"><svg><use href="#${STAMP[c.id] || 's-slice'}"/></svg></div>`}
<div><h3>${esc(f.n)}</h3><p>${esc(f.d)}</p><div class="price">${priceLine(c, f)}<button class="pick" type="button" data-order="${esc(c.id)}" data-fill="${esc(f.n)}">Выбрать</button></div></div></article>`).join('')}</div>
</div></section>`).join('')

/* --- праздничные подборки --- */
if (D.hol.show === '1' && D.hols.length) {
  $('#holiday').hidden = false
  $('#hol-h').textContent = D.hol.t
  $('#hol-d').textContent = D.hol.d
  $('#hols').innerHTML = D.hols.map(h => `<article class="hol"><img src="${esc(h.img)}" alt="" width="600" height="600" loading="lazy"><h3>${esc(h.t)}</h3><p>${esc(h.d)}</p><b>${esc(h.p)}</b></article>`).join('')
} else document.querySelector('[data-hol]').hidden = true

/* --- портфолио --- */
let shown = D.works, current = 0
const usedTags = Object.keys(TAGS).filter(t => D.works.some(w => (w.tag || '').split(' ').includes(t)))
$('#tags').innerHTML = `<button aria-pressed="true" data-tag="">Все работы</button>` + usedTags.map(t => `<button aria-pressed="false" data-tag="${t}">${TAGS[t]}</button>`).join('')
function drawGallery(tag) {
  shown = tag ? D.works.filter(w => (w.tag || '').split(' ').includes(tag)) : D.works
  $('#gallery').innerHTML = shown.map((w, i) => `<button type="button" data-i="${i}"><img src="${esc(w.img)}" alt="${esc(w.t)}" width="450" height="600" loading="lazy"><span>${esc(w.t)}</span></button>`).join('')
}
drawGallery('')
$('#tags').onclick = e => {
  const b = e.target.closest('button'); if (!b) return
  $('#tags').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b))
  drawGallery(b.dataset.tag)
}
function openWork(i) {
  current = (i + shown.length) % shown.length
  $('#view-img').src = shown[current].img
  $('#view-img').alt = shown[current].t
  $('#view-t').textContent = shown[current].t
  if (!$('#view').open) $('#view').showModal()
}
$('#gallery').onclick = e => { const b = e.target.closest('button'); if (b) openWork(+b.dataset.i) }
$('#prev').onclick = () => openWork(current - 1)
$('#next').onclick = () => openWork(current + 1)
$('#view').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') openWork(current - 1); if (e.key === 'ArrowRight') openWork(current + 1) })
$('#view .close').onclick = () => $('#view').close()
$('#view').onclick = e => { if (e.target === $('#view')) $('#view').close() }

/* --- отзывы и вопросы --- */
$('#quotes').innerHTML = D.reviews.map(r => `<blockquote>${esc(r.q)}<cite>${esc(r.n)}</cite></blockquote>`).join('')
$('#faq').insertAdjacentHTML('beforeend', D.faq.map((f, i) => `<details${i ? '' : ' open'}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join(''))

/* --- меню --- */
function toggle(open) { $('#menu').classList.toggle('open', open); $('#burger').setAttribute('aria-expanded', open) }
$('#burger').onclick = () => toggle(!$('#menu').classList.contains('open'))
document.addEventListener('click', e => { if (!e.target.closest('#burger')) toggle(false) })
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false) })

/* --- заявка --- */
const form = $('#lead'), fCat = $('#f-cat'), fFill = $('#f-fill'), fAmount = $('#f-amount')
fCat.innerHTML = cats.map(c => `<option value="${esc(c.id)}">${esc(c.t)}</option>`).join('') + '<option value="other">Другое, опишу в пожеланиях</option>'
const catOf = () => cats.find(c => c.id === fCat.value)
function fillOptions() {
  const c = catOf()
  fFill.innerHTML = c ? fillsOf(c.id).map(f => `<option>${esc(f.n)}</option>`).join('') + '<option value="">Подскажите мне</option>' : '<option value="">—</option>'
  fFill.disabled = !c
  amountOptions()
}
function amountOptions() {
  const c = catOf(), f = c && fillsOf(c.id).find(x => x.n === fFill.value)
  let list = []
  if (!c) { $('#f-amount-l').hidden = true; estimate(); return }
  $('#f-amount-l').hidden = false
  if (c.kind === 'kg') { $('#f-amount-t').textContent = 'Вес торта'; const min = num(f?.min) || 1.5; for (let w = min; w <= 6; w += .5) list.push([w, kgText(w)]) }
  else if (c.kind === 'pcs') { $('#f-amount-t').textContent = 'Количество'; const min = num(c.opts) || 1; for (let q = min; q <= min * 6; q += min) list.push([q, q + ' шт.']) }
  else { $('#f-amount-t').textContent = 'Размер'; list = opts(c).map((o, i) => [i, o.n]) }
  const old = fAmount.selectedIndex
  fAmount.innerHTML = list.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')
  if (old > 0 && old < list.length) fAmount.selectedIndex = old
  estimate()
}
function estimate() {
  const c = catOf(), f = c && fillsOf(c.id).find(x => x.n === fFill.value)
  let sum = 0, note = ''
  if (c?.kind === 'kg' && f) { sum = num(f.p) * num(fAmount.value); note = 'за торт без оформления и доставки' }
  else if (c?.kind === 'pcs' && f) { sum = num(f.p) * num(fAmount.value); note = 'без доставки' }
  else if (c?.kind === 'size') { sum = opts(c)[+fAmount.value]?.p || 0; note = 'с надписью и коробочкой, без доставки' }
  $('#estimate').innerHTML = sum ? `<b>${money(sum)}</b> ${note}. Итоговую цену назову после обсуждения.` : 'Стоимость назову после обсуждения идеи.'
  return sum
}
fCat.onchange = fillOptions
fFill.onchange = amountOptions
fAmount.onchange = estimate
fillOptions()
document.addEventListener('click', e => {
  const b = e.target.closest('[data-order]'); if (!b) return
  fCat.value = b.dataset.order; fillOptions()
  if (b.dataset.fill) { fFill.value = b.dataset.fill; amountOptions() }
  $('#order').scrollIntoView()
  setTimeout(() => form.elements.date.focus({preventScroll: true}), 500)
})

/* фото декора: уменьшаем на устройстве и загружаем через скрипт мастера */
let photos = []
async function shrink(file) {
  const bmp = await createImageBitmap(file)
  const r = Math.min(1, 1280 / Math.max(bmp.width, bmp.height))
  const cv = document.createElement('canvas')
  cv.width = Math.round(bmp.width * r); cv.height = Math.round(bmp.height * r)
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(bmp, 0, 0, cv.width, cv.height); bmp.close()
  return cv.toDataURL('image/jpeg', .82)
}
function drawThumbs() {
  $('#thumbs').innerHTML = photos.map((p, i) => `<div><img src="${p}" alt="Фото ${i + 1}"><button type="button" data-rm="${i}" aria-label="Убрать фото ${i + 1}">×</button></div>`).join('')
}
$('#f-photos').onchange = async e => {
  for (const file of [...e.target.files].slice(0, 3 - photos.length)) {
    try { photos.push(await shrink(file)) } catch { showError('Не удалось прочитать фото. Выберите JPG или PNG.') }
  }
  e.target.value = ''; drawThumbs()
}
$('#thumbs').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { photos.splice(+b.dataset.rm, 1); drawThumbs() } }
async function uploadPhotos() {
  if (!photos.length) return ''
  if (!window.MASTER_URL) return 'фото не загружены, попросите прислать в ВК'
  const links = []
  for (const p of photos) {
    try {
      const r = await fetch(window.MASTER_URL, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({a: 'photo', b64: p.split(',')[1]}), signal: AbortSignal.timeout(40000)})
      const j = await r.json(); if (j.ok) links.push(j.url)
    } catch {}
  }
  return links.length ? links.join(' ') : 'фото не загрузились, попросите прислать в ВК'
}

const LEAD_URL = 'https://script.google.com/macros/s/AKfycbwpfuWjBkgENiNPzcrkRsj-wz1qW35KTB-he9II03xDxqxEFXqqc75zY6e6Hwz-Iy1Tvw/exec'
const clean = s => String(s || '').trim().replace(/\s*\n\s*/g, '; ').replace(/\s+/g, ' ')
const phone = form.elements.phone, date = form.elements.date
date.min = new Date().toLocaleDateString('sv-SE', {timeZone: 'Europe/Moscow'})
function showError(t) { $('#error').innerHTML = t; $('#error').hidden = false }
form.onsubmit = async e => {
  e.preventDefault()
  const send = $('#send')
  if (send.disabled || form.elements.website.value) return
  $('#error').hidden = true
  const number = phone.value.replace(/[-()\s]/g, '')
  phone.setCustomValidity(/^(?:\+?7|8)?[3489]\d{9}$/.test(number) ? '' : 'Введите номер телефона, например +7 910 000-00-00')
  form.elements.name.setCustomValidity(/[а-яёa-z]/i.test(form.elements.name.value) ? '' : 'Введите имя буквами')
  if (!form.reportValidity()) return
  send.disabled = true
  send.textContent = photos.length ? 'Загружаю фото…' : 'Отправляю…'
  try {
    const pics = await uploadPhotos()
    send.textContent = 'Отправляю…'
    const c = catOf(), sum = estimate()
    const what = [c ? c.t : 'Другое', fFill.value && c ? 'начинка ' + fFill.value : '', c ? fAmount.selectedOptions[0]?.textContent : '', sum ? 'ориентир ' + money(sum) : '', 'дата ' + date.value.split('-').reverse().join('.'), pics ? 'фото: ' + pics : ''].filter(Boolean).join(', ')
    const data = {site: location.hostname, name: clean(form.elements.name.value), phone: '+7' + number.replace(/\D/g, '').slice(-10), details: what, comment: clean(form.elements.comment.value), website: ''}
    const r = await fetch(LEAD_URL, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(data), signal: AbortSignal.timeout(25000)})
    if (!r.ok || !(await r.json()).ok) throw Error()
    form.querySelectorAll('label,.row2,.attach,.notice,#send,.estimate').forEach(x => x.hidden = true)
    $('#success').hidden = false
    if (window.goal) goal('lead')
    form.reset(); photos = []; drawThumbs()
  } catch {
    showError(`Заявка не отправилась. Попробуйте ещё раз, позвоните <a href="${telHref(C.tel)}">${esc(C.tel)}</a> или <a href="${esc(C.vkme)}" target="_blank" rel="noopener">напишите в ВК</a>.`)
  } finally {
    send.disabled = false
    send.textContent = 'Отправить заявку'
  }
}
