import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { syncLeaderboardEntry } from "../firebase/firestoreService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    // The account document could not be read, so the role is unknown
    const [failed, setFailed] = useState(false);

    const logout = async () => {
        await signOut(auth);
    };

    useEffect(() => {
        let unsubscribeUserDoc = null;

        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            if (unsubscribeUserDoc) unsubscribeUserDoc();
            unsubscribeUserDoc = null;

            setCurrentUser(user);

            if (!user) {
                setUserData(null);
                setLoading(false);
                return;
            }

            // Keep loading until the user document arrives, so role checks never run without it
            setLoading(true);
            let synced = null;

            unsubscribeUserDoc = onSnapshot(
                doc(db, "users", user.uid),
                (docSnap) => {
                    // Offline with nothing cached is not "no document yet"
                    if (!docSnap.exists() && docSnap.metadata.fromCache) {
                        setFailed(true);
                        setLoading(false);
                        return;
                    }

                    const data = docSnap.exists() ? docSnap.data() : null;

                    setFailed(false);
                    setUserData(data);
                    setLoading(false);

                    const entry = `${data?.name}|${data?.totalPoints}`;

                    if (data?.role === "user" && entry !== synced) {
                        synced = entry;
                        syncLeaderboardEntry(user.uid, data).catch((error) => {
                            console.error("Leaderboard sync error:", error);
                            synced = null; // retry on the next snapshot
                        });
                    }
                },
                (error) => {
                    console.error("Auth error:", error);
                    setUserData(null);
                    setFailed(true);
                    setLoading(false);
                }
            );
        });

        return () => {
            unsubscribeAuth();
            if (unsubscribeUserDoc) unsubscribeUserDoc();
        };
    }, []);

    return (
        <AuthContext.Provider
            value={{
                currentUser,
                userData,
                loading,
                failed,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);