'use client';

import { AnimatedIconButton } from '@/registry/ui/animated-icon';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const fail = (ms: number) => wait(ms).then(() => Promise.reject(new Error('Network error')));

export default function AnimatedIconActionsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <AnimatedIconButton icon="copy" variant="outline" onAction={() => wait(250)} successLabel="Copied">
        Copy code
      </AnimatedIconButton>
      <AnimatedIconButton icon="send" variant="solid" onAction={() => wait(1500)} pendingLabel="Sending…" successLabel="Sent">
        Send
      </AnimatedIconButton>
      <AnimatedIconButton icon="uploadCloud" variant="secondary" onAction={() => fail(1500)} pendingLabel="Uploading…" errorLabel="Upload failed">
        Upload (fails)
      </AnimatedIconButton>
      <AnimatedIconButton
        icon="trash"
        variant="destructive"
        confirm
        confirmLabel="Really delete?"
        onAction={() => wait(1000)}
        pendingLabel="Deleting…"
        successLabel="Deleted"
      >
        Delete
      </AnimatedIconButton>
    </div>
  );
}
