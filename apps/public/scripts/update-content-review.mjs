// Atualiza no Firestore os textos revisados da página do site.
//
//   npm run content:review          mostra o que mudaria, sem gravar
//   npm run content:review:apply    guarda uma cópia do texto atual e grava
//
// Para voltar aos textos anteriores, dentro de apps/public:
//   node ./scripts/update-content-review.mjs --restore .content-backup/<arquivo>
//
// Lê e grava só o documento settings/site_public_landing.
// Usa a mesma service-account.json da raiz que o sync:snapshot já usa.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const LANDING_PATH = 'settings/site_public_landing';

const read = (source, path) => path.split('.').reduce((value, key) => value?.[key], source);

export function buildUpdates(landing) {
  const warnings = [];

  const swap = (text, from, to, label) => {
    if (typeof text === 'string' && text.includes(to)) return text;
    if (typeof text !== 'string' || !text.includes(from)) {
      warnings.push(`${label}: não achei "${from}", então não mexi.`);
      return text;
    }
    return text.replace(from, to);
  };

  // Troca campos inteiros, só se todos já existirem como texto.
  const replaceFields = (item, fields, label) => {
    const missing = Object.keys(fields).filter((field) => typeof item[field] !== 'string');
    if (missing.length) {
      warnings.push(`${label}: não achei o texto atual (${missing.join(', ')}), então não mexi.`);
      return item;
    }
    return { ...item, ...fields };
  };

  const editItem = (path, key, name, edit) => {
    const items = read(landing, path);
    if (!Array.isArray(items) || !items.some((item) => item?.[key] === name)) {
      warnings.push(`${path}: não achei o item "${name}", então não mexi.`);
      return undefined;
    }
    return items.map((item) => (item?.[key] === name ? edit(item) : item));
  };

  const updates = {
    'approach.principles': editItem('approach.principles', 'title', 'Autenticidade', (item) => ({
      ...item,
      description: swap(
        item.description,
        'sem a rigidez de uma especialista',
        'sem a rigidez de papéis',
        'Autenticidade'
      ),
    })),
    infoCards: editItem('infoCards', 'title', 'Sigilo', (item) =>
      replaceFields(
        item,
        { value: 'Profissional', detail: 'Conforme o Código de Ética' },
        'Sigilo'
      )
    ),
    'specialties.items': editItem('specialties.items', 'title', 'Relacionamentos', (item) =>
      replaceFields(
        item,
        { description: 'Um espaço para olhar para as suas relações.' },
        'Relacionamentos'
      )
    ),
    'faq.items': editItem('faq.items', 'question', 'As sessões online funcionam?', (item) =>
      replaceFields(
        item,
        {
          answer:
            'Sim. Você só precisa de um lugar reservado, boa conexão e, de preferência, fone de ouvido.',
        },
        'As sessões online funcionam?'
      )
    ),
  };

  if (typeof landing.finalCta?.description === 'string') {
    updates['finalCta.description'] =
      'Agendar sua primeira sessão é simples. Me chama no WhatsApp e a gente encontra um horário pra você.';
  } else {
    warnings.push('finalCta.description: não achei o texto atual, então não mexi.');
  }

  const changed = Object.fromEntries(
    Object.entries(updates).filter(
      ([path, value]) =>
        value !== undefined && JSON.stringify(read(landing, path)) !== JSON.stringify(value)
    )
  );

  return { landing: changed, warnings };
}

function printUpdates(source, updates) {
  const printChange = (label, before, after) => {
    console.log(`\n${label}`);
    console.log(`  antes:  ${before}`);
    console.log(`  depois: ${after}`);
  };

  for (const [path, value] of Object.entries(updates)) {
    const before = read(source, path);

    if (!Array.isArray(value)) {
      printChange(path, before, value);
      continue;
    }

    value.forEach((item, index) => {
      for (const field of Object.keys(item ?? {})) {
        if (JSON.stringify(item[field]) !== JSON.stringify(before[index][field])) {
          printChange(
            `${path} > ${item.title ?? item.question} > ${field}`,
            before[index][field],
            item[field]
          );
        }
      }
    });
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
  const landingRef = db.doc(LANDING_PATH);

  if (restoreIndex >= 0) {
    const file = args[restoreIndex + 1];
    if (!file) throw new Error('Diga qual arquivo restaurar.');
    const backup = JSON.parse(readFileSync(resolve(process.cwd(), file), 'utf-8'));
    if (!backup.landing) throw new Error('Este arquivo não é uma cópia válida.');
    await landingRef.set(backup.landing);
    console.log('✅ Textos anteriores restaurados.');
    return;
  }

  const landingDoc = await landingRef.get();
  if (!landingDoc.exists) {
    throw new Error('Não achei os textos do site no Firestore.');
  }

  const current = landingDoc.data();
  const updates = buildUpdates(current);

  printUpdates(current, updates.landing);
  updates.warnings.forEach((warning) => console.warn(`\n⚠️  ${warning}`));

  if (Object.keys(updates.landing).length === 0) {
    console.log(
      updates.warnings.length
        ? '\nNada a gravar. Veja os avisos acima.'
        : '\nNada a mudar: os textos já estão atualizados.'
    );
    return;
  }

  if (!apply) {
    console.log('\nNada foi gravado. Para gravar: npm run content:review:apply');
    return;
  }

  const backupDir = resolve(process.cwd(), '.content-backup');
  mkdirSync(backupDir, { recursive: true });
  const backupName = `revisao-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  writeFileSync(
    resolve(backupDir, backupName),
    `${JSON.stringify({ landing: current }, null, 2)}\n`,
    'utf-8'
  );

  await landingRef.update(updates.landing);

  console.log(`\n✅ Textos gravados. Cópia dos anteriores: .content-backup/${backupName}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`❌ ${error instanceof Error ? error.message : error}`);
    process.exit(1);
  });
}
