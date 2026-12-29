import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
process.env.PORT ||= '4184'
const {server}=await import('../serve.mjs')
server.unref()
export const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].find(s=>existsSync(s)),
  headless:true
})
export const url='http://127.0.0.1:'+(process.env.PORT||4173)+'/'
