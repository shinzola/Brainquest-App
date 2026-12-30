import Header from '../components/Header.jsx'
import { RESPONSAVEL } from '../data/responsavel.js'

const SECOES = [
  {
    titulo: 'O que é esta página',
    itens: [
      'Uma demonstração, para portfólio, de um projeto de TCC sobre ensino de lógica de programação. Não é um serviço em operação: não há cadastro, login, venda ou publicidade.',
      'Pessoas, salas, notas e posições no ranking são fictícias. O diagnóstico de desempenho é um cálculo automático sobre esses dados.',
    ],
  },
  {
    titulo: 'Dados pessoais',
    itens: [
      'O que você digita (respostas, código, nome no perfil) fica só na memória desta aba. Não é enviado a um servidor e some ao recarregar a página. Prefira não digitar dados pessoais.',
      'O navegador guarda, até você fechar a aba, uma marca técnica que indica se a prática de cada trilha já foi aberta. Não usamos cookies, analytics nem rastreadores.',
      'O código Python e JavaScript é executado no seu próprio navegador, isolado da página.',
      'O site é hospedado na Vercel, que, para entregar as páginas, recebe dados técnicos do acesso, como o endereço IP, e pode tratá-los fora do Brasil.',
      'Para dúvidas ou pedidos sobre seus dados (acesso, correção, exclusão e demais direitos da LGPD), escreva para o contato abaixo.',
    ],
  },
  {
    titulo: 'Código aberto',
    itens: [
      'O BrainQuest usa a licença MIT. Entre os componentes de terceiros estão React, Vite, Tailwind CSS, Recharts, Axios e Monaco Editor (MIT), Pyodide (MPL 2.0), Python (PSF) e a fonte Press Start 2P (SIL OFL 1.1).',
    ],
  },
]

export default function AvisoDemo() {
  return (
    <div className="bg-pixel-decor min-h-screen">
      <Header />
      <main className="relative z-10 mx-auto max-w-3xl px-4 py-8">
        <h1 className="pixel-font text-base leading-relaxed text-neon-cyan light:text-cyan-800">AVISO LEGAL E PRIVACIDADE</h1>
        <p className="mt-3 text-xs text-slate-300 light:text-slate-700">Atualizado em 30/12/2026.</p>
        {SECOES.map((s) => (
          <section key={s.titulo} className="mt-6 border-4 border-slate-600 bg-panel p-6 light:border-slate-300 light:bg-slate-200">
            <h2 className="text-base font-bold text-white light:text-slate-900">{s.titulo}</h2>
            {s.itens.map((t) => (
              <p key={t} className="mt-3 text-sm leading-relaxed text-slate-200 light:text-slate-800">{t}</p>
            ))}
          </section>
        ))}
        <section className="mt-6 border-4 border-slate-600 bg-panel p-6 text-sm leading-relaxed text-slate-200 light:border-slate-300 light:bg-slate-200 light:text-slate-800">
          <h2 className="mb-3 text-base font-bold text-white light:text-slate-900">Responsável e contato</h2>
          <p>{RESPONSAVEL.nome}</p>
          <p>
            E-mail: <a className="underline" href={`mailto:${RESPONSAVEL.email}`}>{RESPONSAVEL.email}</a>
          </p>
          <p>CNPJ: {RESPONSAVEL.cnpj}</p>
          <p>Endereço: {RESPONSAVEL.endereco}</p>
        </section>
      </main>
    </div>
  )
}
