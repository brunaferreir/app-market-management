

# 🛒 Market Management – Frontend

Frontend do sistema **Market Management**, uma aplicação web para gerenciamento de produtos, vendas e controle de estoque, desenvolvida para consumir uma **API REST segura com JWT**.

Este projeto foi pensado com foco em **boas práticas de frontend moderno**, arquitetura limpa e integração real com backend.

---

## ✨ Funcionalidades

* 🔐 Autenticação com JWT
* 👤 Identificação do vendedor logado
* 📦 Listagem e controle de produtos
* 🛒 Registro de vendas com múltiplos itens
* 📊 Dashboard com métricas:

  * Total de produtos
  * Total de vendas
  * Receita acumulada
* 🔄 Atualização automática após vendas
* 🚪 Proteção de rotas (usuário autenticado)
* 📱 Interface responsiva e moderna

---

## 🧱 Tecnologias Utilizadas

* **React + TypeScript**
* **Vite**
* **React Router DOM**
* **TanStack React Query**
* **Axios**
* **Tailwind CSS**
* **ShadCN UI**
* **Lucide Icons**
* **Date-fns**
* **Sonner (toast notifications)**

---

## 📂 Estrutura do Projeto

```bash
src/
├── api/                # Configuração do Axios e chamadas da API
│   └── client.ts
├── components/         # Componentes reutilizáveis
├── context/            # AuthContext (JWT, login, logout)
├── pages/              # Páginas (Login, Dashboard, Products, Sales)
├── routes/             # Rotas protegidas
├── styles/             # Estilos globais
├── App.tsx
└── main.tsx
```

---

## 🔗 Integração com o Backend


Este frontend consome a API REST do projeto:

➡️ **Market Management – Backend**

🔗 https://github.com/brunaferreir/market-management.git


### Endpoints utilizados:

* `POST /api/auth/login`
* `GET /api/auth/me`
* `GET /api/products`
* `POST /api/products`
* `GET /api/sales`
* `POST /api/sales`

A autenticação é feita via **JWT**, armazenado no `localStorage` e injetado automaticamente nos headers através de **Axios Interceptors**.

---

## 🔐 Autenticação & Segurança

* Token JWT armazenado no `localStorage`
* Interceptor Axios adiciona:

  ```http
  Authorization: Bearer <token>
  ```
* Redirecionamento automático para `/login` em caso de:

  * Token inválido
  * Token expirado
  * Erros 401 / 422

---

## ▶️ Como Executar o Projeto

### Pré-requisitos

* Node.js 18+
* Backend rodando localmente (porta padrão `5000`)

### Passos

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/market-management-frontend.git

# Acesse a pasta
cd market-management-frontend

# Instale as dependências
npm install

# Execute o projeto
npm run dev
```

A aplicação estará disponível em:

```
http://localhost:5173
```

*(ou outra porta exibida pelo Vite)*

---

## ⚙️ Configuração da API

No arquivo:

```bash
src/api/client.ts
```

Configure a URL do backend:

```ts
const API_BASE_URL = "http://localhost:5000";
```

---

## 🧪 Tratamento de Erros

* Erros de API tratados com feedback visual (toast)
* Estados de loading com skeletons
* Prevenção de crashes com validação de dados (`Array.isArray`)
* Tela nunca quebra mesmo com respostas inesperadas da API

---

## 🚀 Boas Práticas Aplicadas

* Componentização
* Separação de responsabilidades
* Tipagem forte com TypeScript
* Padronização de chamadas HTTP
* Revalidação automática de dados (React Query)
* Código pronto para escalar

---

## 📌 Próximas Evoluções

* 📈 Gráficos de vendas
* 🧾 Detalhamento de vendas
* 👥 Múltiplos perfis de usuário
* 🌐 Deploy (Vercel / Netlify)
* 🧪 Testes automatizados

---

## 👩‍💻 Autora

**Bruna Ferreira**
Estudante de Análise e Desenvolvimento de Sistemas
Foco em Backend e Full Stack


---

