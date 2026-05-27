import type { NextFunction, Request, Response } from "express";
import {
  clearAuthCookie,
  forgotPassword,
  getAuthenticatedUser,
  getAdminUsersDashboard,
  loginUser,
  registerUser,
  removeUserAvatar,
  resendMfa,
  resetPassword,
  setAuthCookie,
  updateUserAvatar,
  enableMfa,
  requestDisableMfa,
  confirmDisableMfa,
  verifyMfa,
} from "../services/auth.service.js";
import { resolveLocale } from "../types/locale.js";

export async function registerController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authResult = await registerUser({
      fullName: String(request.body.fullName || ""),
      email: String(request.body.email || ""),
      phone: String(request.body.phone || ""),
      password: String(request.body.password || ""),
    });

    setAuthCookie(response, authResult.token);

    response.status(201).json({
      success: true,
      data: authResult.user,
    });
  } catch (error) {
    next(error);
  }
}

export async function loginController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authResult = await loginUser({
      email: String(request.body.email || ""),
      password: String(request.body.password || ""),
      locale: resolveLocale(request.body.locale),
    });

    if ("mfaRequired" in authResult && authResult.mfaRequired) {
      response.status(200).json({
        success: true,
        data: {
          mfaRequired: true,
          tempToken: authResult.token,
        },
      });
      return;
    }

    setAuthCookie(response, authResult.token);

    response.status(200).json({
      success: true,
      data: authResult.user,
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyMfaController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authResult = await verifyMfa({
      token: String(request.body.tempToken || ""),
      code: String(request.body.code || ""),
    });

    setAuthCookie(response, authResult.token);

    response.status(200).json({
      success: true,
      data: authResult.user,
    });
  } catch (error) {
    next(error);
  }
}

export async function resendMfaController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await resendMfa({
      token: String(request.body.tempToken || ""),
      locale: resolveLocale(request.body.locale),
    });

    response.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function enableMfaController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      response.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    await enableMfa(user.id);
    response.status(200).json({ success: true, data: { mfaEnabled: true } });
  } catch (error) {
    next(error);
  }
}

export async function requestDisableMfaController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      response.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    await requestDisableMfa(user.id, resolveLocale(request.body.locale));
    response.status(200).json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
}

export async function confirmDisableMfaController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      response.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }
    await confirmDisableMfa(user.id, String(request.body.code || ""));
    response.status(200).json({ success: true, data: { mfaEnabled: false } });
  } catch (error) {
    next(error);
  }
}

export async function meController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      response.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    response.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAvatarController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      response.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const updatedUser = await updateUserAvatar(
      user.id,
      String(request.body.avatarDataUrl || "")
    );

    response.status(200).json({
      success: true,
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
}

export async function removeAvatarController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      response.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const updatedUser = await removeUserAvatar(user.id);

    response.status(200).json({
      success: true,
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminUsersDashboardController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const dashboard = await getAdminUsersDashboard(user);

    response.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
}

export async function logoutController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    clearAuthCookie(response);

    response.status(200).json({
      success: true,
      data: null,
    });
  } catch (error) {
    next(error);
  }
}

export async function forgotPasswordController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    await forgotPassword({
      email: String(request.body.email || ""),
      locale: resolveLocale(request.body.locale),
    });

    response.status(200).json({
      success: true,
      data: null,
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPasswordController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authResult = await resetPassword({
      token: String(request.params.token || ""),
      password: String(request.body.password || ""),
    });

    setAuthCookie(response, authResult.token);

    response.status(200).json({
      success: true,
      data: authResult.user,
    });
  } catch (error) {
    next(error);
  }
}
