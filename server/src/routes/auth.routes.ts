import { Router } from "express";
import {
  forgotPasswordController,
  getAdminUsersDashboardController,
  loginController,
  logoutController,
  meController,
  registerController,
  removeAvatarController,
  resendMfaController,
  resetPasswordController,
  updateAvatarController,
  verifyMfaController,
  enableMfaController,
  requestDisableMfaController,
  confirmDisableMfaController,
} from "../controllers/auth.controller.js";

const authRoutes = Router();

authRoutes.post("/register", registerController);
authRoutes.post("/login", loginController);
authRoutes.post("/verify-mfa", verifyMfaController);
authRoutes.post("/resend-mfa", resendMfaController);
authRoutes.post("/enable-mfa", enableMfaController);
authRoutes.post("/request-disable-mfa", requestDisableMfaController);
authRoutes.post("/confirm-disable-mfa", confirmDisableMfaController);
authRoutes.get("/me", meController);
authRoutes.get("/admin/users/dashboard", getAdminUsersDashboardController);
authRoutes.patch("/me/avatar", updateAvatarController);
authRoutes.delete("/me/avatar", removeAvatarController);
authRoutes.post("/logout", logoutController);
authRoutes.post("/forgot-password", forgotPasswordController);
authRoutes.post("/reset-password/:token", resetPasswordController);

export default authRoutes;
