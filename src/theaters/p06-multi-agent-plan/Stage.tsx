import type { StageProps } from '@/types/theater';
import { ClaudeCodeMultiAgentView } from './ClaudeCodeMultiAgentView';
import { DeepSeekMultiAgentView } from './DeepSeekMultiAgentView';
import { DualComparisonView } from './DualComparisonView';

export function P06Stage({ activeVariant }: StageProps) {
  if (activeVariant === 'claude-code') {
    return <ClaudeCodeMultiAgentView />;
  }
  if (activeVariant === 'deepseek-harness') {
    return <DeepSeekMultiAgentView />;
  }
  return <DualComparisonView />;
}
