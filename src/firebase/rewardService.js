import {
    collection,
    query,
    where,
    onSnapshot,
    runTransaction,
    serverTimestamp,
    doc,
    increment
} from "firebase/firestore";
import { db } from "./firebase";

/* SUBSCRIBE TO REWARD HISTORY */
export const subscribeToRewards = (uid, callback) => {
    const q = query(
        collection(db, "rewards"),
        where("userId", "==", uid)
    );

    return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        callback(data);
    });
};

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
