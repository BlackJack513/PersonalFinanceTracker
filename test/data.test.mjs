import {test} from 'node:test'
import assert from 'node:assert/strict'
import {inputAmount,cents,parseBackup,validDay,previousDay,sum} from '../app/data.js'

test('numeric keypad uses integer cents and limits decimals',()=>{
  const enter=s=>[...s].reduce(inputAmount,'')
  assert.equal(enter('0008.0.95'),'8.09')
  assert.equal(enter('.25'),'0.25')
  assert.equal(enter('123456789.00'),'12345678.00')
  assert.equal(cents('99.'),9900)
  assert.equal(cents('0.1')+cents('0.2'),30)
  assert.equal(cents(''),0)
  assert.equal(inputAmount('0','erase'),'')
  assert.equal(sum([{amount:1,type:'out'},{amount:3,type:'in'}],'out'),1)
})
test('date boundaries use local days',()=>{
  assert.equal(previousDay('2024-03-01'),'2024-02-29')
  assert.equal(previousDay('2026-01-01'),'2025-12-31')
  assert.equal(validDay('2025-02-29'),false)
})
test('reject corrupt, duplicate and negative backup entries',()=>{
  const row={id:crypto.randomUUID(),amount:1234,type:'out',category:'日常',note:'',created:Date.now(),day:'2025-02-28'}
  const parse=rows=>parseBackup(JSON.stringify({format:'qingji-1',rows}))
  assert.deepEqual(parse([row]),[row])
  assert.throws(()=>parse([row,row]))
  for(const changes of [{amount:-1},{amount:1.1},{day:'invalid'},{type:'in'},{category:'<b>'},{note:3},{id:23}]) {
    assert.throws(()=>parse([{...row,...changes}]))
  }
})
