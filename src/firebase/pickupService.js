import {
    collection,
    addDoc,
    serverTimestamp,
    query,
    where,
    orderBy,
    limit,
    updateDoc,
    doc,
    increment,
    onSnapshot,
    runTransaction,
    getCountFromServer
} from "firebase/firestore";
import { calculatePoints } from "../config/points";
import { createNotification } from "./notificationService";
import { uploadImage } from "./imageService";
import { db } from "./firebase";

const pickupsRef = collection(db, "pickups");

/* CREATE PICKUP */
export const createPickup = async (pickupData) => {
    const pickupRef = await addDoc(pickupsRef, {
        ...pickupData,
        status: "pending",
        assignedAgentId: null,
        actualWeights: null,
        pointsEarned: 0,
        proofImageUrl: null,
        completedAt: null,
        completedBy: null,
        createdAt: serverTimestamp(),
    });

    return pickupRef.id;
};

const subscribe = (q, callback, onError) =>
    onSnapshot(
        q,
        (snapshot) =>
            callback(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))),
        (error) => {
            console.error("Realtime error:", error);
            onError?.(error);
        }
    );

/* ADMIN: pickups still waiting for an agent or a collection */
export const subscribeToOpenPickups = (callback, onError) =>
    subscribe(
        query(pickupsRef, where("status", "in", ["pending", "assigned"])),
        callback,
        onError
    );

/* ADMIN: newest pickups of any status */
export const subscribeToRecentPickups = (max, callback) =>
    subscribe(query(pickupsRef, orderBy("createdAt", "desc"), limit(max)), callback);

const count = async (...filters) =>
    (await getCountFromServer(query(pickupsRef, ...filters))).data().count;

/* ADMIN: totals, counted on the server instead of downloading every pickup */
export const getPickupCounts = async () => {
    const [total, pending, assigned, completed] = await Promise.all([
        count(),
        count(where("status", "==", "pending")),
        count(where("status", "==", "assigned")),
        count(where("status", "==", "completed")),
    ]);

    return { total, pending, assigned, completed };
};

export const countCompletedByAgent = (agentId) =>
    count(where("assignedAgentId", "==", agentId), where("status", "==", "completed"));

// The pickup is already saved, so a failed notification must not look like a failed action.
const notify = (...args) =>
    createNotification(...args).catch((error) =>
        console.error("Notification error:", error)
    );

/* ASSIGN AGENT */
export const assignAgentToPickup = async (pickupId, agentId, adminId = null) => {
    const pickupRef = doc(db, "pickups", pickupId);

    await updateDoc(pickupRef, {
        assignedAgentId: agentId,
        status: "assigned",
        assignedAt: serverTimestamp(),
        assignedBy: adminId || null,
    });

    await notify(agentId, "🚚 New pickup assigned to you", "assigned");
};

/* COMPLETE PICKUP: closes the pickup and awards the points together, or does neither */
export const completePickup = async (pickup, weights, proofFile, agentId) => {
    const proofImageUrl = proofFile ? await uploadImage(proofFile) : null;
    const pointsEarned = calculatePoints(weights);
    const pickupRef = doc(db, "pickups", pickup.id);

    await runTransaction(db, async (tx) => {
        const current = (await tx.get(pickupRef)).data();

        if (current?.status !== "assigned") throw new Error("Pickup is not open");

        tx.update(pickupRef, {
            status: "completed",
            completedAt: serverTimestamp(),
            completedBy: agentId,
            actualWeights: weights,
            proofImageUrl,
            pointsEarned,
        });

        // lastPickupId lets firestore.rules match these points to the pickup
        tx.update(doc(db, "users", pickup.userId), {
            totalPoints: increment(pointsEarned),
            lastPickupId: pickup.id,
        });
    });

    await notify(pickup.userId, "✅ Your pickup has been completed", "completed");

    return pointsEarned;
};
