import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getModelName } from '../../data/models';
import { formatDuration, formatMetric, formatPercent } from '../../lib/utils';
import type { ModelMetrics } from '../../types/metrics';
import type { ModelId } from '../../types/model';
import { AXIS_TICK, CHART_AXIS, CHART_GRID, LabTooltip, MODEL_CHART_COLORS } from './chartTheme';

const short = (id: string) => getModelName(id).replace(' Classifier', '');
const color = (id: string) => MODEL_CHART_COLORS[id as ModelId] ?? '#A78BFA';

function ChartEmpty() {
  return <div className="flex h-[250px] items-center justify-center rounded-xl border border-dashed border-white/[0.1] text-[12.5px] text-copy-muted">Select at least one model to draw this chart.</div>;
}

const verticalMargin = { top: 10, right: 10, left: -18, bottom: 0 };
const horizontalMargin = { top: 4, right: 18, left: 8, bottom: 0 };

export function AccuracyChart({ models }: { models: ModelMetrics[] }) {
  if (!models.length) return <ChartEmpty />;
  const data = models.map((model) => ({ short: short(model.modelId), value: model.accuracy, fill: color(model.modelId) }));
  return (
    <ResponsiveContainer width="100%" height={256}>
      <BarChart data={data} layout="vertical" margin={horizontalMargin}>
        <CartesianGrid horizontal={false} stroke={CHART_GRID} />
        <XAxis type="number" domain={[0.5, 1]} ticks={[0.5, 0.6, 0.7, 0.8, 0.9, 1]} tickFormatter={(value: number) => `${Math.round(value * 100)}%`} tick={AXIS_TICK} axisLine={{ stroke: CHART_AXIS }} tickLine={false} />
        <YAxis type="category" dataKey="short" width={96} tick={{ ...AXIS_TICK, fontSize: 10.5 }} axisLine={false} tickLine={false} />
        <Tooltip content={<LabTooltip formatter={(value) => formatPercent(value)} />} cursor={{ fill: 'rgba(255,255,255,0.035)' }} />
        <Bar dataKey="value" name="Accuracy" radius={[0, 6, 6, 0]} barSize={18} isAnimationActive animationDuration={650}>
          {data.map((entry) => <Cell key={entry.short} fill={entry.fill} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function PrecisionRecallChart({ models }: { models: ModelMetrics[] }) {
  if (!models.length) return <ChartEmpty />;
  const data = models.map((model) => ({ short: short(model.modelId), precision: model.precision, recall: model.recall }));
  return (
    <ResponsiveContainer width="100%" height={256}>
      <BarChart data={data} margin={verticalMargin} barGap={4}>
        <CartesianGrid vertical={false} stroke={CHART_GRID} />
        <XAxis dataKey="short" tick={{ ...AXIS_TICK, fontSize: 9.5 }} axisLine={{ stroke: CHART_AXIS }} tickLine={false} interval={0} />
        <YAxis domain={[0.5, 1]} ticks={[0.5, 0.6, 0.7, 0.8, 0.9, 1]} tick={AXIS_TICK} axisLine={false} tickLine={false} />
        <Tooltip content={<LabTooltip formatter={(value) => formatMetric(value)} />} cursor={{ fill: 'rgba(255,255,255,0.035)' }} />
        <Legend iconType="square" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#9299A7', paddingTop: 8 }} />
        <Bar dataKey="precision" name="Precision" fill="#A78BFA" radius={[5, 5, 0, 0]} barSize={16} isAnimationActive animationDuration={650} />
        <Bar dataKey="recall" name="Recall" fill="#67E8F9" radius={[5, 5, 0, 0]} barSize={16} isAnimationActive animationDuration={650} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function F1Chart({ models }: { models: ModelMetrics[] }) {
  if (!models.length) return <ChartEmpty />;
  const data = models.map((model) => ({ short: short(model.modelId), value: model.f1, fill: color(model.modelId) }));
  return (
    <ResponsiveContainer width="100%" height={256}>
      <BarChart data={data} layout="vertical" margin={horizontalMargin}>
        <CartesianGrid horizontal={false} stroke={CHART_GRID} />
        <XAxis type="number" domain={[0.5, 1]} ticks={[0.5, 0.6, 0.7, 0.8, 0.9, 1]} tickFormatter={(value: number) => value.toFixed(1)} tick={AXIS_TICK} axisLine={{ stroke: CHART_AXIS }} tickLine={false} />
        <YAxis type="category" dataKey="short" width={96} tick={{ ...AXIS_TICK, fontSize: 10.5 }} axisLine={false} tickLine={false} />
        <Tooltip content={<LabTooltip formatter={(value) => formatMetric(value)} />} cursor={{ fill: 'rgba(255,255,255,0.035)' }} />
        <Bar dataKey="value" name="F1-score" radius={[0, 6, 6, 0]} barSize={18} isAnimationActive animationDuration={650}>
          {data.map((entry) => <Cell key={entry.short} fill={entry.fill} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TrainingTimeChart({ models }: { models: ModelMetrics[] }) {
  if (!models.length) return <ChartEmpty />;
  const data = models.map((model) => ({ short: short(model.modelId), value: model.trainingTime, fill: color(model.modelId) }));
  return (
    <ResponsiveContainer width="100%" height={256}>
      <BarChart data={data} margin={verticalMargin}>
        <CartesianGrid vertical={false} stroke={CHART_GRID} />
        <XAxis dataKey="short" tick={{ ...AXIS_TICK, fontSize: 9.5 }} axisLine={{ stroke: CHART_AXIS }} tickLine={false} interval={0} />
        <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(value: number) => (value < 1 ? `${Math.round(value * 1000)}ms` : `${value.toFixed(1)}s`)} />
        <Tooltip content={<LabTooltip formatter={(value) => formatDuration(value)} />} cursor={{ fill: 'rgba(255,255,255,0.035)' }} />
        <Bar dataKey="value" name="Training time" radius={[6, 6, 0, 0]} barSize={30} isAnimationActive animationDuration={650}>
          {data.map((entry) => <Cell key={entry.short} fill={entry.fill} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
