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
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DateTimeInput } from "@/components/ui/date-time";
import { inputClass } from "@/components/ui/input";
import type { Result } from "@/lib/action";
import type { ErrorCode } from "@/lib/errors";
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
  const [corrected, setCorrected] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const failure = result && !result.ok ? result : undefined;
  const errors = Object.fromEntries(
    Object.entries(failure?.fields ?? {}).filter(
      ([name]) => !corrected.includes(name),
    ),
  );

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // A form in a dialog may have been opened from another form.
    event.stopPropagation();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await action(data);
      setResult(result);
      setCorrected([]);
      if (result.ok) onSuccess?.(result.data);
    });
  }

  // The error of a field goes away as soon as it is corrected.
  function onInput({ target }: FormEvent<HTMLFormElement>) {
    const { name } = target as HTMLInputElement;
    if (errors[name]) setCorrected([...corrected, name]);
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
      onInput={onInput}
      noValidate
      className={cn("flex flex-col gap-5", className)}
    >
      <FormContext value={{ pending, errors }}>
        {failure && !failure.fields && (
          <Alert className="col-span-full">{t(failure.error)}</Alert>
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
      {render ? (
        render(props)
      ) : input.type === "password" ? (
        <PasswordInput {...input} {...props} />
      ) : input.type === "datetime-local" ? (
        <DateTimeInput {...input} {...props} />
      ) : (
        <input {...input} {...props} />
      )}
      {note && (
        <p
          id={`${input.name}-note`}
          className={cn(
            "mt-1.5 text-sm font-bold",
            error ? "text-coral-dark" : "text-soft",
          )}
        >
          {note}
        </p>
      )}
    </div>
  );
}

function PasswordInput({ className, ...props }: ComponentProps<"input">) {
  const t = useTranslations("auth");
  const { pending } = useContext(FormContext);
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;

  return (
    <div className="relative">
      <input
        {...props}
        // Hidden again on the way out, so that the browser offers to save it. Some
        // browsers check the spelling on their servers, and this is not for them.
        type={isShown && !pending ? "text" : "password"}
        autoCapitalize="none"
        spellCheck={false}
        className={cn(className, "pr-14")}
      />
      <button
        type="button"
        aria-label={t("showPassword")}
        aria-pressed={isShown}
        onClick={() => setIsShown(!isShown)}
        className="absolute inset-y-0 right-0 grid w-13 cursor-pointer place-items-center text-soft hover:text-ink"
      >
        <Icon aria-hidden className="size-6" strokeWidth={2.4} />
      </button>
    </div>
  );
}
