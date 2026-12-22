"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { ErrorCode, Result } from "@/lib/action";
import { cn } from "@/lib/utils";

const FormContext = createContext<{
  pending: boolean;
  errors: Record<string, ErrorCode>;
}>({ pending: false, errors: {} });

type ActionFormProps<T> = {
  action: (data: FormData) => Promise<Result<T>>;
  onSuccess?: (data: T) => void;
  className?: string;
  children: ReactNode;
};

// Sends a form to a server action, keeps what was typed when it fails and shows
// each error next to its field.
export function ActionForm<T>({
  action,
  onSuccess,
  className,
  children,
}: ActionFormProps<T>) {
  const t = useTranslations("errors");
  const form = useRef<HTMLFormElement>(null);
  const [result, setResult] = useState<Result<T>>();
  const [pending, startTransition] = useTransition();
  const failure = result && !result.ok ? result : undefined;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // A form in a dialog may have been opened from another form.
    event.stopPropagation();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await action(data);
      setResult(result);
      if (result.ok) onSuccess?.(result.data);
    });
  }

  useEffect(() => {
    if (failure) {
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    }
  }, [failure]);

  return (
    <form
      ref={form}
      onSubmit={onSubmit}
      noValidate
      className={cn("flex flex-col gap-5", className)}
    >
      <FormContext value={{ pending, errors: failure?.fields ?? {} }}>
        {failure && !failure.fields && (
          <p
            role="alert"
            className="flex items-center gap-3 rounded-2xl bg-coral-1 p-4 font-bold text-coral-dark"
          >
            <CircleAlert aria-hidden className="size-5 shrink-0" />
            {t(failure.error)}
          </p>
        )}
        {children}
      </FormContext>
    </form>
  );
}

export function SubmitButton({
  children,
  ...props
}: ComponentProps<typeof Button>) {
  const t = useTranslations("common");
  const { pending } = useContext(FormContext);
  return (
    <Button type="submit" size="lg" disabled={pending} {...props}>
      {pending ? t("saving") : children}
    </Button>
  );
}

export const inputClass =
  "min-h-12 w-full rounded-2xl border-2 border-field bg-white px-4 text-base font-semibold placeholder:font-medium placeholder:text-soft aria-invalid:border-coral-edge aria-invalid:bg-coral-1";

type FieldProps = ComponentProps<"input"> & {
  name: string;
  label: string;
  hint?: string;
  // For anything that is not a plain input: a textarea, a select...
  render?: (props: {
    id: string;
    name: string;
    className: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactNode;
};

export function Field({ label, hint, render, ...input }: FieldProps) {
  const t = useTranslations("errors");
  const error = useContext(FormContext).errors[input.name];
  const note = error ? t(error) : hint;
  const props = {
    id: input.name,
    name: input.name,
    className: inputClass,
    "aria-invalid": !!error,
    "aria-describedby": note ? `${input.name}-note` : undefined,
  };

  return (
    <div>
      <label htmlFor={props.id} className="mb-1.5 block font-extrabold">
        {label}
      </label>
      {render ? render(props) : <input {...input} {...props} />}
      {note && (
        <p
          id={`${input.name}-note`}
          className={cn(
            "mt-1.5 text-sm font-semibold",
            error ? "text-coral-dark" : "text-soft",
          )}
        >
          {note}
        </p>
      )}
    </div>
  );
}
