// 不采用onClick 这种直接更新是因为响应式
// 如果直接更换，上一次建立的响应式数据仍在 导致内存泄漏
const createInvoker = (nextValue) => {
  const invoker = () => invoker.value()
  invoker.value = nextValue
  return invoker
} 

export function patchEvent(el, key, nextValue) {
  const invokers = el._vei || (el._vei = {})
  const exist = invokers[key]
  const eventName = key.slice(2).toLowerCase()
  //如果之前存在
  if(exist && nextValue){
    return exist.value = nextValue
  }
  //之前不存在
  if(!exist && nextValue){
    const invoker = invokers[key] = createInvoker(nextValue)
    return el.addEventListener(eventName, invoker)
  }
  //之前存在 现在不存在
  if(exist && !nextValue){
    el.removeEventListener(eventName, exist)
    invokers[key] = undefined
  }
}