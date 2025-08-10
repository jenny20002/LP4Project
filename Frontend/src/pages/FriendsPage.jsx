import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import { auth } from "../firebase";
import { UserPlusIcon, UserIcon, InboxArrowDownIcon, CheckCircleIcon } from "@heroicons/react/24/solid";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import FriendProfileModal from "../components/FriendProfileModal";
import { TrashIcon, EyeIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";
import MenuPaginas from "../components/MenuPaginas";

const socket = io("http://localhost:5000");

export default function FriendsPage() {
  const [email, setEmail] = useState("");
  const { t } = useTranslation();
  const [friends, setFriends] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(false);

  // Reautenticarse si cambia de usuario (por seguridad)
  const getToken = async () => {
    const user = auth.currentUser;
    if (!user) throw new Error("No user logged in");
    return await user.getIdToken();
  };

  // Trae amigos
  const fetchFriends = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const res = await axios.get("http://localhost:5000/friends/list", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFriends(res.data.friends);
    } catch (e) { }
    setLoading(false);
  }, []);

  // Trae pendientes
  const fetchPending = useCallback(async () => {
    try {
      const token = await getToken();
      const res = await axios.get("http://localhost:5000/friends/pending", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPending(res.data.pending);
    } catch (e) { }
  }, []);

  // Invitación socket
  useEffect(() => {
    socket.on("friend_invite", (data) => {
      toast.info(t("newInvite", { fromEmail: data.fromEmail }));
      fetchPending();
    });
    socket.on("friend_accepted", (data) => {
      toast.success(t("friendAccepted", { byEmail: data.byEmail }));
      fetchFriends();
    });
    return () => {
      socket.off("friend_invite");
      socket.off("friend_accepted");
    };
  }, [fetchFriends, fetchPending, t]);

  useEffect(() => {
    fetchFriends();
    fetchPending();
    auth.onAuthStateChanged((user) => {
      if (user) socket.emit("join", user.uid);
    });
  }, [fetchFriends, fetchPending]);

  // Invitar amigo
  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const token = await getToken();
      await axios.post(
        "http://localhost:5000/friends/invite",
        { email },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(t("inviteSent"));
      setEmail("");
      fetchPending();
    } catch (err) {
      toast.error(
        err.response?.data?.error || t("errorSendingInvite")
      );
    }
    setLoading(false);
  };

  // Aceptar solicitud
  const handleAccept = async (friendshipId) => {
    try {
      const token = await getToken();
      await axios.post(
        "http://localhost:5000/friends/accept",
        { friendshipId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(t("accepted"));
      fetchFriends();
      fetchPending();
    } catch (err) {
      toast.error(t("errorAccepting"));
    }
  };

  // ...dentro del componente FriendsPage
  const [profileUid, setProfileUid] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  const handleShowProfile = (uid) => {
    setProfileUid(uid);
    setShowProfile(true);
  };

  const handleRemoveFriend = async (uid) => {
    if (!window.confirm(t("removeFriendConfirm"))) return;
    try {
      const token = await getToken();
      await axios.post(
        "http://localhost:5000/friends/remove",
        { friendUid: uid },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(t("friendRemoved"));
      fetchFriends();
    } catch (err) {
      toast.error(t("errorRemovingFriend"));
    }
  };

  return (
  <div className="min-h-screen bg-white dark:bg-[#181c24] max-w-2xl mx-auto p-4">
    <MenuPaginas />
    <ToastContainer theme="dark" />
    <motion.h2
      className="text-2xl font-bold mb-6 flex items-center gap-2 text-gray-800 dark:text-gray-100"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      👥 {t("friends")}
    </motion.h2>

    {/* BUSCADOR */}
    <form className="flex gap-2 mb-6" onSubmit={handleInvite}>
      <input
        type="email"
        placeholder={t("searchByEmail")}
        className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-2 bg-white dark:bg-[#181c24] text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-300 focus:outline-emerald-600"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button
        className="flex items-center gap-1 px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 shadow transition"
        type="submit"
        disabled={loading}
      >
        <UserPlusIcon className="w-5 h-5" />
        {t("invite")}
      </button>
    </form>

      {/* LISTA DE AMIGOS */}
      <section className="mb-8">
        <h3 className="font-semibold mb-2 text-gray-800 dark:text-gray-100">{t("yourFriends")}</h3>
        {friends.length === 0 ? (
          <div className="text-gray-600 dark:text-gray-200">{t("noFriends")}</div>
        ) : (
          <ul className="space-y-3">
            <AnimatePresence>
              {friends.map((f) => (
                <motion.li
                  key={f.uid}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="flex items-center gap-3 bg-white dark:bg-[#181c24] rounded-xl p-3 shadow border border-gray-100 dark:border-gray-700"
                >
                  <UserIcon className="w-6 h-6 text-emerald-500 dark:text-emerald-300" />
                  <span className="flex-1 text-gray-800 dark:text-gray-100">{f.email}</span>
                  <button
                    className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                    title={t("viewProfile")}
                    onClick={() => handleShowProfile(f.uid)}
                  >
                    <EyeIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-300" />
                  </button>
                  <button
                    className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900 transition"
                    title={t("removeFriend")}
                    onClick={() => handleRemoveFriend(f.uid)}
                  >
                    <TrashIcon className="w-5 h-5 text-red-600 dark:text-red-300" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      {/* SOLICITUDES PENDIENTES */}
      <section>
        <h3 className="font-semibold mb-2 flex items-center gap-1 text-gray-800 dark:text-gray-100">
          <InboxArrowDownIcon className="w-5 h-5" />
          {t("receivedRequests")}
        </h3>
        {pending.length === 0 ? (
          <div className="text-gray-600 dark:text-gray-200">{t("noRequests")}</div>
        ) : (
          <ul className="space-y-3">
            <AnimatePresence>
              {pending.map((p) => (
                <motion.li
                  key={p._id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  className="flex items-center gap-3 bg-emerald-50 dark:bg-emerald-900 rounded-xl p-3 border border-emerald-200 dark:border-emerald-700 shadow"
                >
                  <UserIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-100" />
                  <span className="flex-1 text-gray-800 dark:text-gray-100">{p.requesterEmail}</span>
                  <button
                    className="flex items-center gap-1 px-2 py-1 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow transition"
                    onClick={() => handleAccept(p._id)}
                  >
                    <CheckCircleIcon className="w-5 h-5" />
                    {t("accept")}
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      {showProfile && (
        <FriendProfileModal
          uid={profileUid}
          open={showProfile}
          onClose={() => setShowProfile(false)}
        />
      )}
    </div>
  );
}