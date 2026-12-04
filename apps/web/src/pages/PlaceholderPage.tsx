type PlaceholderPageProps = {
  title: string
  description?: string
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <section className="page-placeholder">
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
    </section>
  )
}