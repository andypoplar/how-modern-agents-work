import { TaskReplayDebugger } from './TaskReplayDebugger';

export function P08TaskLifecycleView() {
  return (
    <section
      id="sec-live-trace-debugger"
      data-book-section="交互式单步回放台"
      className="w-full scroll-mt-24"
    >
      <TaskReplayDebugger />
    </section>
  );
}
