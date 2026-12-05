const jwt = require("jsonwebtoken");

function verifyToken(token) {
  const identity = jwt.verify(token, process.env.JWT_SECRETE, { algorithms: ["HS256"] });
  if (!Number.isSafeInteger(identity.userId) || identity.userId < 1 || !Number.isFinite(identity.exp)) {
    throw new Error("Invalid identity");
  }
  return identity;
}

function authentication(req, res, next) {
  try {
    const match = /^Bearer (\S+)$/i.exec(req.get("Authorization") || "");
    req.auth = verifyToken(match?.[1]);
  } catch {
    return res.status(401).json({ success: false, message: "Sign in required" });
  }
  next();
}

module.exports = { authentication, verifyToken };
