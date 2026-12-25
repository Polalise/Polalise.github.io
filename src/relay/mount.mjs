import {mount} from './app.mjs'
import shell from './shell.html?raw'
import css from './site.css?raw'
const archive=new URLSearchParams(location.search).has('archive')
if(!archive){
 const style=document.createElement('style')
 style.textContent=css
 const previous=[...document.styleSheets]
 const saved=[...document.body.childNodes]
 document.head.append(style)
 previous.forEach(sheet=>sheet.disabled=true)
 document.body.innerHTML=shell
 try{
  mount()
  document.documentElement.dataset.edition='relay-09'
 }catch{
  style.remove()
  previous.forEach(sheet=>sheet.disabled=false)
  document.body.replaceChildren(...saved)
 }finally{document.documentElement.style.removeProperty('visibility')}
}
