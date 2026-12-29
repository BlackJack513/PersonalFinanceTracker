import {categories} from './icons.js'

export function localDay(d = new Date()) {
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-')
}
export function validDay(day) {
  return typeof day==='string' && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(day) && localDay(new Date(day+'T12:00:00'))===day
}
export function previousDay(day) {
  const d = new Date(day+'T12:00:00')
  d.setDate(d.getDate()-1)
  return localDay(d)
}
export function dayLabel(day) {
  if (day===localDay()) return '今天'
  if (day===previousDay(localDay())) return '昨天'
  const [year,month,date] = day.split('-')
  return (year===localDay().slice(0,4) ? '' : year+'年') + (+month)+'月'+ (+date)+'日'
}
export function inputAmount(raw,key) {
  if(key==='erase') return raw.slice(0,-1)
  if(key==='.') return raw.includes('.') ? raw : (raw||'0')+'.'
  if(!/^[0-9]$/.test(key)) return raw
  const next = (raw==='0' ? '' : raw)+key
  return /^\d{1,8}(\.\d{0,2})?$/.test(next) ? next : raw
}
export function cents(raw) {
  const [whole,part=''] = raw.split('.')
  return Number(whole)*100 + Number(part.padEnd(2,'0'))
}
const decimal = new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})
export function money(value) { return decimal.format(value/100) }
export function sum(rows,type) {
  return rows.reduce((total,row)=>total+(row.type===type ? row.amount : 0),0)
}

function validRow(row) {
  return row && typeof row.id==='string' && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(row.id)
    && ['out','in'].includes(row.type) && categories[row.type].includes(row.category)
    && Number.isSafeInteger(row.amount) && row.amount>0 && row.amount<1e10
    && validDay(row.day) && typeof row.note==='string' && row.note.length<=100
    && Number.isSafeInteger(row.created) && row.created>0 && row.created<8640000000000000
}
export function parseBackup(text) {
  const data = JSON.parse(text)
  if (data?.format!=='qingji-1' || !Array.isArray(data.rows) || data.rows.length>100000 ||
      !data.rows.every(validRow) || new Set(data.rows.map(r=>r.id)).size!==data.rows.length) {
    throw Error('Invalid backup')
  }
  return data.rows.map(({id,amount,type,category,day,note,created})=>({id,amount,type,category,day,note,created}))
}

let db
export async function connect(){
  db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open('qingji:'+new URL('.',location.href).pathname,1)
    req.onupgradeneeded=()=>req.result.createObjectStore('entries',{keyPath:'id'})
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
function transaction(mode,work){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('entries',mode)
    tx.oncomplete=()=>resolve(request?.result)
    tx.onabort=()=>reject(tx.error)
    let request
    try { request=work(tx.objectStore('entries')) }
    catch(e){ tx.abort(); reject(e) }
  })
}
export async function readAll() {
  const rows=await transaction('readonly',store=>store.getAll())
  return rows.sort((a,b)=>b.day.localeCompare(a.day)||b.created-a.created)
}
export function add(rows) {
  if (!rows.every(validRow)) throw Error('Invalid record')
  return transaction('readwrite',store=>{for(const row of rows) store.add(row)})
}
export function remove(id) {
  return transaction('readwrite',store=>store.delete(id))
}
