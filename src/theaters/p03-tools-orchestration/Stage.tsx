import type { StageProps } from '@/types/theater';
import { ClaudeCodeToolsView } from './ClaudeCodeToolsView';
import { DeepSeekToolsView } from './DeepSeekToolsView';
import { DualComparisonView } from './DualComparisonView';

export function P03Stage({ activeVariant }: StageProps) {
  if (activeVariant === 'claude-code') {
    return <ClaudeCodeToolsView />;
  }
  if (activeVariant === 'deepseek-harness') {
    return <DeepSeekToolsView />;
  }
  return <DualComparisonView />;
}
