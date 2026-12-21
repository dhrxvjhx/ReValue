import { ChevronDown } from "lucide-react";
import IconTile from "../components/ui/IconTile";
import PageHeader from "../components/ui/PageHeader";
import { TIPS } from "../config/tips";

function Tips() {
    return (
        <div className="space-y-8">
            <PageHeader title="Recycling tips">
                Clean, sorted waste is easier to recycle.
            </PageHeader>

            <div className="space-y-4">
                {TIPS.map(({ id, icon, title, category, content }) => (
                    <details key={id} className="group rounded-xl bg-surface-container-lowest shadow-ambient">
                        <summary className="flex items-center gap-4 p-5 rounded-xl cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                            <IconTile icon={icon} />
                            <span className="flex-1 min-w-0">
                                <span className="block font-headline text-lg font-bold">{title}</span>
                                <span className="block text-sm text-on-surface-variant">{category}</span>
                            </span>
                            <ChevronDown
                                size={20}
                                aria-hidden="true"
                                className="shrink-0 text-on-surface-variant transition-transform motion-reduce:transition-none group-open:rotate-180"
                            />
                        </summary>
                        <p className="max-w-prose px-5 pb-6 sm:pl-20 text-on-surface-variant">{content}</p>
                    </details>
                ))}
            </div>
        </div>
    );
}

export default Tips;
