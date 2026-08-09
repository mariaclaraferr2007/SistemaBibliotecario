export type StatusEmprestimo = 'ATIVO' | 'DEVOLVIDO' | 'ATRASADO';

/**
 * Representa um empréstimo concreto: qual usuário pegou qual item,
 * quando, e até quando pode ficar com ele.
 *
 * Note que esta classe NÃO decide regras de negócio (quantos dias,
 * quanto de multa) — ela só guarda o estado. Quem decide as regras
 * é o EmprestimoService, que consulta o próprio Usuario/ItemAcervo
 * (polimorfismo) para saber o prazo e a multa aplicável.
 */
export class Emprestimo {
  private static proximoId = 1;

  private _id: number;
  private _usuarioId: number;
  private _itemId: number;
  private _dataEmprestimo: Date;
  private _dataPrevistaDevolucao: Date;
  private _dataDevolucaoReal: Date | null;
  private _status: StatusEmprestimo;

  constructor(usuarioId: number, itemId: number, prazoDias: number) {
    this._id = Emprestimo.proximoId++;
    this._usuarioId = usuarioId;
    this._itemId = itemId;
    this._dataEmprestimo = new Date();
    this._dataPrevistaDevolucao = Emprestimo.somarDias(this._dataEmprestimo, prazoDias);
    this._dataDevolucaoReal = null;
    this._status = 'ATIVO';
  }

  private static somarDias(data: Date, dias: number): Date {
    const resultado = new Date(data);
    resultado.setDate(resultado.getDate() + dias);
    return resultado;
  }

  get id(): number {
    return this._id;
  }

  get usuarioId(): number {
    return this._usuarioId;
  }

  get itemId(): number {
    return this._itemId;
  }

  get dataEmprestimo(): Date {
    return this._dataEmprestimo;
  }

  get dataPrevistaDevolucao(): Date {
    return this._dataPrevistaDevolucao;
  }

  get dataDevolucaoReal(): Date | null {
    return this._dataDevolucaoReal;
  }

  get status(): StatusEmprestimo {
    return this._status;
  }

  /** Quantos dias de atraso, considerando a data de hoje (ou 0 se em dia). */
  diasDeAtraso(dataReferencia: Date = new Date()): number {
    const referencia = this._dataDevolucaoReal ?? dataReferencia;
    const diffMs = referencia.getTime() - this._dataPrevistaDevolucao.getTime();
    const dias = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return dias > 0 ? dias : 0;
  }

  /** Recalcula o status com base na data de hoje. Chamado pelo service. */
  atualizarStatus(dataReferencia: Date = new Date()): void {
    if (this._status === 'DEVOLVIDO') return;
    this._status = this.diasDeAtraso(dataReferencia) > 0 ? 'ATRASADO' : 'ATIVO';
  }

  registrarDevolucao(): void {
    if (this._status === 'DEVOLVIDO') {
      throw new Error('Este empréstimo já foi devolvido.');
    }
    this._dataDevolucaoReal = new Date();
    this._status = 'DEVOLVIDO';
  }

  toJSON() {
    return {
      id: this._id,
      usuarioId: this._usuarioId,
      itemId: this._itemId,
      dataEmprestimo: this._dataEmprestimo.toISOString(),
      dataPrevistaDevolucao: this._dataPrevistaDevolucao.toISOString(),
      dataDevolucaoReal: this._dataDevolucaoReal ? this._dataDevolucaoReal.toISOString() : null,
      status: this._status,
    };
  }

  static fromJSON(data: {
    id: number;
    usuarioId: number;
    itemId: number;
    dataEmprestimo: string;
    dataPrevistaDevolucao: string;
    dataDevolucaoReal: string | null;
    status: StatusEmprestimo;
  }): Emprestimo {
    const emprestimo = Object.create(Emprestimo.prototype) as Emprestimo;
    emprestimo._id = data.id;
    emprestimo._usuarioId = data.usuarioId;
    emprestimo._itemId = data.itemId;
    emprestimo._dataEmprestimo = new Date(data.dataEmprestimo);
    emprestimo._dataPrevistaDevolucao = new Date(data.dataPrevistaDevolucao);
    emprestimo._dataDevolucaoReal = data.dataDevolucaoReal ? new Date(data.dataDevolucaoReal) : null;
    emprestimo._status = data.status;
    if (data.id >= Emprestimo.proximoId) {
      Emprestimo.proximoId = data.id + 1;
    }
    return emprestimo;
  }
}
