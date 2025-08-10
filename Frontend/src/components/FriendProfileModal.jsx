import React, { useEffect, useState } from "react";
import axios from "axios";
import { Dialog } from "@headlessui/react";
import { motion } from "framer-motion";
import { UserIcon } from "@heroicons/react/24/solid";
import { auth } from "../firebase";
import { useTranslation } from "react-i18next"; // <--- NUEVO

export default function FriendProfileModal({ uid, open, onClose }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    if (open && uid) {
      setLoading(true);
      (async () => {
        const user = auth.currentUser;
        if (!user) return;
        const token = await user.getIdToken();
        const { data } = await axios.get(
          `http://localhost:5000/friends/profile/${uid}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setProfile(data.profile);
        setLoading(false);
      })();
    }
    if (!open) setProfile(null);
  }, [open, uid]);

  return (
    <Dialog open={open} onClose={onClose} className="fixed z-50 inset-0 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" />
      <motion.div
        className="relative bg-white dark:bg-gray-900 rounded-2xl p-8 w-full max-w-md shadow-lg z-50"
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 30 }}
      >
        <Dialog.Title className="text-xl font-bold flex gap-2 items-center">
          <UserIcon className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
          {t("friendProfile")}
        </Dialog.Title>
        {loading ? (
          <div className="py-6 text-center">{t("loading")}</div>
        ) : (
          <div className="pt-5 space-y-2">
            <div>
              <span className="font-semibold">{t("email")}:</span> {profile.email}
            </div>
            <div>
              <span className="font-semibold">{t("language")}:</span> {profile.lang}
            </div>
            <div>
              <span className="font-semibold">{t("theme")}:</span> {profile.theme}
            </div>
            <div>
              <span className="font-semibold">{t("memberSince")}:</span> {new Date(profile.createdAt).toLocaleDateString()}
            </div>
            <div className="mt-4">
              <button
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                onClick={onClose}
              >
                {t("close")}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </Dialog>
  );
}
