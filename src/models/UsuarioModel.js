import { db } from '../config/db';

export const UsuarioModel = {
  async buscarPorCredenciais(username, senha) {
    const result = await db.execute({
      sql: 'SELECT * FROM Usuarios WHERE Username = ? AND Senha = ?',
      args: [username, senha]
    });
    return result.rows.length > 0 ? result.rows[0] : null;
  }
};