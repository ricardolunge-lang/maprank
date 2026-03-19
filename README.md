# MapRank — Deploy no Vercel

## Estrutura
```
maprank-vercel/
├── public/
│   └── index.html       ← Frontend do app
├── api/
│   └── analyze.js       ← Backend serverless (chave segura aqui)
├── vercel.json
└── package.json
```

## Como publicar (5 minutos)

### 1. Criar repositório no GitHub
1. Acesse github.com e crie conta (se não tiver)
2. Clique em "New repository" → nome: `maprank`
3. Clique em "uploading an existing file"
4. Arraste TODOS os arquivos desta pasta mantendo a estrutura de pastas
5. Clique "Commit changes"

### 2. Deploy no Vercel
1. Acesse vercel.com → faça login com GitHub
2. Clique "Add New Project"
3. Selecione o repositório `maprank`
4. Em "Environment Variables" adicione:
   - Nome: `ANTHROPIC_API_KEY`
   - Valor: `sk-ant-...` (sua chave da Anthropic)
5. Clique "Deploy"

### 3. Pronto!
Seu app vai estar em: `https://maprank-xxx.vercel.app`

## Obter chave da Anthropic
1. Acesse console.anthropic.com
2. Vá em "API Keys" → "Create Key"
3. Copie a chave (começa com sk-ant-)

## Atualizar o app
Sempre que precisar atualizar, basta substituir os arquivos no GitHub
que o Vercel faz o deploy automático em segundos.
