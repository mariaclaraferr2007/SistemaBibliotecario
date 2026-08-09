import { ItemAcervo } from './ItemAcervo';

export class Revista extends ItemAcervo {
  private _edicao: string;

  constructor(titulo: string, autor: string, codigo: string, edicao: string) {
    super(titulo, autor, codigo);
    this._edicao = edicao.trim();
  }

  get edicao(): string {
    return this._edicao;
  }

  getTipo(): string {
    return 'Revista';
  }

  getPrazoPadraoDias(): number {
    return 7; // revistas têm prazo mais curto que livros
  }

  override toJSON() {
    return { ...super.toJSON(), edicao: this._edicao };
  }

  static fromJSON(data: {
    id: number;
    titulo: string;
    autor: string;
    codigo: string;
    disponivel: boolean;
    edicao: string;
  }): Revista {
    const revista = new Revista(data.titulo, data.autor, data.codigo, data.edicao);
    revista.restaurarId(data.id);
    revista.restaurarDisponibilidade(data.disponivel);
    return revista;
  }
}
