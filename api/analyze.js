// api/analyze.js
// Serverless function no Vercel — a chave da Anthropic fica segura aqui

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: 'query é obrigatório' });

    const SYSTEM_PROMPT = `Você é especialista sênior em Google Business Profile e SEO Local. Analise EXATAMENTE o negócio abaixo.

NEGÓCIO: "${query}"

REGRAS:
1. Analise SOMENTE "${query}". Use nome, cidade e segmento EXATOS do input.
2. JSON válido APENAS. Zero texto fora do JSON.
3. Sem aspas duplas dentro de strings — use aspas simples.
4. Sem quebras de linha dentro de strings.
5. fix_content ESPECÍFICO para "${query}".

{"business_name":"nome do negócio","category":"categoria","location":"Cidade, UF","overall_score":35-65,"issues_critical":0,"issues_warning":0,"issues_ok":0,"pillars":[{"name":"string","icon":"emoji","score":0-100,"items":[{"status":"ok|warn|error","title":"título","description":"problema até 12 palavras","action":"o que fazer","fix_content":"texto pronto específico para copiar (vazio se ok)","priority":"alta|media|baixa"}]}],"action_plan":[{"week":"Semana 1|Semana 2|Mensal","title":"título","description":"descrição","tasks":["passo 1","passo 2","passo 3"]}],"highlight_insight":"insight específico para esse negócio","quick_wins":["ação rápida 1","ação rápida 2","ação rápida 3"]}

5 pilares (5 itens cada): "Informações Básicas"📋 "Fotos e Mídia"📸 "Conteúdo e Descrição"✍️ "Reviews e Reputação"⭐ "Engajamento e IA"🤖
Action plan: 6 itens (2x Semana 1, 2x Semana 2, 2x Mensal)`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 8000,
        messages: [{ role: 'user', content: `Analise este perfil: "${query}"` }],
        system: SYSTEM_PROMPT
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Erro na API Anthropic');
    }

    const data = await response.json();
    let raw = data.content.map(b => b.text || '').join('');
    raw = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const fi = raw.indexOf('{'), li = raw.lastIndexOf('}');
    if (fi === -1 || li === -1) throw new Error('Resposta inválida da IA');

    let report;
    try {
      report = JSON.parse(raw.substring(fi, li + 1));
    } catch (e1) {
      const sanitized = raw.substring(fi, li + 1)
        .replace(/([^\\])\n/g, '$1 ')
        .replace(/\t/g, ' ');
      report = JSON.parse(sanitized);
    }

    if (!report.pillars || !report.business_name) {
      throw new Error('Relatório incompleto');
    }

    return res.status(200).json({ report });

  } catch (err) {
    console.error('Analyze error:', err.message);
    return res.status(500).json({ error: err.message || 'Erro interno. Tente novamente.' });
  }
}
