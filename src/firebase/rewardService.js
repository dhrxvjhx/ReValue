import {
    collection,
    query,
    where,
    runTransaction,
    updateDoc,
    serverTimestamp,
    doc,
    increment
} from "firebase/firestore";
import { subscribe } from "./subscribe";
import { db } from "./firebase";

/* SUBSCRIBE TO REWARD HISTORY */
export const subscribeToRewards = (uid, callback, onError) => {
    const q = query(
        collection(db, "rewards"),
        where("userId", "==", uid)
    );

    return subscribe(q, callback, onError);
};

/* ADMIN: every redeemed reward */
// shortcut: downloads the whole collection, filter by sentAt on the server once there are thousands
export const subscribeToAllRewards = (callback, onError) =>
    subscribe(collection(db, "rewards"), callback, onError);

/* ADMIN: mark a reward as emailed, or pass null to put it back in the queue */
export const setRewardSent = (rewardId, adminId) =>
    updateDoc(doc(db, "rewards", rewardId), {
        sentAt: adminId ? serverTimestamp() : null,
        sentBy: adminId,
    });

/* REDEEM REWARD: throws if the balance is too low */
export const redeemRewardFirestore = (uid, reward) =>
    runTransaction(db, async (tx) => {
        const userRef = doc(db, "users", uid);
        const rewardRef = doc(collection(db, "rewards"));

        const user = (await tx.get(userRef)).data();
        const available = (user.totalPoints || 0) - (user.redeemedPoints || 0);

        if (available < reward.cost) throw new Error("Not enough points");

        tx.set(rewardRef, {
            userId: uid,
            name: reward.name,
            cost: reward.cost,
            createdAt: serverTimestamp()
        });

        // lastRewardId lets firestore.rules match this deduction to the reward
        tx.update(userRef, {
            redeemedPoints: increment(reward.cost),
            lastRewardId: rewardRef.id
        });
    });
