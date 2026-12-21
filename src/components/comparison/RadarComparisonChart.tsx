import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { getModelName } from '../../data/models';
import { formatMetric } from '../../lib/utils';
import type { ModelMetrics } from '../../types/metrics';
import type { ModelId } from '../../types/model';
import { LabTooltip, MODEL_CHART_COLORS } from './chartTheme';

type MetricKey = 'accuracy' | 'precision' | 'recall' | 'f1' | 'rocAuc';
const AXES: Array<{ key: MetricKey; label: string }> = [
  { key: 'accuracy', label: 'Accuracy' },
  { key: 'precision', label: 'Precision' },
  { key: 'recall', label: 'Recall' },
  { key: 'f1', label: 'F1' },
  { key: 'rocAuc', label: 'ROC-AUC' },
];

export function RadarComparisonChart({ models }: { models: ModelMetrics[] }) {
  if (!models.length) {
    return <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-white/[0.1] text-[12.5px] text-copy-muted">Select at least one model to draw the radar chart.</div>;
  }
  const data = AXES.map((axis) => {
    const row: Record<string, string | number> = { metric: axis.label };
    for (const model of models) row[model.modelId] = model[axis.key];
    return row;
  });

  return (
    <ResponsiveContainer width="100%" height={330}>
      <RadarChart data={data} cx="50%" cy="48%" outerRadius="70%">
        <PolarGrid stroke="rgba(255,255,255,0.1)" />
        <PolarAngleAxis dataKey="metric" tick={{ fill: '#9299A7', fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace' }} />
        <PolarRadiusAxis domain={[0.5, 1]} tick={false} axisLine={false} />
        <Tooltip content={<LabTooltip formatter={(value) => formatMetric(value)} />} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#9299A7', paddingTop: 4 }} />
        {models.map((model) => {
          const color = MODEL_CHART_COLORS[model.modelId as ModelId] ?? '#A78BFA';
          return (
            <Radar key={model.modelId} name={getModelName(model.modelId)} dataKey={model.modelId} stroke={color} fill={color} fillOpacity={0.11} strokeWidth={1.8} isAnimationActive animationDuration={700} />
          );
        })}
      </RadarChart>
    </ResponsiveContainer>
  );
}
