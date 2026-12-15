const express = require("express")
const { rateLimit } = require("express-rate-limit");

const router = express.Router()
const { Signup,Login, Userinfo } = require("../controllers/Auth")
const {authentication} = require("../middlewares/authentication")

const { createProfile } = require("../controllers/ProfileSetup")
const { SingleChat, getGroupinfo, getPrevPrivateChat, deleteMessage, createMessage } = require("../controllers/SingleChatController")

const tooManyRequests = { success: false, message: "Too many requests. Try again later." };
const apiLimit = rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: "draft-7", legacyHeaders: false, message: tooManyRequests });
const accountLimit = rateLimit({ windowMs: 60_000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false, message: tooManyRequests });
router.use(apiLimit);

router.post("/signup", accountLimit, (req, res, next) => Signup(req, res).catch(next))
router.post("/login", accountLimit, Login)
const profileUpload = require("express-fileupload")({
  useTempFiles: false,
  limits: { files: 1, fileSize: 5 * 1024 * 1024 },
  abortOnLimit: true,
});

router.post("/createProfile", accountLimit, authentication, profileUpload, createProfile);
router.get("/getUserInfo",authentication, Userinfo)
router.post("/newChat",authentication,SingleChat)
router.post("/getGroupinfo",authentication,getGroupinfo)
router.post("/createMessage",authentication,createMessage)
router.post("/getPrevPrivateChat",authentication,getPrevPrivateChat)
router.post("/deleteMessage",authentication,deleteMessage)



module.exports = router;