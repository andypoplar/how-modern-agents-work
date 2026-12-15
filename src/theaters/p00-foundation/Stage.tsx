import type { StageProps } from '@/types/theater';
import { AgentParadigmsView } from './AgentParadigmsView';
import { ClaudeCodeFoundationView } from './ClaudeCodeFoundationView';
import { DeepSeekFoundationView } from './DeepSeekFoundationView';
import { DualComparisonView } from './DualComparisonView';

export function P00Stage({ activeVariant }: StageProps) {
  if (activeVariant === 'paradigms') {
    return <AgentParadigmsView />;
  }
  if (activeVariant === 'claude-code') {
    return <ClaudeCodeFoundationView />;
  }
  if (activeVariant === 'deepseek-harness') {
    return <DeepSeekFoundationView />;
  }
  return <DualComparisonView />;
}
