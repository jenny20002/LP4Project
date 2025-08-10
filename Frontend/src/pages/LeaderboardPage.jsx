import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";
import { auth } from "../firebase";
import { UserIcon } from "@heroicons/react/24/solid";
import { useTranslation } from "react-i18next";
import MenuPaginas from "../components/MenuPaginas";

const socket = io("http://localhost:5000");

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myUid, setMyUid] = useState(null);
  const { t } = useTranslation();

  useEffect(() => {
    auth.onAuthStateChanged((user) => {
      if (user) setMyUid(user.uid);
    });
  }, []);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();
      const { data } = await axios.get("http://localhost:5000/leaderboard", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeaderboard(data.leaderboard);
    } catch (err) {
      // puedes agregar toast de error aquí si quieres
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLeaderboard();
    socket.on("leaderboard_update", fetchLeaderboard);
    return () => socket.off("leaderboard_update", fetchLeaderboard);
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
      <MenuPaginas />
      <div className="max-w-2xl mx-auto p-4">
        <motion.h2
          className="text-2xl font-bold mb-6 flex items-center gap-2 text-gray-800 dark:text-white"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          🏆 {t("leaderboard")}
        </motion.h2>

        {loading ? (
          <div className="animate-pulse text-gray-500 dark:text-gray-400">
            {t("loading")}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl shadow-lg bg-white dark:bg-gray-900">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-emerald-50 dark:bg-emerald-800 text-gray-800 dark:text-white">
                  <th className="px-4 py-3 text-left font-semibold">
                    {t("rank")}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    {t("user")}
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    {t("streakBest")}
                  </th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {leaderboard.map((item, idx) => (
                    <motion.tr
                      key={item.uid}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`transition text-gray-900 dark:text-white ${
                        item.uid === myUid
                          ? "bg-yellow-100 dark:bg-yellow-900 font-bold ring-2 ring-emerald-500"
                          : idx === 0
                          ? "bg-yellow-300 dark:bg-yellow-600 text-black dark:text-yellow-100"
                          : idx === 1
                          ? "bg-gray-300 dark:bg-gray-700 text-black dark:text-white"
                          : idx === 2
                          ? "bg-orange-300 dark:bg-orange-600 text-black dark:text-white"
                          : "bg-white dark:bg-gray-900"
                      }`}
                    >
                      <td className="px-4 py-3">{idx + 1}</td>
                      <td className="px-4 py-3 flex items-center gap-2">
                        <UserIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-300" />
                        <span className="text-sm break-all">
                          {item.email}
                          {item.uid === myUid && (
                            <span className="ml-2 text-xs bg-emerald-400 dark:bg-emerald-700 rounded-full px-2 py-0.5 text-white">
                              {t("you")}
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-lg">{item.streakBest}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
