import {icon,bubble,categories} from './icons.js'
import {connect,readAll,add,remove,localDay,previousDay,validDay,dayLabel,inputAmount,cents,money,sum,parseBackup} from './data.js'

const $ = selector => document.querySelector(selector)
const app=$('#app'), sheet=$('#sheet'), toast=$('#toast')
const blank=()=>({type:'out',category:'日常',raw:'',day:null,note:''})
let draft=blank(), rows=[], ready=false, busy=false, masked=false, timer, clearTimer
let shownDay=localDay()
const prefs='qingji:'+new URL('.',location.href).pathname
function preference(key,value){
  try {
    if(value!==undefined) localStorage.setItem(prefs+key,value)
    return localStorage.getItem(prefs+key)
  } catch { return null }
}
masked=preference('mask')==='1'
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const escapeHTML = text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const keys=['1','2','3','4','5','6','7','8','9','.','0','erase']
$('#keys').innerHTML=keys.map(key=>key==='erase'?
  `<button data-key="erase" aria-label="退格，长按清空">${icon('erase')}</button>`:
  `<button data-key="${key}">${key}</button>`).join('')

function renderSummary(){
  shownDay=localDay()
  const month=rows.filter(r=>r.day.startsWith(shownDay.slice(0,7)))
  const total=sum(month.filter(r=>r.day===shownDay),'out')
  const formatted=masked?'••••':money(total)
  $('#total').innerHTML='<small>¥</small>'+formatted
  $('#total').style.fontSize=formatted.length>6 ? Math.min(10,76/(formatted.length+1))+'cqw':''
  $('#monthTotal').innerHTML=`本月支出 <strong>¥${masked?'••••':money(sum(month,'out'))}</strong>${icon('right')}`
  $('#eye').innerHTML=icon(masked?'hidden':'eye')
  $('#eye').ariaLabel=masked?'显示统计金额':'隐藏统计金额'
}
function categoryButton(name){
  return `<button class="cat" data-category="${name}" aria-pressed="${draft.category===name}">${bubble(name)}${name}</button>`
}
function renderCategories(){
  const quick=categories[draft.type].slice(0,5)
  if(!quick.includes(draft.category)) quick[4]=draft.category
  $('#categories').innerHTML=quick.concat('更多').map(categoryButton).join('')
}
function renderAmount(){
  const amount=$('#amount')
  amount.innerHTML=`<small>¥</small><span class="digits ${draft.raw?'':'empty'}">${draft.raw||'0.00'}</span>`
  amount.style.fontSize=draft.raw.length>6 ? 82/(draft.raw.length+1)+'cqw':''
}
function renderDraft(){
  app.classList.toggle('income',draft.type==='in')
  document.querySelectorAll('[data-type]').forEach(el=>el.ariaPressed=String(el.dataset.type===draft.type))
  $('#date span').textContent=dayLabel(draft.day||localDay())
  $('#note span').textContent=draft.note||'备注'
  renderCategories()
  renderAmount()
}
function closeSheet(){
  if(sheet.open) sheet.close()
  app.append(toast)
  sheet.innerHTML=''
}
function showSheet(title,contents,wide=false){
  toast.hidden=true
  sheet.classList.toggle('tall',wide)
  sheet.innerHTML=`<div class="sheet-head"><h2 id="sheet-title">${title}</h2><button class="close" aria-label="关闭">${icon('x')}</button></div>
    <div class="body">${contents}</div>`
  sheet.append(toast)
  $('.close').onclick=closeSheet
  if(!sheet.open) sheet.showModal()
}
sheet.oncancel=e=>{e.preventDefault();closeSheet()}
sheet.onclick=e=>{
  if(e.target===sheet && e.clientY<sheet.getBoundingClientRect().top) closeSheet()
}
function message(text,undo){
  clearTimeout(timer)
  toast.textContent=text
  if(undo){
    const button=document.createElement('button')
    button.textContent='撤销'
    button.onclick=async()=>{
      toast.hidden=true
      try {await undo(); await refresh(); message('已撤销')}
      catch {message('撤销失败，请检查账单')}
    }
    toast.append(button)
  }
  toast.hidden=false
  timer=setTimeout(()=>toast.hidden=true,undo?4200:2400)
}
function keypress(key){
  if(busy) return
  toast.hidden=true
  const next=inputAmount(draft.raw,key)
  if(next===draft.raw && key!=='erase' && key!=='.') message(draft.raw.includes('.')?'最多输入两位小数':'整数部分最多八位')
  draft.raw=next
  renderAmount()
}
$('#keys').onclick=e=>{
  const key=e.target.closest('button')?.dataset.key
  if(key) keypress(key)
}
const erase=$('[data-key="erase"]')
erase.onpointerdown=()=>{clearTimer=setTimeout(()=>{draft.raw='';renderAmount()},550)}
for(const event of ['pointerup','pointercancel','pointerleave']) erase.addEventListener(event,()=>clearTimeout(clearTimer))
erase.oncontextmenu=e=>e.preventDefault()
document.addEventListener('keydown',e=>{
  if(sheet.open || e.metaKey || e.altKey || e.ctrlKey) return
  if(e.key==='Enter' && draft.raw) save()
  else if(e.key==='Backspace') keypress('erase')
  else if(keys.includes(e.key)) keypress(e.key)
  else return
  e.preventDefault()
})
$('.switch').onclick=e=>{
  const type=e.target.dataset.type
  if(type && type!==draft.type){
    draft.type=type
    draft.category=categories[type][0]
    renderDraft()
  }
}
function pickCategory(e){
  const name=e.target.closest('button')?.dataset.category
  if(!name) return
  if(name==='更多'){
    showSheet('选择分类',`<div class="all-cats">${categories[draft.type].map(categoryButton).join('')}</div>`)
    $('.all-cats').onclick=pickCategory
  }else{
    draft.category=name
    closeSheet()
    renderCategories()
  }
}
$('#categories').onclick=pickCategory
$('#eye').onclick=()=>{masked=!masked;preference('mask',Number(masked));renderSummary()}
function adjustKeyboard(){
  const vp=window.visualViewport
  if(vp && matchMedia('(max-width:539px)').matches){
    sheet.style.setProperty('--keyboard',Math.max(0,innerHeight-vp.height-vp.offsetTop)+'px')
  }
}
window.visualViewport?.addEventListener('resize',adjustKeyboard)
window.visualViewport?.addEventListener('scroll',adjustKeyboard)
$('#note').onclick=()=>{
  showSheet('备注',`<form><input aria-label="备注内容" placeholder="写点什么…" maxlength="100" enterkeyhint="done"><button class="primary">完成</button></form>`)
  const input=$('form input')
  input.value=draft.note
  input.focus()
  $('form').onsubmit=e=>{e.preventDefault();draft.note=input.value.trim();renderDraft();closeSheet()}
}
$('#date').onclick=()=>{
  const today=localDay()
  showSheet('记账日期',`<div class="sheet-foot"><button class="neutral" id="yesterday">昨天</button><button class="neutral" id="today">今天</button></div>
    <form><input type="date" aria-label="记账日期" value="${draft.day||today}" min="1000-01-01" max="${today}" required><button class="primary">完成</button></form>`)
  const select=day=>{if(validDay(day)&&day<=today){draft.day=day===today?null:day;renderDraft();closeSheet()}}
  $('#today').onclick=()=>select(today)
  $('#yesterday').onclick=()=>select(previousDay(today))
  $('form').onsubmit=e=>{e.preventDefault();select($('form input').value)}
}
async function refresh(){
  rows=await readAll()
  renderSummary()
}
async function save(){
  if(busy) return
  if(!ready) return message('本地存储不可用，请重新打开轻记')
  const amount=cents(draft.raw)
  if(!amount) return message('请输入大于 0 的金额')
  busy=true
  const {day,category,type,note}=draft
  try{
    const row={amount,category,type,note,day:day||localDay(),id:crypto.randomUUID(),created:Date.now()}
    await add([row])
    rows.unshift(row)
    draft=blank()
    renderDraft()
    renderSummary()
    message(`已记${type==='out'?'支出':'收入'} ¥${money(amount)}`,()=>remove(row.id))
    navigator.storage?.persist?.().catch(()=>{})
  }catch{message('保存失败，请检查设备存储空间')}
  finally{busy=false}
}
$('#save').onclick=save

function ledger(period=localDay().slice(0,7)){
  const day=period.length===10
  const entries=rows.filter(row=>row.day.startsWith(period))
  const [year,month]=period.split('-')
  const title=day?dayLabel(period):year+'年'+Number(month)+'月'
  const change=step=>{
    const d=new Date(period+(day?'':'-01')+'T12:00:00')
    if(day) d.setDate(d.getDate()+step)
    else d.setMonth(d.getMonth()+step)
    return localDay(d).slice(0,period.length)
  }
  let list='',last=''
  entries.forEach((row,i)=>{
    if(last!==row.day) list+=`<h3>${dayLabel(row.day)}</h3>`
    last=row.day
    const time=new Date(row.created).toTimeString().slice(0,5)
    list+=`<button class="row" data-row="${i}">${bubble(row.category)}
      <span class="details"><b class="ellipsis">${row.category}</b><small class="ellipsis">${escapeHTML(row.note)||time}</small></span>
      <span class="money ${row.type}">${row.type==='out'?'−':'+'}${money(row.amount)}</span>
      ${icon('right')}</button>`
  })
  showSheet('账单',`<div class="month-control">
    <button id="prev" aria-label="上一期" ${period.startsWith('1000-01')?'disabled':''}>${icon('left')}</button>
    <strong>${title}</strong>
    <button id="next" aria-label="下一期" ${period>=localDay().slice(0,period.length)?'disabled':''}>${icon('right')}</button>
    <button id="period">${day?'看整月':'回今天'}</button>
    </div>
    <div class="figures"><div>支出<b>¥${money(sum(entries,'out'))}</b></div><div>收入<b>¥${money(sum(entries,'in'))}</b></div></div>
    <div class="records">${list||`<div class="empty-list">${icon('book')}<p>这${day?'天':'个月'}还没有账单</p></div>`}</div>`,true)
  $('#prev').onclick=()=>ledger(change(-1))
  $('#next').onclick=()=>ledger(change(1))
  $('#period').onclick=()=>ledger(day?period.slice(0,7):localDay())
  $('.records').onclick=e=>{
    const button=e.target.closest('[data-row]')
    if(!button) return
    const row=entries[button.dataset.row]
    showSheet('账单详情',`<div class="detail">${bubble(row.category)}${row.category}
      <b class="money ${row.type}">${row.type==='out'?'−':'+'}¥${money(row.amount)}</b>
      <small>${row.day}</small><p>${escapeHTML(row.note)}</p></div>
      <div class="sheet-foot"><button id="back" class="neutral">返回</button><button id="delete" class="neutral danger">删除这笔</button></div>`)
    $('#back').onclick=()=>ledger(period)
    $('#delete').onclick=async()=>{
      try{
        await remove(row.id)
        await refresh()
        ledger(period)
        message('已删除',async()=>{await add([row]);await refresh();ledger(period)})
      }catch{message('删除失败，请重试')}
    }
  }
}
$('#ledger').onclick=$('#monthTotal').onclick=()=>ledger()
$('#total').onclick=()=>ledger(localDay())

function settings(){
  const backed=preference('backup')
  showSheet('设置',`<h3>本机账本 · 人民币</h3>
    <div class="group">
    <button class="row" id="export">${icon('export')}<span>导出备份</span>${icon('right')}</button>
    <button class="row" id="import">${icon('import')}<span>导入备份</span>${icon('right')}</button>
    </div>
    <p class="hint">共 ${rows.length} 笔 · ${backed?'上次导出 '+escapeHTML(backed):'尚未导出备份'}<br>账单仅保存在当前设备。换机或清除数据前，请将备份文件存到 iCloud 云盘等安全位置。</p>
    <h3>使用技巧</h3>
    <p class="hint">输入金额，点「记一笔」即可保存。长按退格键可以清空金额。点首页支出金额可查看当天账单。</p>
    <p class="hint">在 iPhone 的 Safari 中点「分享」→「添加到主屏幕」，从主屏幕打开一次，加载完成后即可离线使用。</p>`)
  $('#export').onclick=()=>{
    const data=new Blob([JSON.stringify({format:'qingji-1',rows})],{type:'application/json'})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(data)
    link.download='轻记-'+localDay()+'.backup.json'
    sheet.append(link)
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
    preference('backup',localDay())
    settings()
    message('请确认备份文件已保存')
  }
  $('#import').onclick=()=>$('#file').click()
}
$('#settings').onclick=settings
$('#file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file) return
  e.target.value=''
  try{
    if(file.size>50000000) throw Error()
    const incoming=parseBackup(await file.text())
    const known=new Set(rows.map(r=>r.id))
    const fresh=incoming.filter(r=>!known.has(r.id))
    if(!fresh.length) return message('没有需要导入的新账单')
    showSheet('导入备份',`<p class="hint">将新增 ${fresh.length} 笔，跳过 ${incoming.length-fresh.length} 笔重复记录。已有账单将保留。</p><button id="confirm" class="primary">确认导入</button>`)
    $('#confirm').onclick=async e=>{
      e.target.disabled=true
      try{await add(fresh);await refresh();closeSheet();message('已导入 '+fresh.length+' 笔')}
      catch{message('导入失败，请检查存储空间');e.target.disabled=false}
    }
  }catch{message('无法识别此备份文件')}
}

renderDraft()
renderSummary()
async function initialize(){
  try {await connect();await refresh();ready=true}
  catch {message('无法打开本地账本，请检查浏览器存储设置')}
}
initialize()
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){
    renderDraft()
    if(ready) refresh().catch(initialize)
    else initialize()
  }
})
setInterval(()=>{if(shownDay!==localDay()){renderSummary();renderDraft()}},30000)
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').catch(()=>message('离线缓存失败，请联网后重新打开'))
}
