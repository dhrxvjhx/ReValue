import {
    doc,
    getDoc,
    setDoc,
    collection,
    getDocs,
    getCountFromServer,
    query,
    where,
    orderBy,
    limit,
    writeBatch,
    increment
} from "firebase/firestore";
import { db } from "./firebase";

/* 🔹 GET AGENTS */
export const getAgents = async () => {
    const q = query(
        collection(db, "users"),
        where("role", "==", "agent")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
};

/* ADMIN: one user's profile, or undefined */
export const getUser = async (uid) => (await getDoc(doc(db, "users", uid))).data();

/* USERS WITH A ROLE, counted on the server */
export const countUsers = async (role) => {
    const q = query(collection(db, "users"), where("role", "==", role));

    return (await getCountFromServer(q)).data().count;
};

/* 🔹 CREATE USER: throws on failure, so sign-up never reports a half-made account as ready */
export const createUserIfNotExists = async (user, name = null) => {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    // ✅ prevent duplicate creation
    if (userSnap.exists()) return;

    const referralCode = user.uid.slice(0, 6).toUpperCase();

    await setDoc(userRef, {
        email: user.email,
        name: name || user.displayName || "User",
        role: "user",

        totalPoints: 0,
        redeemedPoints: 0,
        treesPlanted: 0,

        phone: "",
        address: "",

        hasOnboarded: false,

        // 🎁 referral system
        referralCode,
        referredBy: null,

        createdAt: new Date(),
    });
};

/* 🎁 APPLY REFERRAL: +50 to the referrer and +20 to the new user, together. False if the code is unknown. */
export const applyReferral = async (code, newUserId) => {
    const referralCode = code.trim().toUpperCase();

    const snapshot = await getDocs(
        query(
            collection(db, "leaderboard"),
            where("referralCode", "==", referralCode),
            limit(1)
        )
    );

    if (snapshot.empty) return false;

    const referrerId = snapshot.docs[0].id;
    const batch = writeBatch(db);

    batch.update(doc(db, "users", referrerId), {
        totalPoints: increment(50),
    });

    // referrerId lets firestore.rules match the two halves of the bonus
    batch.update(doc(db, "users", newUserId), {
        totalPoints: increment(20),
        referredBy: referralCode,
        referrerId,
    });

    await batch.commit();

    return true;
};

/* 🔥 PUBLIC LEADERBOARD ENTRY: only what other students may see */
// shortcut: each entry refreshes when its owner opens the app, move to a Cloud Function if that is too stale
export const syncLeaderboardEntry = (uid, user) =>
    setDoc(doc(db, "leaderboard", uid), {
        name: user.name || "",
        totalPoints: user.totalPoints || 0,
        referralCode: user.referralCode || "",
    });

/* 🔥 LEADERBOARD */
export const getLeaderboard = async () => {
    const q = query(
        collection(db, "leaderboard"),
        orderBy("totalPoints", "desc"),
        limit(10)
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
};