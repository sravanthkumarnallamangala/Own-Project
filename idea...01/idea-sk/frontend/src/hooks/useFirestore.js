// src/hooks/useFirestore.js
// Real-time Firestore listener — returns live-updating data.

import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, doc } from "firebase/firestore";
import { db } from "../config/firebase.js";

const APP_ID = import.meta.env.VITE_FIREBASE_APP_ID || "idea-sk-app";

/**
 * Subscribe to a Firestore collection and get real-time updates.
 * @param {string} collectionPath  - Firestore path (e.g. "projects")
 * @param {string} [orderByField]  - Optional field to order by
 */
export function useCollection(collectionPath, orderByField = "createdAt") {
  const [data,    setData]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    const colRef = collection(db, collectionPath);
    const q      = orderByField ? query(colRef, orderBy(orderByField, "desc")) : colRef;

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error("Firestore listener error:", err);
        setError(err.message);
        setLoading(false);
      }
    );

    return unsubscribe; // cleanup on unmount
  }, [collectionPath, orderByField]);

  return { data, loading, error };
}
