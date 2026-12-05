const express = require("express")

const router = express.Router()
const { Signup,Login, Userinfo } = require("../controllers/Auth")
const {authentication} = require("../middlewares/authentication")

const { createProfile } = require("../controllers/ProfileSetup")
const { SingleChat, getGroupinfo, getPrevPrivateChat, deleteMessage, createMessage } = require("../controllers/SingleChatController")

router.post("/signup", (req, res, next) => Signup(req, res).catch(next))
router.post("/login", Login)
const profileUpload = require("express-fileupload")({
  useTempFiles: true,
  tempFileDir: require("node:os").tmpdir(),
  limits: { files: 1, fileSize: 5 * 1024 * 1024 },
  abortOnLimit: true,
});

router.post("/createProfile", authentication, profileUpload, createProfile);
router.get("/getUserInfo",authentication, Userinfo)
router.post("/newChat",authentication,SingleChat)
router.post("/getGroupinfo",authentication,getGroupinfo)
router.post("/createMessage",authentication,createMessage)
router.post("/getPrevPrivateChat",authentication,getPrevPrivateChat)
router.post("/deleteMessage",authentication,deleteMessage)



module.exports = router;