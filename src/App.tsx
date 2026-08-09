import { useState } from 'react';
import UsuariosPage from './components/usuarios/UsuariosPage';
import ItensPage from './components/itens/ItensPage';
import EmprestimosPage from './components/emprestimos/EmprestimosPage';
import './App.css';

type Aba = 'emprestimos' | 'itens' | 'usuarios';

const ABAS: { id: Aba; rotulo: string; numero: string }[] = [
  { id: 'emprestimos', rotulo: 'Empréstimos', numero: '01' },
  { id: 'itens', rotulo: 'Acervo', numero: '02' },
  { id: 'usuarios', rotulo: 'Usuários', numero: '03' },
];

export default function App() {
  const [abaAtiva, setAbaAtiva] = useState<Aba>('emprestimos');

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__marca">
          <span className="app-header__selo">Biblioteca</span>
          <h1>Acervo</h1>
          <p>Sistema de cadastro, empréstimos e devoluções</p>
        </div>
        <nav className="app-nav">
          {ABAS.map((aba) => (
            <button
              key={aba.id}
              className={`app-nav__item ${abaAtiva === aba.id ? 'app-nav__item--ativo' : ''}`}
              onClick={() => setAbaAtiva(aba.id)}
            >
              <span className="app-nav__numero">{aba.numero}</span>
              {aba.rotulo}
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        {abaAtiva === 'emprestimos' && <EmprestimosPage />}
        {abaAtiva === 'itens' && <ItensPage />}
        {abaAtiva === 'usuarios' && <UsuariosPage />}
      </main>

      <footer className="app-footer">
        <span>Projeto de portfólio — POO, camadas de domínio, serviço e persistência em TypeScript/React</span>
      </footer>
    </div>
  );
}
