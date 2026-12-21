import {
    collection,
    addDoc,
    serverTimestamp,
    query,
    where,
    updateDoc,
    doc,
    orderBy
} from "firebase/firestore";
import { subscribe } from "./subscribe";
import { db } from "./firebase";

/* 🔥 CREATE NOTIFICATION */
export const createNotification = async (
    userId,
    title,
    type
) => {
    await addDoc(collection(db, "notifications"), {
        userId,
        title,
        type, // assigned / completed / reward etc
        read: false,
        createdAt: serverTimestamp(),
    });
};

/* 🔥 REAL-TIME SUBSCRIBE */
export const subscribeToNotifications = (uid, callback, onError) => {
    const q = query(
        collection(db, "notifications"),
        where("userId", "==", uid),
        orderBy("createdAt", "desc")
    );

    return subscribe(q, callback, onError);
};

/* ✅ MARK AS READ */
export const markNotificationAsRead = async (id) => {
    const ref = doc(db, "notifications", id);

    await updateDoc(ref, {
        read: true,
    });
};