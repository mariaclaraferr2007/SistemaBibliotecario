import { useState } from 'react';
import { itemAcervoService } from '../../services/container';
import { ItemAcervo } from '../../domain/ItemAcervo';
import { Livro } from '../../domain/Livro';
import { Revista } from '../../domain/Revista';
import '../ui/common.css';

function detalheEspecifico(item: ItemAcervo): string {
  if (item instanceof Livro) return `${item.numeroPaginas} páginas`;
  if (item instanceof Revista) return `Edição ${item.edicao}`;
  return '';
}

export default function ItensPage() {
  const [itens, setItens] = useState<ItemAcervo[]>(() => itemAcervoService.listarTodos());
  const [tipo, setTipo] = useState<'Livro' | 'Revista'>('Livro');
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [codigo, setCodigo] = useState('');
  const [complemento, setComplemento] = useState(''); // páginas ou edição
  const [erro, setErro] = useState<string | null>(null);

  function recarregar() {
    setItens(itemAcervoService.listarTodos());
  }

  function limparFormulario() {
    setTitulo('');
    setAutor('');
    setCodigo('');
    setComplemento('');
  }

  function handleCadastrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    try {
      if (tipo === 'Livro') {
        const paginas = Number(complemento);
        if (!paginas || paginas <= 0) throw new Error('Número de páginas inválido.');
        itemAcervoService.cadastrarLivro(titulo, autor, codigo, paginas);
      } else {
        if (!complemento.trim()) throw new Error('Informe a edição da revista.');
        itemAcervoService.cadastrarRevista(titulo, autor, codigo, complemento);
      }
      limparFormulario();
      recarregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao cadastrar item.');
    }
  }

  return (
    <div className="pagina">
      <section className="card">
        <div className="card__titulo">
          <h2>Novo item</h2>
        </div>

        {erro && <div className="erro">{erro}</div>}

        <form onSubmit={handleCadastrar}>
          <div className="form-campo">
            <label htmlFor="tipo-item">Tipo</label>
            <select
              id="tipo-item"
              value={tipo}
              onChange={(e) => {
                setTipo(e.target.value as 'Livro' | 'Revista');
                setComplemento('');
              }}
            >
              <option value="Livro">Livro</option>
              <option value="Revista">Revista</option>
            </select>
          </div>

          <div className="form-campo">
            <label htmlFor="titulo">Título</label>
            <input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
          </div>

          <div className="form-campo">
            <label htmlFor="autor">Autor</label>
            <input id="autor" value={autor} onChange={(e) => setAutor(e.target.value)} required />
          </div>

          <div className="form-linha">
            <div className="form-campo">
              <label htmlFor="codigo">{tipo === 'Livro' ? 'ISBN' : 'Código'}</label>
              <input id="codigo" value={codigo} onChange={(e) => setCodigo(e.target.value)} required />
            </div>
            <div className="form-campo">
              <label htmlFor="complemento">{tipo === 'Livro' ? 'Páginas' : 'Edição'}</label>
              <input
                id="complemento"
                type={tipo === 'Livro' ? 'number' : 'text'}
                value={complemento}
                onChange={(e) => setComplemento(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn--primario">
            Cadastrar {tipo === 'Livro' ? 'livro' : 'revista'}
          </button>
        </form>
      </section>

      <section className="card">
        <div className="card__titulo">
          <h2>Acervo</h2>
          <span className="card__contador">{itens.length} itens</span>
        </div>

        {itens.length === 0 ? (
          <p className="vazio">Nenhum item cadastrado ainda.</p>
        ) : (
          <div className="lista">
            {itens.map((item) => (
              <div key={item.id} className={`ficha ${!item.disponivel ? 'ficha--indisponivel' : ''}`}>
                <div className="ficha__topo">
                  <div>
                    <div className="ficha__titulo">{item.titulo}</div>
                    <div className="ficha__meta">
                      {item.autor} · {item.codigo} · {detalheEspecifico(item)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexDirection: 'column', alignItems: 'flex-end' }}>
                    <span className="badge badge--dourado">{item.getTipo()}</span>
                    <span className={`badge ${item.disponivel ? 'badge--verde' : 'badge--cinza'}`}>
                      {item.disponivel ? 'Disponível' : 'Emprestado'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
