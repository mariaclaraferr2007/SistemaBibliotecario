import { Emprestimo } from '../domain/Emprestimo';
import { LocalStorageRepository } from './LocalStorageRepository';

type EmprestimoJSON = ReturnType<Emprestimo['toJSON']>;

export class EmprestimoRepository extends LocalStorageRepository<Emprestimo, EmprestimoJSON> {
  constructor() {
    super('biblioteca:emprestimos');
  }

  protected paraJSON(item: Emprestimo): EmprestimoJSON {
    return item.toJSON();
  }

  protected deJSON(dado: EmprestimoJSON): Emprestimo {
    return Emprestimo.fromJSON(dado);
  }

  listarPorUsuario(usuarioId: number): Emprestimo[] {
    return this.listarTodos().filter((e) => e.usuarioId === usuarioId);
  }

  listarAtivos(): Emprestimo[] {
    return this.listarTodos().filter((e) => e.status !== 'DEVOLVIDO');
  }
}
