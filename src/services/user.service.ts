import { encrypt, decrypt } from '../utils/aes';
import { User } from '../models/user.model';
import * as bcrypt from 'bcrypt';
import { pool } from '../config/database'; 

export class UserService {
  async createUser(usr: User) {
    const SALT = Number(process.env.BCRYPT_SALT_ROUNDS!);
  
    const hashedPassword = await bcrypt.hash(usr.password, SALT);
  
    // 🔐 Chiffrement AES
    const encryptedNom = encrypt(usr.nom);
    const encryptedEmail = encrypt(usr.email);
  
    const result = await pool.query(
      'INSERT INTO users (nom, email, password) VALUES ($1, $2, $3) RETURNING id, nom, email',
      [encryptedNom, encryptedEmail, hashedPassword]
    );
  
    return result.rows[0];
  }

  async getUsers() {
    const result = await pool.query('SELECT id, nom, email FROM users');
  
    return result.rows.map((user: { id: number; nom: string; email: string }) => ({
      ...user,
      nom: decrypt(user.nom),
      email: decrypt(user.email),
    }));
  }
}
  