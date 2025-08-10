import admin from '../config/firebase.js';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

export const firebaseAuth = async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
    return res.status(400).json({ error: 'idToken is required' });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { uid, email } = decodedToken;

    let user = await User.findOne({ uid });
    if (!user) {
      user = await User.create({ uid, email, lang: 'es', });
    }

    const jwtToken = jwt.sign(
      { uid: user.uid, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      jwt: jwtToken,
      user: {
        uid: user.uid,
        email: user.email,
        theme: user.theme,
        lang: user.lang,   // <-- NUEVO
      },
    });
  } catch (err) {
    console.error('Firebase auth error:', err);
    res.status(401).json({ error: 'Invalid or expired Firebase token' });
  }
};
