import {writeFileSync, mkdirSync} from 'node:fs'
import {dirname} from 'node:path'
import {projectFile} from '../../paths.mjs'
import {scan, sources} from './graph.mjs'

const purposes = {
  app: '启动、帧循环、输入和场馆互动适配',
  core: '几何、开洞、多边形和通用计算',
  world: '场景装配与分段加载',
  'world/layout': '分区、落点、商业用地、路网与商场平面',
  'world/architecture': '塔楼、立面、屋面和构造',
  'world/commerce': '裙房、地下商业、橱窗与店内陈设',
  'world/commerce/exhibition': '漫潮社与策展空间',
  'world/commerce/prism': '折光湾与水镜花庭',
  'world/districts': '片区、社区、公共建筑与公园',
  'world/foundry': '旧机务段、工场与工业遗产景观',
  'world/landscape': '地形、岸线、植被、风场和天际线',
  'world/streets': '步行街、市政设施和街具',
  'world/venues': '可交互展项、日轮云舱、染坊、种子庭与音台',
  'world/waterfront': '船坞、码头、湿地与鸟类',
  'transport/driving': '车辆、车流、乘车、自驾、导航与预约',
  'transport/ferries': '渡口、栈桥、船舶与湾线服务',
  'transport/rail': '线路、站厅、站台、列车与乘车过程',
  'transport/roads': '道路、匝道、停车场、桥梁与车行标志',
  'transport/walking': '人行通行面、楼梯、电梯、步行寻路与乘坐状态',
  'people/appearance': '人物造型、服饰与表情',
  'people/animation': '骨骼、姿态、握持与动作细节',
  'people/crowd': '行人、人群、骑行、排队与交互',
  'ui/map': '地图、地址、导览、步行与道路查询',
  'ui/notebook': '城市手记和放映室界面',
  'ui/signage': '场景内的导视、信息屏、站牌与独立图册',
  audio: '声景、车辆、站台与交互音频',
  rendering: '画质、照明、材质、可见性和 WebGL 绘制',
  cinema: '漫游场景取景点、时间轴、列车和街角人物入场',
  generated: '离线计算结果，修改来源后重新生成',
}

export function index(inputs) {
  const files = sources(inputs)
  const groups = new Map(Object.keys(purposes).map(k => [k, []]))
  for (const f of files) {
    const dir = f.slice(4, f.lastIndexOf('/'))
    if (!groups.has(dir)) throw new Error('Describe new module in tools/project/manual.mjs: ' + dir)
    groups.get(dir).push(f)
  }
  const lines = [
    '# 澄屿运行时模块索引', '',
    '从项目根目录运行 `npm run docs:map` 生成本页。职责说明在 [索引工具](../../packages/helia/tools/project/manual.mjs) 维护。',
    '', '共 ' + files.length + ' 个脚本。查直接依赖和使用方可运行 `npm run deps -- src/world/layout/destinations.js`，路径相对于 [工程目录](../../packages/helia/)。',
    '', '这里按文件归属列出，具体的调用方向以导入关系为准。构建说明见[项目首页](../../README.md)。',
    '', '| 目录 | 职责 | 脚本 |', '| --- | --- | --- |',
  ]
  for (const [group, list] of groups) {
    if (!list.length) throw new Error('Remove empty module index: ' + group)
    const links = list.map(f => '[' + f.split('/').at(-1).replace(/\.m?js$/, '') + '](../../packages/helia/' + f + ')')
    lines.push('| [' + group + '](../../packages/helia/src/' + group + '/) | ' + purposes[group] + ' | ' + links.join(' · ') + ' |')
  }
  return lines.join('\n') + '\n'
}

export const target = projectFile('docs/spec/模块索引.md')

if (import.meta.main) {
  const {inputs, issues} = await scan()
  if (issues.length) throw new Error(issues.join('\n'))
  mkdirSync(dirname(target), {recursive:true})
  writeFileSync(target, index(inputs))
  console.log('Wrote', target)
}
