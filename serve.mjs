import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const mime={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json'}
const port=Number(process.env.PORT||4173)
export const server=createServer(async (request,response)=>{
  try{
    const url=new URL(request.url,'http://localhost')
    const name=url.pathname==='/'?'index.html':url.pathname.slice(1)
    const type=mime[name.split('.').at(-1)]
    if(!type || !/^[A-Za-z0-9.-]+$/.test(name)) throw Error()
    const data=await readFile(new URL('./app/'+name,import.meta.url))
    response.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'})
    response.end(data)
  }catch{response.writeHead(404);response.end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
