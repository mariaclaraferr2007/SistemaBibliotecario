import { useState } from 'react';
import { emprestimoService, usuarioService, itemAcervoService } from '../../services/container';
import { Emprestimo } from '../../domain/Emprestimo';
import '../ui/common.css';

function formatarData(data: Date): string {
  return data.toLocaleDateString('pt-BR');
}

const ROTULO_STATUS: Record<Emprestimo['status'], { texto: string; badge: string }> = {
  ATIVO: { texto: 'Em dia', badge: 'badge--verde' },
  ATRASADO: { texto: 'Atrasado', badge: 'badge--vermelho' },
  DEVOLVIDO: { texto: 'Devolvido', badge: 'badge--cinza' },
};

export default function EmprestimosPage() {
  const [emprestimos, setEmprestimos] = useState<Emprestimo[]>(() => emprestimoService.listarTodos());
  const [usuarioId, setUsuarioId] = useState('');
  const [itemId, setItemId] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const usuariosAtivos = usuarioService.listarTodos().filter((u) => u.ativo);
  const itensDisponiveis = itemAcervoService.listarDisponiveis();

  function recarregar() {
    setEmprestimos(emprestimoService.listarTodos());
  }

  function nomeUsuario(id: number): string {
    return usuarioService.listarTodos().find((u) => u.id === id)?.nome ?? 'Usuário removido';
  }

  function tituloItem(id: number): string {
    return itemAcervoService.listarTodos().find((i) => i.id === id)?.titulo ?? 'Item removido';
  }

  function handleEmprestar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setMensagem(null);
    try {
      if (!usuarioId || !itemId) throw new Error('Selecione o usuário e o item.');
      emprestimoService.emprestar(Number(usuarioId), Number(itemId));
      setUsuarioId('');
      setItemId('');
      setMensagem('Empréstimo registrado com sucesso.');
      recarregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao registrar empréstimo.');
    }
  }

  function handleDevolver(emprestimoId: number) {
    setErro(null);
    setMensagem(null);
    try {
      const resultado = emprestimoService.devolver(emprestimoId);
      setMensagem(
        resultado.multa > 0
          ? `Devolução registrada. ${resultado.diasAtraso} dia(s) de atraso — multa de R$ ${resultado.multa.toFixed(2)}.`
          : 'Devolução registrada. Nenhuma multa aplicada.',
      );
      recarregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao registrar devolução.');
    }
  }

  return (
    <div className="pagina">
      <section className="card">
        <div className="card__titulo">
          <h2>Registrar empréstimo</h2>
        </div>

        {erro && <div className="erro">{erro}</div>}

        <form onSubmit={handleEmprestar}>
          <div className="form-campo">
            <label htmlFor="usuario">Usuário</label>
            <select id="usuario" value={usuarioId} onChange={(e) => setUsuarioId(e.target.value)} required>
              <option value="">Selecione…</option>
              {usuariosAtivos.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nome} ({u.getTipo()})
                </option>
              ))}
            </select>
          </div>

          <div className="form-campo">
            <label htmlFor="item">Item</label>
            <select id="item" value={itemId} onChange={(e) => setItemId(e.target.value)} required>
              <option value="">Selecione…</option>
              {itensDisponiveis.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.titulo} ({i.getTipo()})
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn--primario">
            Registrar empréstimo
          </button>
        </form>

        <p className="ficha__meta" style={{ marginTop: 14 }}>
          {usuariosAtivos.length === 0 && 'Cadastre um usuário ativo antes de emprestar. '}
          {itensDisponiveis.length === 0 && 'Não há itens disponíveis no momento.'}
        </p>
      </section>

      <section className="card">
        <div className="card__titulo">
          <h2>Empréstimos</h2>
          <span className="card__contador">{emprestimos.length} registrados</span>
        </div>

        {mensagem && (
          <div className="erro" style={{ background: '#e9f0ea', borderColor: 'var(--cor-verde)', color: 'var(--cor-verde-escuro)' }}>
            {mensagem}
          </div>
        )}

        {emprestimos.length === 0 ? (
          <p className="vazio">Nenhum empréstimo registrado ainda.</p>
        ) : (
          <div className="lista">
            {emprestimos.map((emp) => {
              const status = ROTULO_STATUS[emp.status];
              return (
                <div key={emp.id} className={`ficha ${emp.status === 'ATRASADO' ? 'ficha--atrasado' : ''}`}>
                  <div className="ficha__topo">
                    <div>
                      <div className="ficha__titulo">{tituloItem(emp.itemId)}</div>
                      <div className="ficha__meta">
                        {nomeUsuario(emp.usuarioId)} · Retirado em {formatarData(emp.dataEmprestimo)} · Prazo{' '}
                        {formatarData(emp.dataPrevistaDevolucao)}
                      </div>
                    </div>
                    <span className={`badge ${status.badge}`}>{status.texto}</span>
                  </div>
                  {emp.status !== 'DEVOLVIDO' && (
                    <div className="ficha__acoes">
                      <button className="btn btn--fantasma" onClick={() => handleDevolver(emp.id)}>
                        Registrar devolução
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
