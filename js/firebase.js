import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC9FI012wwXrNms_FvTG-rWdHjayu2cNWc",
  authDomain: "avocado-lagoon.firebaseapp.com",
  projectId: "avocado-lagoon",
  storageBucket: "avocado-lagoon.firebasestorage.app",
  messagingSenderId: "811602657393",
  appId: "1:811602657393:web:a6cc5ea04351c3df905bd0",
  measurementId: "G-PH0HDNRXS7"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const ticketsRef = collection(db, "avocado_tickets");

export function subscribeTickets(onUpdate, onError) {
  return onSnapshot(
    ticketsRef,
    (snapshot) => {
      const items = [];
      snapshot.forEach((snap) => {
        items.push({ id: snap.id, ...snap.data() });
      });
      items.sort((a, b) => String(b.id).localeCompare(String(a.id)));
      onUpdate(items);
    },
    (err) => {
      console.error("Firestore-Fehler:", err);
      if (onError) onError(err);
    }
  );
}

export async function upsertTicket(ticket) {
  await setDoc(doc(db, "avocado_tickets", ticket.id), ticket);
}

export async function removeTicket(ticketId) {
  await deleteDoc(doc(db, "avocado_tickets", ticketId));
}
