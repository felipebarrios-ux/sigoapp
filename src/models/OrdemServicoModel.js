import { db } from '../config/db';

export const OrdemServicoModel = {
  async listarTodas() {
    // JOIN com a tabela Clientes trazendo Nome, Endereco, Cep e Telefone
    const query = `
      SELECT 
        OrdensServico.*, 
        Clientes.Nome AS NomeCliente,
        Clientes.Endereco AS EnderecoCliente,
        Clientes.Cep AS CepCliente,
        Clientes.Telefone AS TelefoneCliente
      FROM OrdensServico
      LEFT JOIN Clientes ON OrdensServico.ClienteId = Clientes.Id
      ORDER BY OrdensServico.Id ASC
    `;
    
    const result = await db.execute(query);
    return result.rows;
  },

  async atualizarDescricao(id, novaDescricao) {
    const result = await db.execute({
      sql: 'UPDATE OrdensServico SET DescricaoProblema = ? WHERE Id = ?',
      args: [novaDescricao, id],
    });
    return result;
  },

  async verificarResumo() {
    const query = `
      SELECT Id, Status 
      FROM OrdensServico 
      WHERE Status != 'Concluída' AND Status != 'Cancelada'
      ORDER BY Id ASC
    `;
    const result = await db.execute(query);
    return result.rows;
  },

  async concluirOS(id) {
    const result = await db.execute({
      sql: 'UPDATE OrdensServico SET Status = ? WHERE Id = ?',
      args: ['Concluída', id],
    });
    return result;
  },
};