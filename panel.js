const $=s=>document.querySelector(s)
const repo='https://github.com/exfilthy/4oniongore-engine'
const base='https://api.github.com/repos/exfilthy/4oniongore-engine'
const date=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Yekaterinburg'}).format(new Date())
const format=t=>!t?'Нет данных':new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Yekaterinburg',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(t*1000)
const escapeMap={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}
const esc=s=>String(s??'').replace(/[<>&"']/g,x=>escapeMap[x])
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/['’‘]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const icons={
  disc:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M6 11a6 6 0 0 1 5-5m7 7a6 6 0 0 1-5 5',
  bars:'M4 20v-8h3v8zM11 20V4h3v16zM18 20V9h3v11z',
  gear:'M10 3V2h4l.5 2.4 2.3 1.3 2.4-.8 2 3.5-1.8 1.7v3.8l1.8 1.7-2 3.5-2.4-.8-2.3 1.3L14 22h-4l-.5-2.4-2.3-1.3-2.4.8-2-3.5 1.8-1.7v-3.8L2.8 8.4l2-3.5 2.4.8 2.3-1.3L10 3M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  heart:'M12 21S2 15 2 8.5a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3C22 15 12 21 12 21Z',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
  link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  next:'m9 6 6 6-6 6', close:'M6 6l12 12M6 18 18 6',
  external:'M8 16 20 4M10 4h10v10M5 8H3v13h14v-2',
  check:'m4 12 5 5L20 6',pause:'M8 5v14m8-14v14',play:'M6 4v16l14-8z',
  reload:'M20 6v5h-5m5 0a8 8 0 1 0-2 7',
  shuffle:'M3 6h2c6 0 7 12 13 12h3m-3 3 3-3-3-3M3 18h2c2 0 3-1 5-3m4-6q2-3 4-3h3m-3 3 3-3-3-3',
  add:'M12 4v16M4 12h16',camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  notes:'M8 17V5l12-2v12M8 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0m12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'
}
const icon=k=>k?`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`:''
for(const a of document.querySelectorAll('[data-icon]')) a.insertAdjacentHTML('afterbegin',icon(a.dataset.icon))
const button=(id,label,i='',type='',data='')=>`<button type="button" data-do="${id}" class="${type}" ${data}>${icon(i)}${esc(label)}</button>`
const square=(id,label,i,data='')=>button(id,'',i,'square',`aria-label="${esc(label)}" title="${esc(label)}" ${data}`)
const external=(href,label,cls='text')=>`<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon('external')}</a>`
const names={today:'Подборка',ratings:'Оценки',stats:'Статистика',settings:'Настройки'}
const groups={close:'Близкие',adjacent:'Смежные',experimental:'Экспериментальные'}
const labels={200:'Ахуенно',150:'Норм',100:'Без оценки',50:'Так себе',0:'Хуйня'}
const weights=[200,150,100,50,0]
let token='',s=null,current='today',pending=null,toastTimer,selected='',generation=0,activeArtist='',slotIndex=0
let edits=new Map()
function toast(msg,bad=false){
  clearTimeout(toastTimer)
  $('#toast').textContent=msg
  $('#toast').className=bad?'error':''
  $('#toast').hidden=false
  toastTimer=setTimeout(()=>$('#toast').hidden=true,bad?10000:4800)
}
function modal(title,html){
  $('#modal').innerHTML=`<div class="row"><h2 id="modal-heading">${esc(title)}</h2>${square('close','Закрыть','close')}</div>${html}<p class="error" id="error" role="alert"></p>`
  if(!$('#dialog').open) $('#dialog').showModal()
}
const close=()=>$('#dialog').close()
$('#dialog').addEventListener('close',()=>{if(!$('#dialog').open) $('#modal').replaceChildren()})
function login() {
  modal('Подключить GitHub',`<p>Вставьте персональный токен для приватного репозитория. Доступ нужен только к чтению содержимого и управлению Actions.</p>
    <form id="login"><label>Токен GitHub<input type="password" id="token" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="github_pat_…" required autofocus></label>
    <p class="sub">${icon('lock')} Токен действует в этой вкладке до выхода или перезагрузки. Панель отправляет его только GitHub.</p>
    <button class="primary wide">Подключить</button></form>
    <p>${external(repo+'#readme','Как получить токен')}</p>`)
}
async function api(path,body) {
  const headers={Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'X-GitHub-Api-Version':'2026-03-10'}
  if(body) headers['Content-Type']='application/json'
  const r=await fetch(base+path,{method:body?'POST':'GET',headers,body:body&&JSON.stringify(body),
    cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(20000)})
  if(!r.ok) throw Error(({401:'Токен отклонён или истёк.',403:'Проверьте доступ к Actions и Contents.',404:'Репозиторий или файл недоступен. Проверьте выбор репозитория и права.',422:'GitHub не принял команду. Проверьте размер данных и наличие сценария.'})[r.status]||'GitHub · HTTP '+r.status)
  if(r.status===204) return {}
  return r.json()
}
async function readState(){
  const view=await api('/contents/panel.json?ref=memory')
  if(!view.content) throw Error('Файл данных панели пуст или превышает ограничение GitHub.')
  const state=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(view.content),c=>c.charCodeAt(0))))
  if(state.version!==1) throw Error('Неизвестный формат. Обновите страницу.')
  return state
}
function error(e) {
  const msg=e.name==='TimeoutError'?'GitHub не ответил вовремя. Проверьте статус в Actions.':e.message
  if($('#dialog').open && $('#error')) $('#error').textContent=msg
  else toast(msg,true)
}
async function refresh(){
  const epoch=generation
  const next=await readState()
  if(epoch!==generation) return
  s=next
  const done=s.receipts?.find(r=>r.id===pending?.request)
  if(done){
    if(done.ok && pending.task==='ratings') edits.clear()
    if(done.ok && ['draft','rebuild','publish'].includes(pending.task)) selected=''
    pending=null
    toast(done.message,!done.ok)
  }
  render()
}
async function dispatch(task,payload={}){
  if(!s) return login()
  if(pending) throw Error('Дождитесь выполнения предыдущей команды.')
  if(edits.size && ['publish','draft','rebuild'].includes(task)) throw Error('Сначала сохраните оценки в разделе «Оценки».')
  const request=crypto.randomUUID()
  const data=JSON.stringify({...payload,request})
  if(new TextEncoder().encode(data).length>60000) throw Error('Список слишком большой. Сократите его или используйте автоматическую синхронизацию.')
  const epoch=generation
  pending={task,request}
  try {
    const run=await api('/actions/workflows/daily.yml/dispatches',{ref:'main',inputs:{task,payload:data}})
    if(epoch!==generation) return
    pending.runId=run.workflow_run_id
  }catch(e){if(epoch===generation)pending=null;throw e}
  close()
  render()
  for(let n=0;n<150 && pending?.request===request;n++) {
    await new Promise(resolve=>setTimeout(resolve,n<6?4500:9500))
    if(pending?.request!==request || epoch!==generation) return
    try {
      await refresh()
      if(pending?.request===request && pending.runId && n%3===2) {
        const run=await api('/actions/runs/'+pending.runId)
        if(run.status==='completed' && run.conclusion!=='success') {
          await refresh()
          if(pending?.request===request) break
        }
      }
    } catch(e){if(epoch===generation)error(e)}
  }
  if(pending?.request===request){
    pending=null;render()
    toast('Проверьте запуск в GitHub Actions и обновите данные.',true)
  }
}
function logout(){
  generation++;token='';s=null;pending=null;selected='';activeArtist='';edits.clear()
  close();$('#modal').replaceChildren();$('#toast').hidden=true
  location.hash='today';render()
}
const allIssues=()=>[s?.draft,s?.latest,...s?.recent||[]].filter(Boolean)
const issue=()=>allIssues().find(x=>x.id===selected)||allIssues()[0]
const rating=a=>edits.get(norm(a))?.value??s?.ratings[norm(a)]?.value??100
const cover=()=>s?.cover?.startsWith('data:image/jpeg;base64,')?s.cover:'cover.svg'
const guide=repo+'#iphone'
function phoneData(){
  const pick=issue()
  if(!pick || pick.mode!=='links' || pick.playlistId || pick.date!==date()) return null
  const data=pick.id===s.draft?.id?s.trial:pick.id===s.latest?.id?s.phone:null
  return data?.date===pick.date && data.tracks?.length ? data : null
}
function phoneDialog(){
  const data=phoneData()
  if(!data) throw Error('Обновите данные и выберите сегодняшний выпуск.')
  const trial=issue().id===s.draft?.id
  const url='shortcuts://run-shortcut?name=4oniongore&input=text&text='+encodeURIComponent(JSON.stringify(data))
  modal(trial?'Проверка на iPhone':'Создать на iPhone',
    '<p><b>'+esc(data.name)+'</b> · Треков для поиска — '+data.count+'.</p>'+
    '<p>Один раз соберите команду «4oniongore» в приложении «Быстрые команды». Она проверит ID песен и создаст плейлист в «Музыке».</p>'+
    '<p>'+external(guide,'Настроить без Apple Developer')+'</p>'+
    (trial?'<p>Это проба с отдельным названием. Черновик останется в панели.</p>':
      '<p>Если этот выпуск уже есть в «Музыке», повторный запуск может создать копию.</p>')+
    '<div class="actions"><a id="shortcut" class="button primary" href="'+esc(url)+'">Запустить команду</a></div>'+
    '<p class="sub">Откройте панель в Safari на iPhone. В команду передаются название, дата, описание, количество и ID песен. Проверьте результат в «Музыке».</p>')
}
function ratio(tracks){
  const values=tracks?Object.keys(groups).map(g=>tracks.filter(t=>t.group===g).length):[21,10,4]
  return `<section class="composition"><div class="row"><h2>${tracks?'Состав выпуска':'План выпуска'}</h2><span>${tracks?tracks.length+' из 35':'До 35 треков'}</span></div>
    <div class="segments" aria-hidden="true">${values.map((n,i)=>n?`<progress class="tone${i}" max="1" value="1" data-count="${n}"></progress>`:'').join('')}</div>
    <div class="legend">${Object.values(groups).map((g,i)=>`<div><i class="tone${i}"></i><b>${values[i]}</b> ${g}</div>`).join('')}</div></section>`
}
function trackRow(t,i) {
  const link=/^https:\/\/music\.apple\.com\/[a-z]{2}\/song\/\d+$/.test(t.url)?t.url:null
  const pills=[groups[t.group],t.fresh&&'Новинка',t.forgotten&&'Из истории',t.saved&&'Сохранено',t.plays>1&&'Повтор'].filter(Boolean)
  return `<li class="track"><span class="num">${String(i+1).padStart(2,'0')}</span>
    <div class="trackinfo"><strong>${esc(t.title)}</strong><div class="artists">${t.artists.map((a,j)=>button('artist',a+(rating(a)!==100?' · '+rating(a)+'%':''),'',rating(a)===100?'credit':'credit rated',`data-index="${i}" data-artist="${j}" aria-label="Оценить ${esc(a)}"`)).join('<span> · </span>')}</div>
    <details><summary>Почему этот трек?</summary><p>${esc(t.reason)}</p><small>${esc([t.album,...pills].filter(Boolean).join(' · '))}</small></details></div>
    <span class="group">${esc(pills.slice(0,2).join(' · '))}</span>
    ${link?`<a class="square open" href="${link}" target="_blank" rel="noopener noreferrer" aria-label="Открыть в Apple Music · ${esc(t.title)}">${icon('external')}</a>`:''}</li>`
}
function today(){
  const pick=issue(),draft=pick && pick.id===s.draft?.id,valid=draft && pick.date===date()
  const title=pick?.name||'4oniongore ['+date().slice(-2)+':'+date().slice(5,7)+']'
  const done=s?.latest?.date===date()
  let actions=''
  if(!s) actions=button('login','Подключить GitHub','link','primary')+external(repo+'#readme','Как настроить','button')
  else if(s.pending) actions=button('recover','Сверить с Apple Music','reload','primary')+button('unlock','Снять блокировку')
  else if(valid) actions=(pick.tracks.length?button('publish','Опубликовать','play','primary'):'')+button('rebuild','Пересобрать','shuffle')
  else if(!done && s.checks.brainz?.ok && s.checks.apple?.ok) actions=button('draft','Собрать черновик','add','primary')
  else if(!done) actions=button('check','Проверить подключения','link','primary')
  if(phoneData()) actions+=button('phone',draft?'Проверить на iPhone':'Создать на iPhone','notes',draft?'':'primary')
  if(pick?.tracks.length) actions+=button('copy','Скопировать ссылки','link')
  const badge=!s?'Apple Music':!pick?'Первый выпуск':draft?'Черновик':pick.playlistId?'В Apple Music':'Опубликовано в панели'
  return `<section class="hero"><div class="art"><img src="${esc(cover())}" alt="Обложка 4oniongore" width="300" height="300">${s?square('art','Обложка','camera'):''}</div>
    <div class="herotext"><div class="eyebrow">${icon('notes')} ${badge}</div><h2>${esc(title)}</h2>
    <p>Ежедневная подборка · YLEMET CODE</p><div class="sub">${icon('clock')} 12:00 · Екатеринбург${s?' · '+(s.paused?'На паузе':'Ежедневно'):''}</div>
    <div class="actions">${actions}</div></div></section>
    ${s?.pending?'<p class="warn">Не получено подтверждение от Apple. Повторный выпуск заблокирован.</p>':''}
    ${s?.last?`<p class="notice ${s.last.ok?'':'warn'}">${format(s.last.at)} · ${esc(s.last.message)}</p>`:''}
    ${s?.warnings.map(x=>`<p class="warn">${esc(x)}</p>`).join('')||''}
    ${allIssues().length>1?`<label class="picker">Выпуск<select id="issue">${allIssues().map(x=>`<option value="${esc(x.id)}" ${x===pick?'selected':''}>${x.id===s.draft?.id?'Черновик · ':''}${esc(x.name)}</option>`).join('')}</select></label>`:''}
    ${ratio(pick?.tracks)}
    ${pick?.tracks.length?`<section><div class="row"><h2>Треки</h2>${edits.size?button('save','Сохранить оценки · '+edits.size,'check','primary'):''}</div>
    <p class="sub">Нажмите на имя, чтобы оценить участника.</p><ol>${pick.tracks.map(trackRow).join('')}</ol></section>`:
    `<div class="intro">${icon(s?'notes':'lock')}<div><h3>${!s?'Личная подборка':pick?'Нет подходящих треков':'Первый черновик'}</h3>
    <p>${!s?'Подключите GitHub, чтобы открыть треки, объяснения и оценки. Данные хранятся в приватном репозитории.':pick?'Проверьте историю в ListenBrainz и попробуйте пересобрать выпуск.':'Укажите регион Apple Music в настройках, проверьте подключения и соберите выпуск.'}</p></div></div>`}`
}
function ratings(){
  const data=new Map(Object.entries(s.ratings))
  for(const [k,v] of edits) data.set(k,v)
  const pendingEdits=edits.size?`<div class="actions">${button('save','Сохранить · '+edits.size,'check','primary')+button('reset','Отменить')}</div>`:''
  return `<p>Оценка влияет на будущие подборки. У каждого участника совместного трека свой вес. Без оценки — 100%.</p>${pendingEdits}
    <section class="lists">${weights.filter(w=>w!==100).map(w=>{
      const list=[...data.values()].filter(x=>x.value===w).sort((a,b)=>a.name.localeCompare(b.name,'ru'))
      return `<details data-weight="${w}"><summary>${icon('next')}<b>${labels[w]}</b><span>${w}%</span><em>${list.length}</em></summary>
        ${list.map(x=>`<div class="row entry">${button('edit',x.name,'','plain',`data-name="${esc(x.name)}"`)}
          ${square('remove','Удалить оценку '+x.name,'close',`data-name="${esc(x.name)}"`)}</div>`).join('')||'<p class="sub">Список пуст</p>'}</details>`
    }).join('')}</section>`
}
function stats(){
  const t=s.stats
  return `<div class="row"><h2>За 30 дней</h2>${button('sync','Обновить','reload')}</div>
    <div class="numbers">${[['Выпусков',t.issues],['Рекомендаций',t.total],['Скробблов',s.listenCount]].map(([k,v])=>`<div><b>${v??'—'}</b><span>${k}</span></div>`).join('')}</div>
    <section><h2>Что понравилось</h2>${[['Послушали','played'],['Повторили','repeated'],['Сохранили','saved']].map(([label,key])=>{
      const count=t[key]||0, pct=t.total?Math.round(count/t.total*100):0
      return `<div class="metric"><div class="row"><h3>${label}</h3><span>${t.total?count+' из '+t.total+' · '+pct+'%':'Нет данных'}</span></div><progress max="100" value="${pct}"></progress></div>`
    }).join('')}</section>
    <p>Считаем треки, которые вы включили после выпуска, повторили хотя бы один раз или добавили в выбранные плейлисты. Сохранения до публикации исключены.</p>
    <p class="sub">Последнее прослушивание · ${format(s.lastListen)}<br>Синхронизация · ${format(s.synced)}<br>Архив ListenBrainz · ${s.archiveComplete?'обработан':'пока неполный'}</p>`
}
function settings(){
  const auto=s.mode==='music'
  const lists=s.playlists.map(p=>({id:p.id,name:p.name}))
  return `<section class="box"><div class="row"><h2>Расписание</h2>${button(s.paused?'resume':'pause',s.paused?'Включить':'Пауза',s.paused?'play':'pause')}</div>
    <p>Ежедневно в 12:00 по Екатеринбургу · ${s.paused?'на паузе':'включено'}</p>
    <p class="sub">Черновик собирается с 11:17. GitHub Actions может запуститься с задержкой.</p></section>
    <section class="box"><div class="row"><h2>Подключения</h2>${button('check','Проверить','reload')}</div>
    ${[['github','GitHub'],['brainz','ListenBrainz'],['apple','Apple Music']].map(([k,name])=>{
      const status=k==='github'?{ok:true,label:'Приватный репозиторий'}:s.checks[k]
      return `<div class="checkrow"><strong><i class="dot ${status?(status.ok?'ok':'bad'):''}"></i>${name}</strong><span>${esc(status?.label||'Не проверено')}</span></div>`
    }).join('')}
    <div class="links">${external(repo+'/actions','Запуски Actions')}${external(repo+'#readme','Установка')}</div></section>
    <section class="box"><h2>Публикация</h2><form id="config">
      <label>Режим<select id="mode"><option value="links" ${auto?'':'selected'}>iPhone · Быстрые команды и ссылки</option><option value="music" ${auto?'selected':''}>Напрямую через MusicKit</option></select></label>
      <p class="sub">Без Apple Developer плейлист создаёт ваш iPhone. ${external(guide,'Настроить команду')}</p>
      <label>Регион учётной записи Apple<input type="text" id="region" maxlength="2" minlength="2" required pattern="[a-zA-Z]{2}" value="${esc(s.region.toUpperCase())}"></label>
      <p class="sub">Две латинские буквы, например RU, KZ или US. Изменение режима или региона удалит текущий черновик и включит паузу.</p>
      <h3>Два плейлиста сохранений</h3>
      <p class="sub">Для автоматического чтения подключите MusicKit и нажмите «Проверить». Оставьте оба поля пустыми для ручного обновления.</p>
      ${[0,1].map(n=>`<label>Плейлист ${n+1}<select id="p${n}"><option value="">Не выбран</option>${lists.map(x=>`<option value="${esc(x.id)}" ${s.chosen[n]===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`).join('')}
      <button class="primary">Сохранить настройки</button>
    </form></section>
    ${!s.chosen.length?`<section class="box"><h2>Сохранения вручную</h2><p class="sub">Каждое обновление заменяет список целиком.</p>
    ${s.slots.map((slot,i)=>`<div class="row entry"><div>${esc(slot.name)||'Плейлист '+(i+1)}<small> · ${slot.count}</small></div>${button('slot','Обновить','','',`data-index="${i}"`)}</div>`).join('')}</section>`:''}
    <section class="box"><div class="row"><h2>Обложка</h2>${button('art','Изменить','camera')}</div></section>
    <button class="plain" data-do="logout">Выйти из панели</button>`
}
function render(){
  const open=[...document.querySelectorAll('.lists details[open]')].map(e=>e.dataset.weight)
  const page=location.hash.slice(1)
  current=Object.hasOwn(names,page)?page:'today'
  document.title='4oniongore · '+names[current]
  $('#page').textContent=names[current]
  for(const a of document.querySelectorAll('nav a')) {
    if(a.hash==='#'+current)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  $('#account').innerHTML=s?`<button data-do="settings" class="status"><i class="dot ${s.paused?'':'ok'}"></i>${s.paused?'Пауза':'Активно'}</button>${square('refresh','Обновить панель','reload')}`:
    `<span class="offline">${icon('lock')} Нет подключения</span>`
  $('#busy').hidden=!pending
  if(pending) $('#busy').innerHTML=`<span class="spin"></span>Выполняется в GitHub Actions… ${external(repo+'/actions','Статус')}`
  $('#content').innerHTML=current==='today'?today():s?({ratings,stats,settings})[current]():
    `<div class="intro">${icon('lock')}<div><h3>Закрытый раздел</h3><p>Для доступа к личным данным подключите GitHub.</p>${button('login','Подключить GitHub','link','primary')}</div></div>`
  for(const e of document.querySelectorAll('.lists details')) e.open=open.includes(e.dataset.weight)
  for(const p of document.querySelectorAll('.segments progress')) p.style.flexGrow=p.dataset.count
  if(pending) for(const b of document.querySelectorAll('#content button:not(.credit):not([data-do="logout"])')) b.disabled=true
}
function rate(artist){
  if(pending?.task==='ratings') throw Error('Сохраняем предыдущие оценки.')
  activeArtist=artist
  modal(artist,`<p>Вес исполнителя в следующих выпусках</p><div class="rates">${weights.map(w=>
    `<button data-do="rate" data-value="${w}" aria-pressed="${rating(artist)===w}">${labels[w]} <span>${w}%</span></button>`).join('')}</div>`)
}
function change(artist,value){
  if((s.ratings[norm(artist)]?.value??100)===value) edits.delete(norm(artist))
  else edits.set(norm(artist),{name:artist,value})
  close();render()
  if(edits.size && current==='today') toast('Оценка выбрана. Нажмите «Сохранить оценки» над треками.')
}
function art(){
  modal('Обложка',`<img class="preview" src="${esc(cover())}" alt="Текущая обложка"><p>Здесь меняется обложка панели. Для Apple Music скачайте изображение и выберите его при редактировании плейлиста.</p>
    <div class="actions">${button('upload','Выбрать фото','camera','primary')+button('download','Скачать')+(s.cover?button('default','Сбросить'):'')}</div>`)
}
async function squareImage(src,size) {
  const img=new Image()
  img.src=src
  await img.decode()
  const canvas=document.createElement('canvas'),len=Math.min(img.width,img.height)
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d')
  ctx.drawImage(img,(img.width-len)/2,(img.height-len)/2,len,len,0,0,size,size)
  return canvas
}
$('#image').addEventListener('change',async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  try{
    if(file.size>16000000) throw Error('Выберите изображение до 16 МБ.')
    const src=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(file)})
    for(const n of [768,512,384,256]){
      const canvas=await squareImage(src,n)
      for(const q of [.86,.73,.60,.45]) {
        const image=canvas.toDataURL('image/jpeg',q)
        if(image.length<54000) return await dispatch('cover',{image})
      }
    }
    throw Error('Не удалось уменьшить фото. Выберите другое.')
  }catch(e){error(e)}
})
function parseItems(text){
  return text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(line=>{
    if(/^https:\/\/music\.apple\.com\//i.test(line)) {
      const u=new URL(line), id=u.searchParams.get('i')||u.pathname.match(/\/song\/(?:[^/]+\/)?(\d+)\/?$/)?.[1]
      if(/^\d+$/.test(id||'')) return id
    }
    const parts=line.split(/\s+[—–-]\s+/)
    if(parts.length>=2) return [parts.shift(),parts.join(' — ')]
    throw Error('Проверьте строку «'+line.slice(0,60)+'». Нужна ссылка на песню или пара «Исполнитель — Трек».')
  })
}
document.addEventListener('submit',async e=>{
  e.preventDefault()
  const f=e.target,submit=f.querySelector('button')
  submit.disabled=true
  try{
    if(f.id==='login'){
      const input=$('#token').value.trim()
      if(!input.startsWith('github_pat_')) throw Error('Нужен персональный токен с точечным доступом, начинающийся с github_pat_.')
      const epoch=++generation
      token=input
      const next=await readState()
      if(epoch!==generation || !$('#dialog').open) {if(epoch===generation) token='';return}
      s=next;close();render()
    }else if(f.id==='config'){
      const chosen=[$('#p0').value,$('#p1').value].filter(Boolean)
      if(chosen.length && new Set(chosen).size!==2) throw Error('Выберите два разных плейлиста или снимите оба.')
      const mode=$('#mode').value,region=$('#region').value.toLowerCase()
      if((s.draft || !s.paused) && (mode!==s.mode || region!==s.region) && !confirm('Сбросить черновик и поставить расписание на паузу?')) return
      await dispatch('configure',{chosen,region,mode})
    }else if(f.id==='slot'){
      const items=parseItems($('#items').value)
      if(!confirm('Заменить текущее содержимое? Новых строк — '+items.length+'.'))return
      await dispatch('slot',{index:slotIndex,name:$('#slotname').value.trim(),items})
    }
  }catch(err){
    if(f.id==='login') token=''
    error(err)
  }finally{submit.disabled=false}
})
document.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-do]')
  if(!b)return
  const {do:action,index,artist,value,name}=b.dataset
  try {
    switch(action) {
      case 'login':login();break
      case 'close':close();break
      case 'logout':if(!edits.size||confirm('Выйти без сохранения оценок?'))logout();break
      case 'settings':location.hash='settings';break
      case 'refresh':await refresh();toast('Данные обновлены');break
      case 'phone':phoneDialog();break
      case 'artist':rate(issue().tracks[index].artists[artist]);break
      case 'rate':change(activeArtist,Number(value));break
      case 'edit':rate(name);break
      case 'remove':change(name,100);break
      case 'reset':edits.clear();render();break
      case 'save':await dispatch('ratings',{edits:[...edits.values()]});break
      case 'copy':await navigator.clipboard.writeText(issue().tracks.map(t=>t.url).join('\n'));toast('Ссылки скопированы');break
      case 'art':art();break
      case 'upload':$('#image').click();break
      case 'download':{
        const a=document.createElement('a')
        a.href=s.cover||(await squareImage('cover.svg',1200)).toDataURL('image/jpeg',.95)
        a.download='4oniongore.jpg';a.click();break
      }
      case 'default':await dispatch('cover',{image:''});break
      case 'slot':
        slotIndex=Number(index)
        modal('Плейлист '+(slotIndex+1),`<form id="slot"><label>Название<input id="slotname" required maxlength="120" value="${esc(s.slots[index].name)}"></label>
          <label>Ссылка Apple Music на каждую песню или «Исполнитель — Трек», по одной строке<textarea id="items" rows="7"></textarea></label>
          <p>Вставьте список целиком. Пустое поле очистит текущие сохранения.</p><button class="primary">Заменить список</button></form>`);break
      case 'publish':
        if(confirm((s.mode==='music'?'Создать плейлист в Apple Music':'Зафиксировать выпуск для быстрой команды на iPhone')+'? Второй выпуск сегодня создать нельзя.'))
          await dispatch('publish',{id:issue().id})
        break
      case 'unlock':
        if(confirm('Проверьте медиатеку. Снимайте блокировку только если плейлист точно не появился. Продолжить?'))
          await dispatch('unlock',{id:s.pending.id})
        break
      case 'resume':
        if(confirm('Включить ежедневный выпуск '+(s.mode==='music'?'в Apple Music':'для быстрой команды на iPhone')+'?')) await dispatch('resume')
        break
      case 'check':case 'sync':case 'draft':case 'rebuild':case 'pause':case 'recover':
        await dispatch(action);break
    }
  }catch(err){error(err)}
})
document.addEventListener('change',e=>{if(e.target.id==='issue'){selected=e.target.value;render()}})
window.addEventListener('hashchange',()=>{render();scrollTo(0,0)})
window.addEventListener('pagehide',()=>{generation++;token='';s=null;pending=null;edits.clear();close();$('#modal').replaceChildren();render()})
window.addEventListener('beforeunload',e=>{if(edits.size){e.preventDefault();e.returnValue=true}})
render()
