import * as Crypto from 'expo-crypto';
import { UsuarioModel } from '../models/UsuarioModel';

export const AuthController = {
  async login(username, senha) {
    if (!username || !senha) {
      throw new Error('Preencha todos os campos.');
    }

    // Converte a senha digitada para o mesmo formato SHA-256 salvo no Turso
    const senhaCriptografada = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      senha.trim()
    );

    const usuario = await UsuarioModel.buscarPorCredenciais(
      username.trim(),
      senhaCriptografada
    );

    if (!usuario) {
      throw new Error('Usuário ou senha incorretos.');
    }

    return usuario;
  }
};