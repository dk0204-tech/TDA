import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getModelName } from '../../data/models';
import type { ModelMetrics, RocPoint } from '../../types/metrics';
import type { ModelId } from '../../types/model';
import { AXIS_TICK, CHART_AXIS, CHART_GRID, LabTooltip, MODEL_CHART_COLORS } from './chartTheme';

function interpolateTpr(curve: RocPoint[], fpr: number): number {
  if (!curve.length) return 0;
  if (fpr <= curve[0].fpr) return curve[0].tpr;
  if (fpr >= curve[curve.length - 1].fpr) return curve[curve.length - 1].tpr;
  for (let index = 0; index < curve.length - 1; index += 1) {
    const left = curve[index];
    const right = curve[index + 1];
    if (fpr >= left.fpr && fpr <= right.fpr) {
      const span = right.fpr - left.fpr;
      const t = span === 0 ? 0 : (fpr - left.fpr) / span;
      return left.tpr + t * (right.tpr - left.tpr);
    }
  }
  return curve[curve.length - 1].tpr;
}

export function ROCChart({ models }: { models: ModelMetrics[] }) {
  const withCurve = models.filter((model) => model.rocCurve && model.rocCurve.length >= 2);
  if (!withCurve.length) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-white/[0.1] px-5 text-center text-[12.5px] leading-relaxed text-copy-muted">
        {models.length ? 'The data source did not provide ROC curve points for the selected models. ROC curves are not synthesised in the browser.' : 'Select at least one model to draw ROC curves.'}
      </div>
    );
  }

  const xValues = Array.from(new Set([0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, ...withCurve.flatMap((model) => model.rocCurve?.map((point) => point.fpr) ?? [])])).sort((a, b) => a - b);
  const data = xValues.map((fpr) => {
    const row: Record<string, number> = { fpr };
    for (const model of withCurve) {
      row[model.modelId] = interpolateTpr(model.rocCurve ?? [], fpr);
    }
    return row;
  });

  return (
    <ResponsiveContainer width="100%" height={318}>
      <LineChart data={data} margin={{ top: 6, right: 18, left: -8, bottom: 10 }}>
        <CartesianGrid stroke={CHART_GRID} />
        <XAxis type="number" dataKey="fpr" domain={[0, 1]} ticks={[0, 0.2, 0.4, 0.6, 0.8, 1]} tickFormatter={(value: number) => value.toFixed(1)} tick={AXIS_TICK} axisLine={{ stroke: CHART_AXIS }} tickLine={false} label={{ value: 'False positive rate', position: 'insideBottom', offset: -6, fill: '#626B7B', fontSize: 10 }} />
        <YAxis type="number" domain={[0, 1]} ticks={[0, 0.2, 0.4, 0.6, 0.8, 1]} tickFormatter={(value: number) => value.toFixed(1)} tick={AXIS_TICK} axisLine={false} tickLine={false} label={{ value: 'True positive rate', angle: -90, position: 'insideLeft', offset: 16, fill: '#626B7B', fontSize: 10 }} />
        <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" ifOverflow="extendDomain" />
        <Tooltip content={<LabTooltip formatter={(value) => `TPR ${(value * 100).toFixed(1)}%`} labelFormatter={(label) => `FPR ${(Number(label) * 100).toFixed(0)}%`} />} cursor={{ stroke: 'rgba(255,255,255,0.16)', strokeDasharray: '3 3' }} />
        <Legend iconType="plainline" wrapperStyle={{ fontSize: 11, color: '#9299A7', paddingTop: 10 }} />
        {withCurve.map((model) => (
          <Line key={model.modelId} type="monotone" dataKey={model.modelId} name={`${getModelName(model.modelId)} · AUC ${model.rocAuc.toFixed(3)}`} stroke={MODEL_CHART_COLORS[model.modelId as ModelId] ?? '#A78BFA'} strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} isAnimationActive animationDuration={700} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
