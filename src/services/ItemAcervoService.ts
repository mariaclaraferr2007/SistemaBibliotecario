import { ItemAcervo } from '../domain/ItemAcervo';
import { Livro } from '../domain/Livro';
import { Revista } from '../domain/Revista';
import { ItemAcervoRepository } from '../repository/ItemAcervoRepository';

export class ItemAcervoService {
  constructor(private readonly itemRepo: ItemAcervoRepository) {}

  cadastrarLivro(titulo: string, autor: string, isbn: string, numeroPaginas: number): Livro {
    this.validarCodigoUnico(isbn);
    const livro = new Livro(titulo, autor, isbn, numeroPaginas);
    this.itemRepo.salvar(livro);
    return livro;
  }

  cadastrarRevista(titulo: string, autor: string, codigo: string, edicao: string): Revista {
    this.validarCodigoUnico(codigo);
    const revista = new Revista(titulo, autor, codigo, edicao);
    this.itemRepo.salvar(revista);
    return revista;
  }

  private validarCodigoUnico(codigo: string): void {
    const existente = this.itemRepo.listarTodos().find((i) => i.codigo === codigo);
    if (existente) {
      throw new Error(`Já existe um item cadastrado com o código "${codigo}".`);
    }
  }

  listarTodos(): ItemAcervo[] {
    return this.itemRepo.listarTodos().sort((a, b) => a.titulo.localeCompare(b.titulo));
  }

  listarDisponiveis(): ItemAcervo[] {
    return this.listarTodos().filter((i) => i.disponivel);
  }
}
