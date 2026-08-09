import { Emprestimo } from '../domain/Emprestimo';
import { EmprestimoRepository } from '../repository/EmprestimoRepository';
import { UsuarioRepository } from '../repository/UsuarioRepository';
import { ItemAcervoRepository } from '../repository/ItemAcervoRepository';

export interface ResultadoEmprestimo {
  emprestimo: Emprestimo;
}

export interface ResultadoDevolucao {
  emprestimo: Emprestimo;
  diasAtraso: number;
  multa: number;
}

/**
 * Camada de regras de negócio. Esta classe NÃO sabe nada sobre React,
 * localStorage bruto ou UI — ela só conhece o domínio e os repositórios
 * (via suas interfaces). Isso é o que permite reusar a mesma lógica
 * em qualquer interface (web, CLI, API) e testar sem precisar de tela.
 */
export class EmprestimoService {
  constructor(
    private readonly emprestimoRepo: EmprestimoRepository,
    private readonly usuarioRepo: UsuarioRepository,
    private readonly itemRepo: ItemAcervoRepository,
  ) {}

  /**
   * Registra um novo empréstimo, validando:
   * - usuário existe e está ativo
   * - item existe e está disponível
   * - usuário não ultrapassou o limite de empréstimos simultâneos
   * - usuário não tem itens em atraso (regra comum em bibliotecas reais)
   */
  emprestar(usuarioId: number, itemId: number): ResultadoEmprestimo {
    const usuario = this.usuarioRepo.buscarPorId(usuarioId);
    if (!usuario) throw new Error('Usuário não encontrado.');
    if (!usuario.ativo) throw new Error('Usuário está inativo e não pode pegar itens emprestados.');

    const item = this.itemRepo.buscarPorId(itemId);
    if (!item) throw new Error('Item não encontrado.');
    if (!item.disponivel) throw new Error(`"${item.titulo}" já está emprestado.`);

    const emprestimosDoUsuario = this.emprestimoRepo
      .listarPorUsuario(usuarioId)
      .filter((e) => e.status !== 'DEVOLVIDO');

    // Atualiza status (ATIVO -> ATRASADO) antes de validar, pra regra ficar correta
    emprestimosDoUsuario.forEach((e) => e.atualizarStatus());

    if (emprestimosDoUsuario.length >= usuario.getLimiteEmprestimos()) {
      throw new Error(
        `${usuario.nome} já atingiu o limite de ${usuario.getLimiteEmprestimos()} empréstimos simultâneos.`,
      );
    }

    const temAtraso = emprestimosDoUsuario.some((e) => e.status === 'ATRASADO');
    if (temAtraso) {
      throw new Error(`${usuario.nome} tem item(ns) em atraso e não pode pegar novos empréstimos.`);
    }

    // Prazo: usa o menor entre o prazo do usuário e o prazo do tipo de item —
    // decisão de negócio simples pra ilustrar como as duas hierarquias (Usuario
    // e ItemAcervo) colaboram sem se conhecerem diretamente.
    const prazoDias = Math.min(usuario.getPrazoEmprestimoDias(), item.getPrazoPadraoDias());

    const emprestimo = new Emprestimo(usuarioId, itemId, prazoDias);
    item.marcarComoEmprestado();

    this.emprestimoRepo.salvar(emprestimo);
    this.itemRepo.salvar(item);

    return { emprestimo };
  }

  /**
   * Registra a devolução, calcula dias de atraso e multa (se o tipo
   * de usuário previr multa) e libera o item de volta pro acervo.
   */
  devolver(emprestimoId: number): ResultadoDevolucao {
    const emprestimo = this.emprestimoRepo.buscarPorId(emprestimoId);
    if (!emprestimo) throw new Error('Empréstimo não encontrado.');
    if (emprestimo.status === 'DEVOLVIDO') throw new Error('Este empréstimo já foi devolvido.');

    const usuario = this.usuarioRepo.buscarPorId(emprestimo.usuarioId);
    const item = this.itemRepo.buscarPorId(emprestimo.itemId);
    if (!usuario || !item) throw new Error('Dados inconsistentes: usuário ou item não encontrado.');

    const diasAtraso = emprestimo.diasDeAtraso();
    const multa = diasAtraso * usuario.getMultaPorDiaAtraso();

    emprestimo.registrarDevolucao();
    item.marcarComoDisponivel();

    this.emprestimoRepo.salvar(emprestimo);
    this.itemRepo.salvar(item);

    return { emprestimo, diasAtraso, multa };
  }

  listarTodos(): Emprestimo[] {
    const todos = this.emprestimoRepo.listarTodos();
    // Recalcula o status (ATIVO -> ATRASADO) sempre que listamos, sem
    // precisar persistir isso a cada leitura: é um dado derivado.
    todos.forEach((e) => e.atualizarStatus());
    return todos.sort((a, b) => b.dataEmprestimo.getTime() - a.dataEmprestimo.getTime());
  }

  listarAtivos(): Emprestimo[] {
    return this.listarTodos().filter((e) => e.status !== 'DEVOLVIDO');
  }
}
