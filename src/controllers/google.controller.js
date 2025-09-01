import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import fetch from "node-fetch";

export const googleCallback = async function (request, reply) {
  try {
    // 1️⃣ Get access token from Google
    const token = await this.googleOAuth2.getAccessTokenFromAuthorizationCodeFlow(request);

    // 2️⃣ Get user profile from Google
    const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${token.access_token}` },
    });
    const profile = await userInfoRes.json();
    // console.log(profile);

    // 3️⃣ Check if user exists
    let user = await User.findOne({ email: profile.email });
    if (!user) {
      user = new User({
        email: profile.email,
        firstName: profile.given_name,
        lastName: profile.family_name,
        isEmailVerified: true,
        metadata: { provider: "google", googleId: profile.sub },
      });
      await user.save();
    }

    // 4️⃣ Generate JWT
    const jwtToken = jwt.sign(
      { id: user._id, email: user.email, roles: user.roles },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // 5️⃣ Set HTTP-only cookie
    reply.setCookie("token", jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    // 6️⃣ Redirect to frontend dashboard
    return reply.redirect(`${process.env.FRONTEND_URL || "http://localhost:8001"}/`);
  } catch (error) {
    request.log.error(`Google login error: ${error}`);
    return reply.status(500).send({
      message: "Google login failed",
      success: false,
      error: error.message,
    });
  }
};

// logout user
export const logout = async function (request, reply) {
  try {
    reply.clearCookie("token", { path: "/" });
    return reply.status(200).send({
      message: "Logged out successfully",
      success: true,
    });
  } catch (error) {
    request.log.error(`Logout error: ${error}`);
    return reply.status(500).send({
      message: "Logout failed",
      success: false,
      error: error.message,
    });
  }
};

