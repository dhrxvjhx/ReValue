import { useId } from "react";

// as="select" renders a dropdown with the same label and styling
export default function Input({ label, as: Field = "input", className = "", ...props }) {
    const id = useId();

    return (
        <div className={className}>
            <label htmlFor={id} className="block mb-2 text-sm font-medium text-on-surface-variant">
                {label}
            </label>
            <Field
                id={id}
                className="w-full min-h-12 px-4 rounded-md bg-surface-container-highest text-base text-on-surface placeholder:text-on-surface-variant"
                {...props}
            />
        </div>
    );
}
