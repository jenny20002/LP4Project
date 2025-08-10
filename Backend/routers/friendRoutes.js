import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import {
  inviteFriend,
  acceptFriend,
  listFriends,
  listPending,
  searchByEmail,
  removeFriend,       
  getFriendProfile 
} from "../controllers/friendController.js";

const router = express.Router();

router.post("/invite", authMiddleware, inviteFriend);
router.post("/accept", authMiddleware, acceptFriend);
router.get("/list", authMiddleware, listFriends);
router.get("/pending", authMiddleware, listPending);
router.get("/search", authMiddleware, searchByEmail);


router.post("/remove", authMiddleware, removeFriend);
router.get("/profile/:uid", authMiddleware, getFriendProfile);

export default router;
