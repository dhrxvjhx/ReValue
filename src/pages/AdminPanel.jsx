import { useEffect, useState } from "react";
import { ClipboardCheck, MapPin, Truck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
    subscribeToOpenPickups,
    assignAgentToPickup
} from "../firebase/pickupService";
import { getAgents } from "../firebase/firestoreService";
import toast from "react-hot-toast";
import PickupSummary from "../components/PickupSummary";
import PickupTimeline from "../components/PickupTimeline";
import WasteTags from "../components/WasteTags";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import PageHeader from "../components/ui/PageHeader";
import Section from "../components/ui/Section";
import SkeletonCard from "../components/ui/SkeletonCard";
import { bySchedule } from "../config/format";

function AdminPanel() {
    const { currentUser } = useAuth();

    const [pickups, setPickups] = useState(null);
    const [agents, setAgents] = useState([]);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        getAgents().then(setAgents).catch((err) => {
            console.error(err);
            toast.error("Could not load the agents. Reload the page to assign pickups.");
        });

        return subscribeToOpenPickups(
            // Soonest collection first
            (data) => setPickups(data.sort(bySchedule)),
            () => setFailed(true)
        );
    }, []);

    const pending = pickups?.filter(p => p.status === "pending");
    const assigned = pickups?.filter(p => p.status === "assigned");

    const handleAssign = async (pickupId, agentId) => {
        try {
            await assignAgentToPickup(pickupId, agentId, currentUser.uid);

            toast.success("Agent assigned");
        } catch (err) {
            console.error(err);
            toast.error("Assignment failed. Try again.");
        }
    };

    return (
        <div className="space-y-8">
            <PageHeader title="Assign pickups" />

            {!pickups ? (
                <SkeletonCard failed={failed} />
            ) : (
                <>
                    <Section title={`Waiting for an agent (${pending.length})`}>
                        {pending.length === 0 ? (
                            <EmptyState
                                icon={ClipboardCheck}
                                title="Nothing is waiting"
                                subtitle="New requests appear here right away."
                            />
                        ) : (
                            <ul className="grid items-start gap-5 md:grid-cols-2">
                                {pending.map(p => (
                                    <li key={p.id}>
                                        <AssignCard pickup={p} agents={agents} onAssign={handleAssign} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Section>

                    <Section title={`On the way (${assigned.length})`}>
                        {assigned.length === 0 ? (
                            <EmptyState
                                icon={Truck}
                                title="No assigned pickups"
                                subtitle="Pickups move here once an agent has them."
                            />
                        ) : (
                            <ul className="grid items-start gap-5 md:grid-cols-2">
                                {assigned.map(p => (
                                    <li key={p.id}>
                                        <AssignedCard pickup={p} agents={agents} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Section>
                </>
            )}
        </div>
    );
}

function Address({ children }) {
    return (
        <p className="flex items-start gap-2 font-medium">
            <MapPin size={20} className="shrink-0 mt-0.5 text-secondary" aria-hidden="true" />
            {children || "No address"}
        </p>
    );
}

function AssignCard({ pickup, agents, onAssign }) {
    const [selectedAgent, setSelectedAgent] = useState("");
    const [loading, setLoading] = useState(false);

    const handleAssignClick = async () => {
        if (!selectedAgent) {
            toast.error("Select an agent");
            return;
        }

        setLoading(true);
        await onAssign(pickup.id, selectedAgent);
        setLoading(false);
    };

    return (
        <Card className="space-y-5">
            <PickupSummary pickup={pickup} />
            <Address>{pickup.address}</Address>
            <WasteTags pickup={pickup} />

            <Input
                as="select"
                label="Agent"
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
            >
                <option value="">Select an agent</option>
                {agents.map(agent => (
                    <option key={agent.id} value={agent.id}>
                        {agent.name || agent.email}
                    </option>
                ))}
            </Input>

            <Button onClick={handleAssignClick} disabled={loading} className="w-full min-h-12">
                {loading ? "Assigning…" : "Assign agent"}
            </Button>
        </Card>
    );
}

function AssignedCard({ pickup, agents }) {
    const agent = agents.find(a => a.id === pickup.assignedAgentId);

    return (
        <Card className="space-y-5">
            <PickupSummary pickup={pickup} />
            <Address>{pickup.address}</Address>
            <p className="text-on-surface-variant">
                Agent: <strong className="text-on-surface">{agent?.name || agent?.email || "Unknown"}</strong>
            </p>
            <PickupTimeline pickup={pickup} />
        </Card>
    );
}

export default AdminPanel;
