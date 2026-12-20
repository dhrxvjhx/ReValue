import { Milk, Newspaper, Wrench, Package } from "lucide-react";

export const WASTE_TYPES = [
    { type: "plastic", label: "Plastic", hint: "Bottles, containers", icon: Milk },
    { type: "paper", label: "Paper", hint: "Newspaper, notebooks", icon: Newspaper },
    { type: "metal", label: "Metal", hint: "Cans, tins, foil", icon: Wrench },
    { type: "cardboard", label: "Cardboard", hint: "Boxes, packaging", icon: Package },
];
