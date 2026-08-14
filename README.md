## Sobre o projeto

Sistema de gestão de biblioteca desenvolvido em **React + TypeScript**, com foco em aplicar Programação Orientada a Objetos e arquitetura em camadas de forma consistente — não apenas na superfície, mas em decisões estruturais do projeto.

Abra em https://sistema-bibliotecario-eta.vercel.app/

O domínio modela dois eixos de variação através de herança e polimorfismo:

- **`Usuario`** (abstrata) → `Aluno` e `Professor`, cada um implementando suas próprias regras de prazo de empréstimo, limite de itens simultâneos e cálculo de multa por atraso.
- **`ItemAcervo`** (abstrata) → `Livro` e `Revista`, com prazos padrão de empréstimo distintos por tipo.

Essas hierarquias permitem que a camada de regras de negócio (`EmprestimoService`) opere de forma inteiramente polimórfica: nenhuma lógica condicional verifica o tipo concreto do usuário ou do item — o comportamento correto é resolvido em tempo de execução através dos métodos abstratos.

### Arquitetura

O projeto segue separação estrita de responsabilidades em quatro camadas, com dependência unidirecional (`components → services → repository → domain`):

- **`domain/`** — entidades com encapsulamento real (campos privados, invariantes protegidas por métodos), livres de qualquer dependência externa.
- **`repository/`** — persistência abstraída por uma classe genérica (`LocalStorageRepository<T, TJson>`), permitindo trocar o mecanismo de armazenamento (ex: para uma API REST) sem impactar as camadas superiores.
- **`services/`** — regras de negócio isoladas da interface: validação de limites de empréstimo, bloqueio por atraso, cálculo de multa. Testáveis independentemente de qualquer renderização.
- **`components/`** — camada de apresentação em React, que consome exclusivamente os serviços já compostos em `container.ts` (composition root), sem acesso direto a persistência ou regras de negócio.

### Stack

React 18 · TypeScript (strict mode) · Vite · Persistência via localStorage

### Destaques técnicos

- Modelagem de domínio rica, com estado protegido e comportamento encapsulado (não apenas DTOs com getters/setters públicos)
- Reconstrução polimórfica de objetos a partir de dados serializados (`fromJSON` por subtipo, resolvido dinamicamente no repositório)
- Regras de negócio centralizadas e isoladas de qualquer framework de UI
- Zero acoplamento entre a camada de apresentação e o mecanismo de persistência
