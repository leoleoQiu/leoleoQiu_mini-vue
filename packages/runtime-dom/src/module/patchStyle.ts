export function patchStyle(el, preValue = {}, nextValue = {}) {
  const style = el.style;
  for(let key in nextValue){
    style[key] = nextValue[key]
  }
  for(let key in preValue){
    if(nextValue[key] == null){
      style[key] = null
    }
  }
}