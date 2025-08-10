import Friendship from "../models/friendshipModel.js";
import User from "../models/userModel.js";
import { getIO } from "../socket.js"; 

// INVITAR AMIGO
export const inviteFriend = async (req, res) => {
  const requester = req.user.uid;
  const { email } = req.body;

  const recipientUser = await User.findOne({ email });
  if (!recipientUser) {
    return res.status(404).json({ error: "Usuario no encontrado" });
  }
  if (recipientUser.uid === requester) {
    return res.status(400).json({ error: "No puedes invitarte a ti mismo" });
  }

  let friendship = await Friendship.findOne({
    $or: [
      { requester, recipient: recipientUser.uid },
      { requester: recipientUser.uid, recipient: requester }
    ]
  });

  if (friendship) {
    if (friendship.status === "accepted") {
      return res.status(409).json({ error: "Ya son amigos" });
    } else {
      return res.status(409).json({ error: "Invitación pendiente" });
    }
  }

  friendship = await Friendship.create({
    requester,
    recipient: recipientUser.uid,
    status: "pending"
  });

  // Notificar por socket al usuario invitado
  const io = getIO();
  io.to(recipientUser.uid).emit('friend_invite', {
    fromUid: requester,
    fromEmail: req.user.email,
    friendshipId: friendship._id
  });

  res.status(201).json({ message: "Invitación enviada", friendship });
};

// ACEPTAR INVITACIÓN
export const acceptFriend = async (req, res) => {
  const recipient = req.user.uid;
  const { friendshipId } = req.body;

  const friendship = await Friendship.findOne({
    _id: friendshipId,
    recipient,
    status: "pending"
  });

  if (!friendship) {
    return res.status(404).json({ error: "Invitación no encontrada" });
  }

  friendship.status = "accepted";
  await friendship.save();

  // Notificar por socket al usuario que envió la invitación
  const io = getIO();
  io.to(friendship.requester).emit('friend_accepted', {
    byUid: recipient,
    byEmail: req.user.email,
    friendshipId: friendship._id
  });

  res.json({ message: "Amistad aceptada", friendship });
};

// LISTA DE AMIGOS
export const listFriends = async (req, res) => {
  const uid = req.user.uid;
  const friendships = await Friendship.find({
    $or: [
      { requester: uid, status: "accepted" },
      { recipient: uid, status: "accepted" }
    ]
  });

  const friendUids = friendships.map(f =>
    f.requester === uid ? f.recipient : f.requester
  );
  const friends = await User.find({ uid: { $in: friendUids } }).select("uid email");

  res.json({ friends });
};

// LISTA DE SOLICITUDES PENDIENTES
export const listPending = async (req, res) => {
  const uid = req.user.uid;
  const pending = await Friendship.find({
    recipient: uid,
    status: "pending"
  });
  // Extra info si quieres (opcional)
  const pendingWithEmail = await Promise.all(
    pending.map(async (f) => {
      const user = await User.findOne({ uid: f.requester });
      return {
        _id: f._id,
        requester: f.requester,
        requesterEmail: user ? user.email : null,
        status: f.status,
        createdAt: f.createdAt
      };
    })
  );
  res.json({ pending: pendingWithEmail });
};

// BUSCAR USUARIO POR EMAIL (para frontend)
export const searchByEmail = async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: "Email requerido" });
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ error: "No encontrado" });
  res.json({ uid: user.uid, email: user.email });
};


// ELIMINAR AMIGO
export const removeFriend = async (req, res) => {
  const uid = req.user.uid;
  const { friendUid } = req.body;

  // Borra ambas direcciones de amistad (por si acaso)
  const result = await Friendship.findOneAndDelete({
    $or: [
      { requester: uid, recipient: friendUid, status: "accepted" },
      { requester: friendUid, recipient: uid, status: "accepted" }
    ]
  });
  if (!result) {
    return res.status(404).json({ error: "No se encontró amistad" });
  }
  res.json({ message: "Amigo eliminado" });
};

// VER PERFIL DE USUARIO (SOLO DATOS BÁSICOS)
export const getFriendProfile = async (req, res) => {
  const { uid } = req.params;
  const user = await User.findOne({ uid }).select("uid email theme lang createdAt");
  if (!user) return res.status(404).json({ error: "Usuario no encontrado" });
  res.json({ profile: user });
};
