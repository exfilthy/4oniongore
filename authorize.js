'use strict'
const get=id=>document.getElementById(id)
const statusText=text=>get('result').textContent=text
let music
const timer=setTimeout(()=>statusText('MusicKit не загрузился. Проверьте сеть и обновите страницу.'),15000)
document.addEventListener('musickitloaded',()=>{
  clearTimeout(timer)
  get('prepare').disabled=false
  statusText('Код действует 30 минут с момента создания.')
})
get('prepare').onclick=async()=>{
  const developerToken=get('jwt').value.trim()
  if(!/^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(developerToken)) return statusText('Нужен временный код из web-token.txt.')
  get('prepare').disabled=true
  try {
    await MusicKit.configure({developerToken,app:{name:'4oniongore',build:'1.0.0'}})
    music=MusicKit.getInstance()
    get('jwt').value=''
    get('prepare').hidden=true
    get('authorize').hidden=false
    statusText('Разрешите всплывающее окно Apple и подтвердите доступ к медиатеке.')
  } catch{
    statusText('Не удалось подготовить MusicKit. Проверьте срок кода и адрес страницы.')
    get('prepare').disabled=false
  }
}
get('authorize').onclick=async()=>{
  try{
    const token=await music.authorize()
    if(!token || typeof token!=='string') throw Error()
    get('user').value=token
    get('authorize').hidden=true
    get('ready').hidden=false
    statusText('Доступ подтверждён. Не пересылайте токен другим людям.')
  }catch{statusText('Apple не подтвердила доступ. Проверьте подписку и разрешение всплывающих окон.')}
}
get('copy').onclick=async()=>{
  try {await navigator.clipboard.writeText(get('user').value);statusText('Скопировано. После сохранения секрета очистите буфер обмена.')}
  catch{get('user').select();statusText('Скопируйте выделенный токен вручную.')}
}
function clearFields(){
  get('user').value=get('jwt').value=''
  get('ready').hidden=true
  statusText('Поля очищены. Закройте вкладку.')
}
get('clear').onclick=clearFields
window.addEventListener('pagehide',clearFields)
