import {browser,url} from './chrome.mjs'
try {
  const page=await browser.newPage({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2})
  page.on('pageerror',console.error)
  await page.goto(url)
  await page.waitForSelector('#keys button')
  await page.evaluate(()=>document.getAnimations().forEach(a=>a.pause()))
  await page.screenshot({path:'preview.png',animations:'disabled'})
  await page.setViewportSize({width:320,height:575})
  await page.screenshot({path:'test/small.png',animations:'disabled',scale:'css'})
}finally{await browser.close()}
