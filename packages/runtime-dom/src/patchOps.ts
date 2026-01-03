import { patchAttr } from "./module/patchAttr"
import { patchClass } from "./module/patchClass"
import { patchEvent } from "./module/patchEvent"
import { patchStyle } from "./module/patchStyle"
export const patchOps = (el,key,preValue,nextValue) => {
  if(key === 'class'){
    return patchClass(el,nextValue)
  }else if(key === 'style'){
    return patchStyle(el,preValue,nextValue)
  }else if(/^on/.test(key)){
    return patchEvent(el,key,nextValue)
  }else{
    return patchAttr(el,key,nextValue)
  }
}
