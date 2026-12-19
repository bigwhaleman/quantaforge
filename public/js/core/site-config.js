// 格物天枢 · QuantaForge — Site-Specific Core Configuration

export const RADAR_DIM_IDS = [
  'prediction',
  'counterfactual',
  'falsification',
  'scaling',
  'socratic',
  'retention',
];

export const SITE_CONFIG = {
  slug: 'quantaforge',
  title: '格物天枢 · QuantaForge',
  domain: 'physics',
  eventPrefix: 'quantaforge',
  storagePrefix: 'quantaforge',
  apiBase: '/api',
  radarDims: [
    {
      id: 'prediction',
      label: '先验预测力',
      shortLabel: '先验预测',
      desc: '物理仿真 POE 标度押注命中率与残差校准',
    },
    {
      id: 'counterfactual',
      label: '物理机制敏感度',
      shortLabel: '反事实极限',
      desc: '反事实物理开关探索与极限退化检验',
    },
    {
      id: 'falsification',
      label: '边界诊断力',
      shortLabel: '失效边界',
      desc: '模型失效边界判据识别与概念陷阱排雷',
    },
    {
      id: 'scaling',
      label: '量纲与量级直觉',
      shortLabel: '费米量纲',
      desc: '费米数量级估算精度与无量纲标度律构造',
    },
    {
      id: 'socratic',
      label: '独立推演深度',
      shortLabel: '苏格拉底',
      desc: '苏格拉底教练多轮自主推演与草稿逐行审计',
    },
    {
      id: 'retention',
      label: '长时稳态巩固',
      shortLabel: '长时留存',
      desc: '艾宾浩斯记忆稳定性与错题熔炉清零率',
    },
  ],
};

export default SITE_CONFIG;
