import { FloatingInput } from '@/registry/ui/floating-input';

export default function FloatingInputDemo() {
  return (
    <form className="grid w-full max-w-md gap-6">
      <FloatingInput label="Full name" name="name" autoComplete="name" />
      <FloatingInput label="Email" type="email" name="email" placeholder="you@example.com" />
      <FloatingInput label="Wipes in from the start" underline="start" />
      <div className="grid gap-1.5">
        <FloatingInput label="Username" defaultValue="yeti" aria-invalid aria-describedby="username-error" />
        <p id="username-error" className="px-4 text-xs text-destructive">
          That username is taken.
        </p>
      </div>
      <FloatingInput label="Disabled" disabled />
    </form>
  );
}
