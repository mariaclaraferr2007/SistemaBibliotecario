import { useState } from 'react';
import { usuarioService } from '../../services/container';
import { Usuario } from '../../domain/Usuario';
import { Aluno } from '../../domain/Aluno';
import { Professor } from '../../domain/Professor';
import '../ui/common.css';

/**
 * Mostra o dado específico do subtipo (curso ou departamento) sem que o
 * componente precise saber isso previamente — só verifica o tipo real
 * em tempo de execução (instanceof) e usa o getter da subclasse.
 */
function detalheEspecifico(usuario: Usuario): string {
  if (usuario instanceof Aluno) return usuario.curso;
  if (usuario instanceof Professor) return usuario.departamento;
  return '';
}

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>(() => usuarioService.listarTodos());
  const [tipo, setTipo] = useState<'Aluno' | 'Professor'>('Aluno');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [matricula, setMatricula] = useState('');
  const [complemento, setComplemento] = useState(''); // curso ou departamento
  const [erro, setErro] = useState<string | null>(null);

  function recarregar() {
    setUsuarios(usuarioService.listarTodos());
  }

  function limparFormulario() {
    setNome('');
    setEmail('');
    setMatricula('');
    setComplemento('');
  }

  function handleCadastrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    try {
      if (tipo === 'Aluno') {
        usuarioService.cadastrarAluno(nome, email, matricula, complemento);
      } else {
        usuarioService.cadastrarProfessor(nome, email, matricula, complemento);
      }
      limparFormulario();
      recarregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao cadastrar usuário.');
    }
  }

  function handleAlternarStatus(usuario: Usuario) {
    setErro(null);
    try {
      if (usuario.ativo) {
        usuarioService.desativar(usuario.id);
      } else {
        usuarioService.ativar(usuario.id);
      }
      recarregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao atualizar usuário.');
    }
  }

  return (
    <div className="pagina">
      <section className="card">
        <div className="card__titulo">
          <h2>Novo usuário</h2>
        </div>

        {erro && <div className="erro">{erro}</div>}

        <form onSubmit={handleCadastrar}>
          <div className="form-campo">
            <label htmlFor="tipo">Tipo</label>
            <select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value as 'Aluno' | 'Professor')}>
              <option value="Aluno">Aluno</option>
              <option value="Professor">Professor</option>
            </select>
          </div>

          <div className="form-campo">
            <label htmlFor="nome">Nome</label>
            <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
          </div>

          <div className="form-campo">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          <div className="form-linha">
            <div className="form-campo">
              <label htmlFor="matricula">Matrícula</label>
              <input id="matricula" value={matricula} onChange={(e) => setMatricula(e.target.value)} required />
            </div>
            <div className="form-campo">
              <label htmlFor="complemento">{tipo === 'Aluno' ? 'Curso' : 'Departamento'}</label>
              <input
                id="complemento"
                value={complemento}
                onChange={(e) => setComplemento(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn--primario">
            Cadastrar {tipo === 'Aluno' ? 'aluno' : 'professor'}
          </button>
        </form>
      </section>

      <section className="card">
        <div className="card__titulo">
          <h2>Usuários cadastrados</h2>
          <span className="card__contador">{usuarios.length} no total</span>
        </div>

        {usuarios.length === 0 ? (
          <p className="vazio">Nenhum usuário cadastrado ainda.</p>
        ) : (
          <div className="lista">
            {usuarios.map((usuario) => (
              <div key={usuario.id} className={`ficha ${!usuario.ativo ? 'ficha--inativa' : ''}`}>
                <div className="ficha__topo">
                  <div>
                    <div className="ficha__titulo">{usuario.nome}</div>
                    <div className="ficha__meta">
                      {usuario.email} · Matrícula {usuario.matricula} · {detalheEspecifico(usuario)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexDirection: 'column', alignItems: 'flex-end' }}>
                    <span className="badge badge--dourado">{usuario.getTipo()}</span>
                    <span className={`badge ${usuario.ativo ? 'badge--verde' : 'badge--cinza'}`}>
                      {usuario.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                </div>
                <div className="ficha__acoes">
                  <button
                    className={usuario.ativo ? 'btn btn--perigo' : 'btn btn--fantasma'}
                    onClick={() => handleAlternarStatus(usuario)}
                  >
                    {usuario.ativo ? 'Desativar' : 'Reativar'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
