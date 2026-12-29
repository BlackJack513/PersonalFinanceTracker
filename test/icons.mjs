import {browser,url} from './chrome.mjs'
import {writeFile} from 'node:fs/promises'
try {
  const page=await browser.newPage()
  await page.goto(url+'icon.svg')
  for(const width of [180,192,512]){
    await page.setViewportSize({width,height:width})
    const image=await page.screenshot()
    await writeFile('app/icon-'+width+'.png',image)
  }
}finally{await browser.close()}
