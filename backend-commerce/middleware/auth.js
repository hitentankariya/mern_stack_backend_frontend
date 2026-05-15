import jwt from 'jsonwebtoken';

const verifyToken = (req, res, next) => {
  // Pull the 'Authorization' header (Bearer <token>)
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "Access Denied: No Token Provided" });
  }

  try {
    // Verify against your .env secret
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; // This allows you to access user info in the next function
    next(); // Move to the actual route logic
  } catch (err) {
    res.status(403).json({ message: "Invalid or Expired Token" });
  }
};

export default verifyToken;