export interface Reference {
  id: string
  original: string
  index: number
}

export interface JournalFormat {
  id: string
  name: string
  publisher: string
  category: string
  description: string
  example: string
}

export interface CheckError {
  field: string
  type:
    | 'missing'
    | 'format'
    | 'order'
    | 'punctuation'
    | 'style'
    | 'abbreviation'
    | 'capitalization'
    | 'italic'
    | 'doi'
  message: string
  suggestion: string
}

export interface CheckResult {
  index: number
  original: string
  refType: string
  status: 'pass' | 'warning' | 'error'
  errors: CheckError[]
  corrected: string
}

export interface CompletionField {
  field: string
  value: string
}

export interface CompletionResult {
  index: number
  original: string
  completed: string
  addedFields: CompletionField[]
}

export type InputMode = 'paste' | 'upload' | 'bibtex'
export type ResultTab = 'errors' | 'corrected' | 'complete'
