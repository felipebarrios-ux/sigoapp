import { OrdemServicoModel } from '../models/OrdemServicoModel';

export const OrdemServicoController = {
  async obterOrdens() {
    const todas = await OrdemServicoModel.listarTodas();
    // Filtra deixando de fora as ordens "Concluída" ou "Cancelada"
    return todas.filter(os => os.Status !== 'Concluída' && os.Status !== 'Cancelada');
  },

  async sincronizarSeNecessario(ordensAtuais) {
    const resumoBanco = await OrdemServicoModel.verificarResumo();

    // 1. Check-up rápido da quantidade
    if (resumoBanco.length !== ordensAtuais.length) {
      return await this.obterOrdens(); // Mudou a quantidade -> busca tudo!
    }

    // 2. Check-up dos IDs e Status (caso tenha saído 1 e entrado 1 ao mesmo tempo)
    const assinaturaTela = ordensAtuais.map(os => `${os.Id}:${os.Status}`).join(',');
    const assinaturaBanco = resumoBanco.map(os => `${os.Id}:${os.Status}`).join(',');

    if (assinaturaTela !== assinaturaBanco) {
      return await this.obterOrdens(); // Mudou algum ID ou Status -> busca tudo!
    }

    // Nada mudou! Retorna null para a View não precisar re-renderizar nada
    return null;
  },

  async atualizarDescricao(id, novaDescricao) {
    if (!id) {
      throw new Error('ID da OS inválido.');
    }
    const textoLimpo = (novaDescricao || '').trim();
    return await OrdemServicoModel.atualizarDescricao(id, textoLimpo);
  },

  async finalizarOrdem(id) {
    return await OrdemServicoModel.concluirOS(id);
  },
};