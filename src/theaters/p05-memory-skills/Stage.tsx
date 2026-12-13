import type { StageProps } from '@/types/theater';
import { ChunkingRetrievalView } from './ChunkingRetrievalView';
import { ClaudeCodeMemoryView } from './ClaudeCodeMemoryView';
import { DeepSeekMemoryView } from './DeepSeekMemoryView';
import { DualComparisonView } from './DualComparisonView';

export function P05Stage({ activeVariant }: StageProps) {
  if (activeVariant === 'rag-chunking') {
    return <ChunkingRetrievalView />;
  }
  if (activeVariant === 'claude-code') {
    return <ClaudeCodeMemoryView />;
  }
  if (activeVariant === 'deepseek-harness') {
    return <DeepSeekMemoryView />;
  }
  return <DualComparisonView />;
}
