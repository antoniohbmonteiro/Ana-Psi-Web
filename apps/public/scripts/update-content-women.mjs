// Atualiza no Firestore os textos do site para o foco em mulheres.
//
//   npm run content:women          mostra o que mudaria, sem gravar
//   npm run content:women:apply    guarda uma cópia do texto atual e grava
//
// Para voltar aos textos anteriores, dentro de apps/public:
//   node ./scripts/update-content-women.mjs --restore .content-backup/<arquivo>
//
// Usa a mesma service-account.json da raiz que o sync:snapshot já usa.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const PROFILE_PATH = 'settings/site_public_profile';
const LANDING_PATH = 'settings/site_public_landing';

export function buildUpdates({ profile, landing }) {
  const warnings = [];

  const swap = (text, from, to, label) => {
    if (typeof text === 'string' && text.includes(to)) return text;
    if (typeof text !== 'string' || !text.includes(from)) {
      warnings.push(`${label}: não achei "${from}", então não mexi.`);
      return text;
    }
    return text.replace(from, to);
  };

  const profileUpdates = {
    whatsappMessage:
      'Olá, Ana! Vim pelo site e quero marcar uma primeira sessão. Quais horários você tem?',
  };

  const landingUpdates = {
    'hero.title': 'Psicoterapia online\npara mulheres',
    'hero.highlightWords': ['mulheres'],
    'hero.description':
      'Um espaço de escuta para você olhar para a sua experiência com mais clareza, por vídeo, de onde estiver.',
    'hero.checks': ['Atendimento particular', 'Todo o Brasil', 'Sessões de 50 minutos'],
    'about.body': swap(landing.about?.body, '**adultos**', '**mulheres adultas**', 'Sobre mim'),
    'approach.principles': (landing.approach?.principles ?? []).map((item) => {
      if (item.title === 'Aceitação') {
        return {
          ...item,
          description: swap(item.description, 'ser aceito por', 'ser aceita por', 'Aceitação'),
        };
      }
      if (item.title === 'Autonomia') {
        return {
          ...item,
          description: swap(
            item.description,
            'o verdadeiro protagonista',
            'a verdadeira protagonista',
            'Autonomia'
          ),
        };
      }
      return item;
    }),
    'faq.items': (landing.faq?.items ?? []).map((item) =>
      item.question === 'Qual o valor da sessão?'
        ? { ...item, answer: 'O valor é informado no primeiro contato, pelo WhatsApp.' }
        : item
    ),
    'finalCta.responseTimeText': 'Você fala direto comigo',
    'footer.locationLabel': 'Atendimento online para todo o Brasil',
  };

  if (!landing.faq?.items?.some((item) => item.question === 'Qual o valor da sessão?')) {
    warnings.push('FAQ: não achei a pergunta sobre o valor da sessão.');
  }

  const read = (source, path) => path.split('.').reduce((value, key) => value?.[key], source);
  const changed = (source, updates) =>
    Object.fromEntries(
      Object.entries(updates).filter(
        ([path, value]) =>
          value !== undefined && JSON.stringify(read(source, path)) !== JSON.stringify(value)
      )
    );

  return {
    profile: changed(profile, profileUpdates),
    landing: changed(landing, landingUpdates),
    warnings,
  };
}

function printUpdates(title, source, updates) {
  for (const [path, value] of Object.entries(updates)) {
    const before = path.split('.').reduce((current, key) => current?.[key], source);

    if (Array.isArray(value) && typeof value[0] === 'object') {
      value.forEach((item, index) => {
        if (JSON.stringify(item) !== JSON.stringify(before?.[index])) {
          console.log(`\n${title} > ${path} > ${item.title ?? item.question}`);
          console.log(`  antes:  ${before?.[index]?.description ?? before?.[index]?.answer}`);
          console.log(`  depois: ${item.description ?? item.answer}`);
        }
      });
      continue;
    }

    console.log(`\n${title} > ${path}`);
    console.log(`  antes:  ${JSON.stringify(before)}`);
    console.log(`  depois: ${JSON.stringify(value)}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const restoreIndex = args.indexOf('--restore');

  const credentialPath = ['../../service-account.json', 'service-account.json']
    .map((path) => resolve(process.cwd(), path))
    .find(existsSync);

  if (!credentialPath) {
    throw new Error('Não achei a service-account.json. Rode este comando na raiz do projeto.');
  }

  const { cert, initializeApp } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');

  const db = getFirestore(
    initializeApp({ credential: cert(JSON.parse(readFileSync(credentialPath, 'utf-8'))) })
  );
  const profileRef = db.doc(PROFILE_PATH);
  const landingRef = db.doc(LANDING_PATH);

  if (restoreIndex >= 0) {
    const file = args[restoreIndex + 1];
    if (!file) throw new Error('Diga qual arquivo restaurar.');
    const backup = JSON.parse(readFileSync(resolve(process.cwd(), file), 'utf-8'));
    if (!backup.profile || !backup.landing) throw new Error('Este arquivo não é uma cópia válida.');
    const batch = db.batch();
    batch.set(profileRef, backup.profile);
    batch.set(landingRef, backup.landing);
    await batch.commit();
    console.log('✅ Textos anteriores restaurados.');
    return;
  }

  const [profileDoc, landingDoc] = await Promise.all([profileRef.get(), landingRef.get()]);
  if (!profileDoc.exists || !landingDoc.exists) {
    throw new Error('Não achei os textos do site no Firestore.');
  }

  const current = { profile: profileDoc.data(), landing: landingDoc.data() };
  const updates = buildUpdates(current);

  printUpdates('Perfil', current.profile, updates.profile);
  printUpdates('Página', current.landing, updates.landing);
  updates.warnings.forEach((warning) => console.warn(`\n⚠️  ${warning}`));

  const total = Object.keys(updates.profile).length + Object.keys(updates.landing).length;
  if (total === 0) {
    console.log('\nNada a mudar: os textos já estão atualizados.');
    return;
  }

  if (!apply) {
    console.log('\nNada foi gravado. Para gravar: npm run content:women:apply');
    return;
  }

  const backupDir = resolve(process.cwd(), '.content-backup');
  mkdirSync(backupDir, { recursive: true });
  const backupName = `textos-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  writeFileSync(resolve(backupDir, backupName), `${JSON.stringify(current, null, 2)}\n`, 'utf-8');

  const batch = db.batch();
  if (Object.keys(updates.profile).length) batch.update(profileRef, updates.profile);
  if (Object.keys(updates.landing).length) batch.update(landingRef, updates.landing);
  await batch.commit();

  console.log(`\n✅ Textos gravados. Cópia dos anteriores: .content-backup/${backupName}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`❌ ${error instanceof Error ? error.message : error}`);
    process.exit(1);
  });
}
