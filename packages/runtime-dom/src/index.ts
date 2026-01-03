import { nodeOps } from "./nodeOps"
import { patchOps } from "./patchOps"

export const renderOptions = Object.assign({ patchProp:patchOps }, nodeOps)

