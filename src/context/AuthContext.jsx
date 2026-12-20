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
                    const data = docSnap.exists() ? docSnap.data() : null;

                    setUserData(data);
                    setLoading(false);

                    const entry = `${data?.name}|${data?.totalPoints}`;

                    if (data?.role === "user" && entry !== synced) {
                        synced = entry;
                        syncLeaderboardEntry(user.uid, data).catch((error) =>
                            console.error("Leaderboard sync error:", error)
                        );
                    }
                },
                (error) => {
                    console.error("Auth error:", error);
                    setUserData(null);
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
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);