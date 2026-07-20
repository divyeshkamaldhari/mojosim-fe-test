export interface TermsClause {
  readonly ref: string
  readonly body: string
}

export interface TermsSection {
  readonly heading: string
  readonly clauses: readonly TermsClause[]
}
