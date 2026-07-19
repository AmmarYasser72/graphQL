import { Router } from "express";
import { isAdmin, isAuthenticated, validation } from "../../middlewares";
import UserController from "./user.controller";
import { fcmTokenSchema, updateProfileSchema, userIdParamSchema } from "./user.validation";

const router = Router({ caseSensitive: true, strict: true });

router.get("/", isAuthenticated, isAdmin, UserController.getUsers);
router.get("/profile", isAuthenticated, UserController.getProfile);
router.patch("/profile", isAuthenticated, validation(updateProfileSchema), UserController.updateProfile);
router.delete("/profile", isAuthenticated, UserController.deleteProfile);
router.patch("/fcm-token", isAuthenticated, validation(fcmTokenSchema), UserController.addFcmToken);
router.delete("/fcm-token", isAuthenticated, validation(fcmTokenSchema), UserController.removeFcmToken);
router.patch("/send-friend-request/:friendId", isAuthenticated, UserController.sendFriendRequest);
router.patch("/accept-friend-request/:requestId", isAuthenticated, UserController.acceptFriendRequest);
router.patch("/reject-friend-request/:requestId", isAuthenticated, UserController.rejectFriendRequest);
router.patch("/remove-friend/:friendId", isAuthenticated, UserController.removeFriend);
router.patch("/block-user/:blockedId", isAuthenticated, UserController.blockUser);
router.patch("/unblock-user/:blockedId", isAuthenticated, UserController.unblockUser);
router.delete("/:userId/hard", isAuthenticated, isAdmin, validation(userIdParamSchema), UserController.hardDeleteUser);
router.get("/:userId", isAuthenticated, validation(userIdParamSchema), UserController.getUserById);

export default router;
