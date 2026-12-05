const User = require("../models/Schema");
function validCredentials(email, password) {
  return typeof email === "string" && email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    typeof password === "string" && Buffer.byteLength(password) <= 72;
}
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
exports.Signup = async (req, res) => {
  const { Firstname, Lastname, Email, Password, ConfirmPassword, PhoneNumber } =
    req.body;
  if (!validCredentials(Email, Password) || Password.length < 8 ||
      typeof Firstname !== "string" || !Firstname.trim() || Firstname.length > 255 ||
      typeof Lastname !== "string" || !Lastname.trim() || Lastname.length > 255 ||
      typeof PhoneNumber !== "string" || !/^\+?\d{10,14}\d?$/.test(PhoneNumber)) {
    return res.status(400).json({ success: false, message: "Invalid account details" });
  }

  
  const UserExist = await User.findOne({ where: { Email } });
  if (UserExist) {
    return res.status(400).json({
      success: false,
      message: "User already exist please login ",
    });
  }

  // Check if passwords match
  if (Password !== ConfirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Passwords do not match",
    });
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(Password, 10); // 10 is the salt rounds

  // Create the user with hashed password
  const profileSetup = false;
  const userdata = await User.create({
    Firstname,
    Lastname,
    Email,
    Password: hashedPassword, // Save hashed password
    PhoneNumber: PhoneNumber,
    profileSetup: profileSetup,
  });

  const user = await User.findOne({ where: { Email } });

  const payload = {
    userId: user.id,
    Email: userdata.Email,
    Firstname: userdata.Firstname,
    Lastname: userdata.Lastname,
    profileSetup: userdata.profileSetup,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRETE, { expiresIn: "12h" });


  // res.cookie("token",token)

  return res.status(200).json({
    success: true,
    message: "User created successfully",
    data: {
      userId: user.id,
      Email: userdata.Email,
      Firstname: userdata.Firstname,
      Lastname: userdata.Lastname,
      profileSetup: userdata.profileSetup,
      token: token,
    },
  });
};

exports.Login = async (req, res) => {
  try {
    const { Email, Password } = req.body;
    if (!validCredentials(Email, Password)) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const UserExist = await User.findOne({ where: { Email } });
    if (!UserExist) {
      return res.json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isPassCorrect = await bcrypt.compare(Password, UserExist.Password);

    if (!isPassCorrect) {
      return res.json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const payload = {
      Firstname: UserExist.Firstname,
      Lastname: UserExist.Lastname,
      Email: UserExist.Email,
      userId: UserExist.id,
      profileSetup: UserExist.profileSetup,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRETE, { expiresIn: "12h" });

    return res.status(200).json({
      success: true,
      meesage: "User logedin",
      // token :token
      data: {
        userId:UserExist.id,
        Email: UserExist.Email,
        Firstname: UserExist.Firstname,
        Lastname: UserExist.Lastname,
        token: token,
        profileSetup: UserExist.profileSetup,
      },
    });
  } catch (error) {
    return res.json({
      success: false,
      message: "Account operation failed",
    });
  }
};


exports.Userinfo = async (req,res)=>{
  try {
    const data = req.auth
    const user = await User.findOne({where:{id:data.userId}, attributes:{exclude:["Password"]}})
    if (!user) return res.status(401).json({ success: false, message: "Sign in required" });

    res.status(200).json({
      success:true,
      data:user
    })
  } catch (error) {
    res.status(500).json({
      success:false,
      message:error.message
    })
    
  }
}
