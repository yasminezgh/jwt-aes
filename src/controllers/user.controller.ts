import { Request, Response } from "express";
import { UserService } from "../services/user.service";
import { generateToken } from "../utils/jwt";
import bcrypt from "bcrypt";

const userService = new UserService();

export class UserController {
  async register(req: Request, res: Response) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json(user);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      const user = await userService.findByEmail(email);
      if (!user) {
        return res.status(404).json({ message: "User Inexistant" });
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Identifiants invalides" });
      }

      const token = generateToken({ id: user.id, email: user.email });
      res.json({ token });
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  async getAll(req: Request, res: Response) {
    const users = await userService.getUsers();
    res.json(users);
  }

  async getById(req: Request, res: Response) {
    const user = await userService.getUserById(Number(req.params.id));
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  }

  async update(req: Request, res: Response) {
    const usr = await userService.updateUser(
      Number(req.params.id),
      req.body.nom
    );
    if (!usr) return res.status(404).json({ message: "User Inexistant" });
    res.json(usr);
  }

  async delete(req: Request, res: Response) {
    await userService.deleteUser(Number(req.params.id));
    res.json({ message: "User supprimé avec succès" });
  }
}
