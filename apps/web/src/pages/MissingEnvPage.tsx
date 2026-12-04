import { getMissingFirebaseEnvKeys } from '@/lib/firebase/env'

export function MissingEnvPage() {
  const missing = getMissingFirebaseEnvKeys()

  return (
    <div className="page-missing-env">
      <h1>Firebase não configurado</h1>
      <p>
        Preencha o arquivo <code>.env</code> na raiz do repositório com as variáveis do SDK Web do
        Firebase Console.
      </p>
      <ul>
        {missing.map((key) => (
          <li key={key}>
            <code>{key}</code>
          </li>
        ))}
      </ul>
      <p className="page-missing-env__hint">
        Modelo em <code>.env.example</code>. Depois de salvar, reinicie <code>npm run dev</code> em{' '}
        <code>apps/web</code>.
      </p>
    </div>
  )
}