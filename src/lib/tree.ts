export type Label = 0 | 1;
export type FeatureIndex = 0 | 1;

export interface TreeSample {
  id: string;
  x: [number, number];
  y: Label;
}

export interface TreeNode {
  id: string;
  depth: number;
  indices: number[];
  counts: [number, number];
  total: number;
  impurity: number;
  prediction: Label;
  feature: FeatureIndex | null;
  threshold: number | null;
  gain: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

export interface TreeOptions {
  maxDepth: number;
  minSamplesLeaf?: number;
  minSamplesSplit?: number;
  features?: FeatureIndex[];
}

export interface TreePrediction {
  prediction: Label;
  path: TreeNode[];
  leaf: TreeNode;
}

export interface TreeLayoutNode {
  node: TreeNode;
  x: number;
  y: number;
}

export interface TreeLayout {
  nodes: TreeLayoutNode[];
  edges: Array<{ from: TreeLayoutNode; to: TreeLayoutNode }>;
  width: number;
  height: number;
  leafCount: number;
}

export interface SplitRegion {
  node: TreeNode;
  feature: FeatureIndex;
  threshold: number;
  bounds: { x0: number; x1: number; y0: number; y1: number };
}

export function giniFromCounts(counts: [number, number]): number {
  const total = counts[0] + counts[1];
  if (!total) return 0;
  const p0 = counts[0] / total;
  const p1 = counts[1] / total;
  return 1 - p0 * p0 - p1 * p1;
}

export function entropyFromCounts(counts: [number, number]): number {
  const total = counts[0] + counts[1];
  if (!total) return 0;
  let entropy = 0;
  for (const count of counts) {
    if (count > 0) {
      const p = count / total;
      entropy -= p * Math.log2(p);
    }
  }
  return entropy;
}

function countLabels(samples: TreeSample[], indices: number[]): [number, number] {
  const counts: [number, number] = [0, 0];
  for (const index of indices) counts[samples[index].y] += 1;
  return counts;
}

function majority(counts: [number, number]): Label {
  return counts[1] > counts[0] ? 1 : 0;
}

export function buildTree(samples: TreeSample[], options: TreeOptions): TreeNode {
  const { maxDepth, minSamplesLeaf = 1, minSamplesSplit = 2, features = [0, 1] } = options;
  let counter = 0;

  const makeLeaf = (indices: number[], depth: number): TreeNode => {
    const counts = countLabels(samples, indices);
    counter += 1;
    return {
      id: `n${counter}`,
      depth,
      indices,
      counts,
      total: indices.length,
      impurity: giniFromCounts(counts),
      prediction: majority(counts),
      feature: null,
      threshold: null,
      gain: 0,
      left: null,
      right: null,
    };
  };

  const grow = (indices: number[], depth: number): TreeNode => {
    const counts = countLabels(samples, indices);
    const total = indices.length;
    const parentImpurity = giniFromCounts(counts);

    if (
      depth >= maxDepth ||
      total < minSamplesSplit ||
      counts[0] === 0 ||
      counts[1] === 0
    ) {
      return makeLeaf(indices, depth);
    }

    let best: {
      feature: FeatureIndex;
      threshold: number;
      impurity: number;
      gain: number;
      leftIndices: number[];
      rightIndices: number[];
    } | null = null;

    for (const feature of features) {
      const values = Array.from(new Set(indices.map((index) => samples[index].x[feature]))).sort((a, b) => a - b);
      for (let position = 0; position < values.length - 1; position += 1) {
        const threshold = (values[position] + values[position + 1]) / 2;
        const leftIndices: number[] = [];
        const rightIndices: number[] = [];
        for (const index of indices) {
          if (samples[index].x[feature] <= threshold) leftIndices.push(index);
          else rightIndices.push(index);
        }
        if (leftIndices.length < minSamplesLeaf || rightIndices.length < minSamplesLeaf) continue;
        const leftCounts = countLabels(samples, leftIndices);
        const rightCounts = countLabels(samples, rightIndices);
        const weighted =
          (leftIndices.length / total) * giniFromCounts(leftCounts) +
          (rightIndices.length / total) * giniFromCounts(rightCounts);
        const gain = parentImpurity - weighted;
        if (!best || gain > best.gain + 1e-12) {
          best = { feature, threshold, impurity: weighted, gain, leftIndices, rightIndices };
        }
      }
    }

    if (!best || best.gain <= 1e-9) return makeLeaf(indices, depth);

    counter += 1;
    const id = `n${counter}`;
    const left = grow(best.leftIndices, depth + 1);
    const right = grow(best.rightIndices, depth + 1);
    return {
      id,
      depth,
      indices,
      counts,
      total,
      impurity: parentImpurity,
      prediction: majority(counts),
      feature: best.feature,
      threshold: best.threshold,
      gain: best.gain,
      left,
      right,
    };
  };

  return grow(
    samples.map((_, index) => index),
    0,
  );
}

export function predictTree(tree: TreeNode, x: [number, number]): TreePrediction {
  const path: TreeNode[] = [];
  let current = tree;
  while (true) {
    path.push(current);
    if (current.feature === null || current.threshold === null || !current.left || !current.right) {
      return { prediction: current.prediction, path, leaf: current };
    }
    current = x[current.feature] <= current.threshold ? current.left : current.right;
  }
}

export function collectNodes(root: TreeNode): TreeNode[] {
  const nodes: TreeNode[] = [];
  const walk = (node: TreeNode) => {
    nodes.push(node);
    if (node.left) walk(node.left);
    if (node.right) walk(node.right);
  };
  walk(root);
  return nodes;
}

export function treeDepth(root: TreeNode): number {
  if (!root.left || !root.right) return root.depth;
  return Math.max(treeDepth(root.left), treeDepth(root.right));
}

export function layoutTree(root: TreeNode): TreeLayout {
  const xGap = 118;
  const yGap = 86;
  const offsetX = 62;
  const offsetY = 30;
  let leafCursor = 0;
  const nodes: TreeLayoutNode[] = [];
  const edges: Array<{ from: TreeLayoutNode; to: TreeLayoutNode }> = [];

  const place = (node: TreeNode): TreeLayoutNode => {
    let x: number;
    let leftPlaced: TreeLayoutNode | null = null;
    let rightPlaced: TreeLayoutNode | null = null;
    if (!node.left || !node.right) {
      x = offsetX + leafCursor * xGap;
      leafCursor += 1;
    } else {
      leftPlaced = place(node.left);
      rightPlaced = place(node.right);
      x = (leftPlaced.x + rightPlaced.x) / 2;
    }
    const placed: TreeLayoutNode = { node, x, y: offsetY + node.depth * yGap };
    nodes.push(placed);
    if (leftPlaced) edges.push({ from: placed, to: leftPlaced });
    if (rightPlaced) edges.push({ from: placed, to: rightPlaced });
    return placed;
  };

  place(root);
  const leafCount = Math.max(1, leafCursor);
  return {
    nodes,
    edges,
    width: Math.max(520, leafCount * xGap + 24),
    height: (treeDepth(root) + 1) * yGap + 16,
    leafCount,
  };
}

export function layoutMiniTree(root: TreeNode, width = 190, height = 104): TreeLayout {
  const leaves: TreeNode[] = [];
  const collectLeaves = (node: TreeNode) => {
    if (!node.left || !node.right) {
      leaves.push(node);
      return;
    }
    collectLeaves(node.left);
    collectLeaves(node.right);
  };
  collectLeaves(root);
  const depth = Math.max(1, treeDepth(root));
  const positions = new Map<string, { x: number; y: number }>();
  let cursor = 0;

  const place = (node: TreeNode): { x: number; y: number } => {
    let point: { x: number; y: number };
    if (!node.left || !node.right) {
      point = { x: ((cursor + 1) / (leaves.length + 1)) * width, y: 12 + (node.depth / depth) * (height - 24) };
      cursor += 1;
    } else {
      const left = place(node.left);
      const right = place(node.right);
      point = { x: (left.x + right.x) / 2, y: 12 + (node.depth / depth) * (height - 24) };
    }
    positions.set(node.id, point);
    return point;
  };
  place(root);

  const nodes: TreeLayoutNode[] = [];
  const edges: Array<{ from: TreeLayoutNode; to: TreeLayoutNode }> = [];
  const build = (node: TreeNode) => {
    const point = positions.get(node.id) ?? { x: width / 2, y: height / 2 };
    const placed: TreeLayoutNode = { node, ...point };
    nodes.push(placed);
    for (const child of [node.left, node.right]) {
      if (!child) continue;
      const childPoint = positions.get(child.id) ?? { x: width / 2, y: height / 2 };
      const childPlaced: TreeLayoutNode = { node: child, ...childPoint };
      edges.push({ from: placed, to: childPlaced });
      build(child);
    }
  };
  build(root);
  return { nodes, edges, width, height, leafCount: leaves.length };
}

export function collectSplits(
  root: TreeNode,
  bounds: { x0: number; x1: number; y0: number; y1: number },
): SplitRegion[] {
  const splits: SplitRegion[] = [];
  const walk = (node: TreeNode, region: { x0: number; x1: number; y0: number; y1: number }) => {
    if (node.feature === null || node.threshold === null || !node.left || !node.right) return;
    splits.push({ node, feature: node.feature, threshold: node.threshold, bounds: region });
    if (node.feature === 0) {
      walk(node.left, { ...region, x1: node.threshold });
      walk(node.right, { ...region, x0: node.threshold });
    } else {
      walk(node.left, { ...region, y1: node.threshold });
      walk(node.right, { ...region, y0: node.threshold });
    }
  };
  walk(root, bounds);
  return splits;
}

export function leafRegion(
  root: TreeNode,
  x: [number, number],
  bounds: { x0: number; x1: number; y0: number; y1: number },
): { x0: number; x1: number; y0: number; y1: number } {
  let region = { ...bounds };
  let current = root;
  while (current.feature !== null && current.threshold !== null && current.left && current.right) {
    if (x[current.feature] <= current.threshold) {
      if (current.feature === 0) region = { ...region, x1: current.threshold };
      else region = { ...region, y1: current.threshold };
      current = current.left;
    } else {
      if (current.feature === 0) region = { ...region, x0: current.threshold };
      else region = { ...region, y0: current.threshold };
      current = current.right;
    }
  }
  return region;
}

export function formatRule(node: TreeNode): string {
  if (node.feature === null || node.threshold === null) return `Predict ${node.prediction === 0 ? 'Class A' : 'Class B'}`;
  const symbol = node.feature === 0 ? 'x₁' : 'x₂';
  return `${symbol} ≤ ${node.threshold.toFixed(2)}`;
}
