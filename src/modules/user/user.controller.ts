import { Request, Response } from "express";
import UserService from "./user.service";

class UserController {
    /********************************* Get Users *********************************/
    getUsers = async (req: Request, res: Response) => {
        const users = await UserService.getUsers();
        res.status(200).json({ users });
    };
    /********************************* Get Profile *********************************/
    getProfile = async (req: Request, res: Response) => {
        const user = req.user;
        res.status(200).json({ user });
    };
    /********************************* Get User By Id *********************************/
    getUserById = async (req: Request, res: Response) => {
        const { userId } = req.params;
        const user = await UserService.getUserById(userId!);
        res.status(200).json({ user });
    };
    /********************************* Update Profile *********************************/
    updateProfile = async (req: Request, res: Response) => {
        const user = await UserService.updateProfile(req.user!._id, req.body);
        res.status(200).json({ message: "Profile updated successfully", user });
    };
    /********************************* Delete Profile *********************************/
    deleteProfile = async (req: Request, res: Response) => {
        await UserService.deleteProfile(req.user!._id);
        res.status(200).json({ message: "Profile deleted successfully" });
    };
    /********************************* Hard Delete User *********************************/
    hardDeleteUser = async (req: Request, res: Response) => {
        const { userId } = req.params;
        await UserService.hardDeleteUser(userId!);
        res.status(200).json({ message: "User hard deleted successfully" });
    };
    /********************************* Add FCM Token *********************************/
    addFcmToken = async (req: Request, res: Response) => {
        await UserService.addFcmToken(req.user!._id, req.body.token);
        res.status(200).json({ message: "FCM token added successfully" });
    };
    /********************************* Remove FCM Token *********************************/
    removeFcmToken = async (req: Request, res: Response) => {
        await UserService.removeFcmToken(req.user!._id, req.body.token);
        res.status(200).json({ message: "FCM token removed successfully" });
    };
    /********************************* Add Friend *********************************/
    sendFriendRequest = async (req: Request, res: Response) => {
        const { friendId } = req.params;
        await UserService.sendFriendRequest(req.user!._id, friendId!);
        res.status(200).json({ message: "Friend request sent" });
    };
    /********************************* Accept Friend Request *********************************/
    acceptFriendRequest = async (req: Request, res: Response) => {
        const { requestId } = req.params;
        await UserService.acceptFriendRequest(requestId!);
        res.status(200).json({ message: "Friend request accepted" });
    };
    /********************************* Reject Friend Request *********************************/
    rejectFriendRequest = async (req: Request, res: Response) => {
        const { requestId } = req.params;
        await UserService.rejectFriendRequest(requestId!);
        res.status(200).json({ message: "Friend request rejected" });
    };
    /********************************* Remove Friend *********************************/
    removeFriend = async (req: Request, res: Response) => {
        const { friendId } = req.params;
        await UserService.removeFriend(req.user!._id, friendId!);
        res.status(200).json({ message: "Friend removed" });
    };
    /********************************* Block User *********************************/
    blockUser = async (req: Request, res: Response) => {
        const { blockedId } = req.params;
        await UserService.blockUser(req.user!._id, blockedId!);
        res.status(200).json({ message: "User blocked" });
    };
    /********************************* Unlock User *********************************/
    unblockUser = async (req: Request, res: Response) => {
        const { blockedId } = req.params;
        await UserService.unblockUser(req.user!._id, blockedId!);
        res.status(200).json({ message: "User unblocked" });
    };
}

export default new UserController();
