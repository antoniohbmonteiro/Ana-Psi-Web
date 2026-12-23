import type { Metadata } from 'next';
import Link from 'next/link';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Privacidade',
  description: 'Quais dados este site registra, para que servem e como falar sobre eles.',
  alternates: { canonical: '/privacidade/' },
};

export default function PrivacyPage() {
  return (
    <main className={styles.page}>
      <Link href="/" className={styles.back}>
        ← Voltar para o site
      </Link>

      <h1>Privacidade</h1>

      <p>
        Este site é de Ana Paula Boaventura de Moura, psicóloga, CRP 04/84622. Aqui não há cadastro
        nem formulário, e você pode ler tudo sem se identificar.
      </p>

      <h2>O que o site registra</h2>
      <p>
        Quando você clica em um botão do WhatsApp, o site registra esse clique no Google Analytics.
        O registro inclui em qual parte da página o botão estava, dados técnicos do aparelho e do
        navegador, localização aproximada e, se for o caso, o anúncio que trouxe você. Para isso, o
        Google Analytics usa cookies.
      </p>
      <p>
        O site não envia ao Google seu nome, seu telefone nem o que você escreve no WhatsApp. O
        registro serve para saber quantas pessoas entram em contato pelo site e pelos anúncios.
      </p>
      <p>
        O site fica hospedado no Google Firebase, que pode guardar registros técnicos de acesso, como
        o endereço IP. Saiba mais na{' '}
        <a href="https://policies.google.com/privacy?hl=pt-BR" target="_blank" rel="noreferrer">
          política de privacidade do Google
        </a>
        .
      </p>

      <h2>Conversas e atendimento</h2>
      <p>
        A conversa pelo WhatsApp acontece fora deste site e segue também a política do próprio
        WhatsApp. O que é tratado em atendimento é protegido pelo sigilo profissional, conforme o
        Código de Ética Profissional do Psicólogo.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Você pode perguntar quais dados existem sobre você e pedir correção ou exclusão, nos termos
        da Lei Geral de Proteção de Dados. Escreva para{' '}
        <a href="mailto:anapaulaboaventura.psi@gmail.com">anapaulaboaventura.psi@gmail.com</a>. Se
        preferir não ser registrada, você pode bloquear os cookies no seu navegador.
      </p>

      <p className={styles.updated}>Atualizado em dezembro de 2026.</p>
    </main>
  );
}
