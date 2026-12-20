import { useId } from "react";

// as="select" renders a dropdown with the same label and styling
export default function Input({ label, hint, action, as: Field = "input", className = "", ...props }) {
    const id = useId();

    return (
        <div className={className}>
            <div className="flex items-center justify-between gap-4 mb-2">
                <label htmlFor={id} className="text-sm font-medium text-on-surface-variant">
                    {label}
                </label>
                {action}
            </div>
            <Field
                id={id}
                aria-describedby={hint ? `${id}-hint` : undefined}
                className="w-full min-h-12 px-5 rounded-md bg-surface-container-high text-base text-on-surface placeholder:text-on-surface-variant"
                {...props}
            />
            {hint && (
                <p id={`${id}-hint`} className="mt-2 text-sm text-on-surface-variant">{hint}</p>
            )}
        </div>
    );
}
