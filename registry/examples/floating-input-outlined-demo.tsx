import { FloatingInput } from '@/registry/ui/floating-input';

export default function FloatingInputOutlinedDemo() {
  return (
    <form className="grid w-full max-w-md gap-6">
      <FloatingInput variant="outlined" label="Label inside the border" />
      <FloatingInput variant="outlined" labelPosition="border-start" label="On the border, start" />
      <FloatingInput variant="outlined" labelPosition="border-end" label="On the border, end" defaultValue="Kathmandu" />
      <FloatingInput variant="outlined" labelPosition="border-start" rounded="full" label="Pill" />
      <FloatingInput
        variant="outlined"
        labelPosition="border-start"
        label="Email"
        defaultValue="not-an-email"
        aria-invalid
      />
      <FloatingInput rounded="xl" label="Filled, rounded" />
    </form>
  );
}
