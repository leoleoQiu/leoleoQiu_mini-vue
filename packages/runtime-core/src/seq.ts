export default function getSequence(arr){
  // 记录最终的结果索引
  let res = []
  // 存放索引
  let p = []
  for(let i=1;i<arr.length;i++){
    const num = arr[i]
    if(num === 0) continue // 0代表空节点 直接跳过
    res.length === 0 ? res.push(i) : null
    // 比最后一个还大 直接push
    if(num > arr[res[res.length - 1]]){
      p[i] = res[res.length - 1]
      res.push(i)
      continue
    }
    let start = -1, end = res.length
    // 二分查找比num小的最后一个数
    while(start + 1 < end){
      const mid = (start + end)/2 | 0
      if(arr[res[mid]] < num){
        start = mid
      } else {
        end = mid
      }
    }
    // 替换掉比num大的数
    p[i] = res[end - 1] // 记录前驱节点
    res[end] = i

    let len = res.length
    let last = res[len - 1]
    while(len-- > 0){
      res[len] = last
      last = p[last]
    }
  }
  return res
}