import { ItemAcervo } from './ItemAcervo';

export class Livro extends ItemAcervo {
  private _isbn: string;
  private _numeroPaginas: number;

  constructor(titulo: string, autor: string, isbn: string, numeroPaginas: number) {
    super(titulo, autor, isbn);
    this._isbn = isbn.trim();
    this._numeroPaginas = numeroPaginas;
  }

  get isbn(): string {
    return this._isbn;
  }

  get numeroPaginas(): number {
    return this._numeroPaginas;
  }

  getTipo(): string {
    return 'Livro';
  }

  getPrazoPadraoDias(): number {
    return 14;
  }

  override toJSON() {
    return { ...super.toJSON(), numeroPaginas: this._numeroPaginas };
  }

  static fromJSON(data: {
    id: number;
    titulo: string;
    autor: string;
    codigo: string;
    disponivel: boolean;
    numeroPaginas: number;
  }): Livro {
    const livro = new Livro(data.titulo, data.autor, data.codigo, data.numeroPaginas);
    livro.restaurarId(data.id);
    livro.restaurarDisponibilidade(data.disponivel);
    return livro;
  }
}
