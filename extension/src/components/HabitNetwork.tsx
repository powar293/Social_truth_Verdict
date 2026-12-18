import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  Edge,
  Node,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { FocusTrackerState } from '../types';

interface HabitNetworkProps {
  focusState: FocusTrackerState;
  goals: string[];
}

export const HabitNetwork: React.FC<HabitNetworkProps> = ({ focusState, goals }) => {
  const { nodes, edges } = useMemo(() => {
    const topics = Object.keys(focusState.topicCounts);
    if (topics.length === 0) {
      return { nodes: [], edges: [] };
    }

    const radius = 120;
    const centerX = 180;
    const centerY = 140;

    const generatedNodes: Node[] = topics.map((topic, idx) => {
      const angle = (2 * Math.PI * idx) / topics.length;
      const count = focusState.topicCounts[topic] || 1;
      const isGoal = goals.some((g) => g.toLowerCase() === topic.toLowerCase());

      return {
        id: topic,
        position: {
          x: centerX + radius * Math.cos(angle),
          y: centerY + radius * Math.sin(angle),
        },
        data: { label: `${topic} (${count})` },
        style: {
          background: isGoal ? 'var(--status-real-soft)' : 'var(--bg-elevated)',
          color: 'var(--text-primary)',
          border: isGoal
            ? '1.5px solid var(--status-real)'
            : '1px solid var(--border-strong)',
          borderRadius: '10px',
          padding: '8px 12px',
          fontSize: '12px',
          fontWeight: 600,
        },
      };
    });

    const generatedEdges: Edge[] = Object.values(focusState.transitions).map((t) => {
      const strokeWidth = Math.min(6, 1.5 + t.count * 0.8);
      const isStrong = t.count >= 3;
      return {
        id: `${t.from}->${t.to}`,
        source: t.from,
        target: t.to,
        animated: isStrong,
        label: `${t.count}x`,
        style: {
          stroke: isStrong ? 'var(--accent-primary)' : 'var(--text-muted)',
          strokeWidth,
        },
        labelStyle: { fill: 'var(--text-secondary)', fontSize: 10 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isStrong ? 'var(--accent-primary)' : 'var(--text-muted)',
        },
      };
    });

    return { nodes: generatedNodes, edges: generatedEdges };
  }, [focusState, goals]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div
        style={{
          padding: '10px 12px',
          borderRadius: '10px',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-subtle)',
          fontSize: '12px',
        }}
      >
        <div style={{ color: 'var(--text-secondary)', fontSize: '11px', marginBottom: '2px' }}>
          LIVE PATTERN READOUT
        </div>
        <div style={{ fontWeight: 600 }}>{focusState.currentPatternReadout}</div>
      </div>

      <div
        style={{
          height: '300px',
          borderRadius: '12px',
          border: '1px solid var(--border-subtle)',
          background: 'var(--bg-secondary)',
          overflow: 'hidden',
        }}
      >
        {nodes.length === 0 ? (
          <div
            style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-secondary)',
              fontSize: '13px',
              padding: '20px',
              textAlign: 'center',
            }}
          >
            Watch a few YouTube Shorts to see your topic transitions and habit network form here.
          </div>
        ) : (
          <ReactFlow nodes={nodes} edges={edges} fitView>
            <Background gap={16} size={1} />
            <Controls showInteractive={false} />
          </ReactFlow>
        )}
      </div>

      <div
        style={{
          fontSize: '11px',
          color: 'var(--text-muted)',
          lineHeight: 1.4,
          padding: '8px 10px',
          borderRadius: '8px',
          background: 'var(--bg-elevated)',
        }}
      >
        This visualization represents observed viewing habits and repeated behavioral patterns. It
        is not an actual brain scan or medical assessment.
      </div>
    </div>
  );
};
