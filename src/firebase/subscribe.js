import { onSnapshot } from "firebase/firestore";

/* Live query: calls back with plain rows, or onError when nothing could be read */
export const subscribe = (q, callback, onError) => {
    const fail = (error) => {
        console.error("Realtime error:", error);
        onError?.(error);
    };

    return onSnapshot(
        q,
        (snapshot) => {
            // Offline, Firestore reports an empty cache as an empty list. That is a failed read, not "no results".
            if (snapshot.empty && snapshot.metadata.fromCache) {
                fail(new Error("No connection and nothing cached"));
                return;
            }

            callback(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        },
        fail
    );
};
