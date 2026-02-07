import type { CheckResult, CheckError } from './types'

/**
 * Client-side rule-based reference format checker.
 * Works as a fallback when the AI API is unavailable.
 * Checks common formatting rules against known citation styles.
 */

interface FormatRules {
  authorPattern?: RegExp
  yearPattern?: RegExp
  titlePattern?: RegExp
  journalPattern?: RegExp
  doiPattern?: RegExp
  punctuationChecks?: Array<{
    pattern: RegExp
    message: string
    type: CheckError['type']
  }>
  requiredParts?: Array<{
    name: string
    pattern: RegExp
    message: string
  }>
}

const commonChecks: Array<{
  pattern: RegExp
  message: string
  type: CheckError['type']
  field: string
}> = [
  {
    pattern: /\.\./,
    message: 'Double period found - likely a punctuation error',
    type: 'punctuation',
    field: 'punctuation',
  },
  {
    pattern: /,,/,
    message: 'Double comma found',
    type: 'punctuation',
    field: 'punctuation',
  },
  {
    pattern: /\s{2,}/,
    message: 'Multiple consecutive spaces detected',
    type: 'format',
    field: 'spacing',
  },
  {
    pattern: /^\s+/,
    message: 'Leading whitespace detected',
    type: 'format',
    field: 'spacing',
  },
  {
    pattern: /\s+$/,
    message: 'Trailing whitespace detected',
    type: 'format',
    field: 'spacing',
  },
]

function detectRefType(ref: string): string {
  const lower = ref.toLowerCase()
  if (/\[j\]/i.test(ref)) return 'Journal Article'
  if (/\[m\]/i.test(ref)) return 'Book'
  if (/\[c\]/i.test(ref)) return 'Conference'
  if (/\[d\]/i.test(ref)) return 'Thesis'
  if (/\[eb\/ol\]/i.test(ref) || /https?:\/\//.test(ref) && !(/doi\.org/.test(lower))) return 'Webpage'
  if (/proceedings|conference|workshop|symposium/i.test(ref)) return 'Conference'
  if (/thesis|dissertation/i.test(ref)) return 'Thesis'
  if (/\bbook\b|publisher|press|edition/i.test(ref)) return 'Book'
  if (/doi\.org|vol\.|volume|issue|pp?\.\s*\d/i.test(ref)) return 'Journal Article'
  return 'Journal Article'
}

function checkAPAFormat(ref: string): CheckError[] {
  const errors: CheckError[] = []

  // Author format: Last, F. F., & Last, F. F.
  if (!/^[A-Z][a-zA-Zà-ÿ'-]+,\s[A-Z]\./.test(ref)) {
    errors.push({
      field: 'author',
      type: 'format',
      message: 'APA: Author should start with "LastName, F. M."',
      suggestion: 'Use format: Author, A. A., & Author, B. B.',
    })
  }

  // Year in parentheses
  if (!/\(\d{4}[a-z]?\)/.test(ref)) {
    errors.push({
      field: 'year',
      type: 'format',
      message: 'APA: Year should be in parentheses, e.g., (2020)',
      suggestion: 'Place year in parentheses after authors',
    })
  }

  // Title - sentence case (first word capitalized, rest lowercase except proper nouns)
  const titleMatch = ref.match(/\)\.\s+(.+?)[\.\?]/)
  if (titleMatch) {
    const title = titleMatch[1]
    const words = title.split(/\s+/).slice(1) // skip first word
    const suspectTitleCase = words.filter(
      (w) => /^[A-Z][a-z]/.test(w) && !/^(I|A|The)$/.test(w)
    )
    if (suspectTitleCase.length > words.length * 0.5 && words.length > 3) {
      errors.push({
        field: 'title',
        type: 'capitalization',
        message: 'APA: Article title should use sentence case',
        suggestion: 'Only capitalize the first word and proper nouns',
      })
    }
  }

  // Italic journal name check (can't verify in plain text, but check for journal)
  if (!/,\s*\d+\s*\(?\d*\)?\s*,/.test(ref) && !/\d+,\s*\d+[-–]\d+/.test(ref)) {
    // no volume/pages pattern found
    errors.push({
      field: 'journal/volume',
      type: 'format',
      message: 'APA: Expected "Journal Name, volume(issue), pages" pattern',
      suggestion: 'Include journal name, volume, issue, and page numbers',
    })
  }

  // DOI format
  if (/doi/i.test(ref) && !/https?:\/\/doi\.org\//.test(ref)) {
    errors.push({
      field: 'doi',
      type: 'doi',
      message: 'APA 7: DOI should use https://doi.org/xxx format',
      suggestion: 'Use https://doi.org/10.xxxx/xxxxx format',
    })
  }

  return errors
}

function checkIEEEFormat(ref: string): CheckError[] {
  const errors: CheckError[] = []

  // Author format: F. M. Last
  if (!/^[A-Z]\.\s[A-Z]?\.?\s?[A-Z][a-zA-Z'-]+/.test(ref) &&
      !/^[A-Z]\.\s[A-Z][a-zA-Z'-]+/.test(ref)) {
    errors.push({
      field: 'author',
      type: 'format',
      message: 'IEEE: Author should use "F. M. LastName" format',
      suggestion: 'Use format: A. A. Author and B. B. Author',
    })
  }

  // Title in quotes
  if (!/".+"/.test(ref) && !/\u201c.+\u201d/.test(ref)) {
    errors.push({
      field: 'title',
      type: 'format',
      message: 'IEEE: Article title should be in quotation marks',
      suggestion: 'Enclose the title in double quotes',
    })
  }

  // vol., no., pp. format
  if (!/vol\.\s*\d+/i.test(ref)) {
    errors.push({
      field: 'volume',
      type: 'abbreviation',
      message: 'IEEE: Volume should use "vol." abbreviation',
      suggestion: 'Use "vol. X" format',
    })
  }

  if (!/no\.\s*\d+/i.test(ref) && /\d+\(\d+\)/.test(ref)) {
    errors.push({
      field: 'issue',
      type: 'abbreviation',
      message: 'IEEE: Issue should use "no." abbreviation, not parentheses',
      suggestion: 'Use "no. X" instead of "(X)"',
    })
  }

  if (!/pp\.\s*\d+/i.test(ref)) {
    errors.push({
      field: 'pages',
      type: 'abbreviation',
      message: 'IEEE: Pages should use "pp." abbreviation',
      suggestion: 'Use "pp. X-X" format',
    })
  }

  return errors
}

function checkNatureFormat(ref: string): CheckError[] {
  const errors: CheckError[] = []

  // Author format: Last, F. M. & Last, F. M.
  if (!/^[A-Z][a-zA-Zà-ÿ'-]+,\s[A-Z]\./.test(ref)) {
    errors.push({
      field: 'author',
      type: 'format',
      message: 'Nature: Author should use "Last, F. M." format',
      suggestion: 'Use format: Author, A. A. & Author, B. B.',
    })
  }

  // No parentheses around year, year at end: (year).
  if (/\(\d{4}\)/.test(ref)) {
    errors.push({
      field: 'year',
      type: 'format',
      message: 'Nature: Year should not be in parentheses, should appear at end as "(year)." after pages',
      suggestion: 'Place year at the end: pages (year).',
    })
  }

  // Volume in bold (can't check in plain text), abbreviated journal
  if (!/\b\d+,\s*\d+[-–]\d+\b/.test(ref) && !/\b\d+,\s*\d+\b/.test(ref)) {
    errors.push({
      field: 'volume/pages',
      type: 'format',
      message: 'Nature: Expected "volume, pages" pattern',
      suggestion: 'Use format: Abbr. J. Name volume, pages (year).',
    })
  }

  return errors
}

function checkVancouverFormat(ref: string): CheckError[] {
  const errors: CheckError[] = []

  // Author: LastAA, LastBB
  if (!/^[A-Z][a-zA-Zà-ÿ'-]+\s[A-Z]{1,3}[\s,]/.test(ref)) {
    errors.push({
      field: 'author',
      type: 'format',
      message: 'Vancouver: Author should use "LastName AB" format (no periods in initials)',
      suggestion: 'Use format: Smith JD, Johnson MR',
    })
  }

  // Abbreviated journal + year;volume(issue):pages
  if (!/\d{4}\s*;\s*\d+/.test(ref)) {
    errors.push({
      field: 'year/volume',
      type: 'format',
      message: 'Vancouver: Expected "Year;Volume(Issue):Pages" pattern',
      suggestion: 'Use format: J Abbr. 2020;149(3):234-251.',
    })
  }

  return errors
}

function checkGBTFormat(ref: string): CheckError[] {
  const errors: CheckError[] = []

  // Type identifier [J], [M], etc.
  if (!/\[[A-Z](?:\/[A-Z]+)?\]/.test(ref)) {
    errors.push({
      field: 'type-identifier',
      type: 'format',
      message: 'GB/T 7714: Missing document type identifier [J], [M], [C], etc.',
      suggestion: 'Add [J] for journal, [M] for book, [C] for conference, etc.',
    })
  }

  // Author uppercase
  if (!/^[A-Z\s]+\b/.test(ref) && !/^[\u4e00-\u9fff]/.test(ref)) {
    errors.push({
      field: 'author',
      type: 'capitalization',
      message: 'GB/T 7714: Author surnames should be in UPPERCASE',
      suggestion: 'Capitalize author surnames: SMITH J D',
    })
  }

  // Year, Volume(Issue): Pages
  if (!/\d{4}\s*,\s*\d+\s*\(\d+\)\s*:\s*\d+/.test(ref) && !/\d{4}\s*,\s*\d+\s*:\s*\d+/.test(ref)) {
    errors.push({
      field: 'volume/pages',
      type: 'format',
      message: 'GB/T 7714: Expected "Year, Volume(Issue): Pages" pattern',
      suggestion: 'Use format: 2020, 149(3): 234-251.',
    })
  }

  return errors
}

function checkHarvardFormat(ref: string): CheckError[] {
  const errors: CheckError[] = []

  // Year in parentheses after author
  if (!/\(\d{4}[a-z]?\)/.test(ref)) {
    errors.push({
      field: 'year',
      type: 'format',
      message: 'Harvard: Year should be in parentheses',
      suggestion: 'Place year in parentheses after author names',
    })
  }

  // Title in single quotes for articles
  if (/journal|vol\.|pp\./i.test(ref) && !/'[^']+'/.test(ref) && !/\u2018[^\u2019]+\u2019/.test(ref)) {
    errors.push({
      field: 'title',
      type: 'format',
      message: 'Harvard: Article title should be in single quotes',
      suggestion: "Enclose article title in single quotes: 'Title of article'",
    })
  }

  // pp. for pages
  if (/\d+[-–]\d+/.test(ref) && !/pp\.\s*\d+/i.test(ref)) {
    errors.push({
      field: 'pages',
      type: 'abbreviation',
      message: 'Harvard: Pages should use "pp." prefix',
      suggestion: 'Use "pp. 234-251" format',
    })
  }

  return errors
}

function checkACSFormat(ref: string): CheckError[] {
  const errors: CheckError[] = []

  // Author format: Last, F. M.;
  if (!/^[A-Z][a-zA-Zà-ÿ'-]+,\s[A-Z]\.\s?[A-Z]?\.?/.test(ref)) {
    errors.push({
      field: 'author',
      type: 'format',
      message: 'ACS: Author should use "Last, F. M." format',
      suggestion: 'Use format: Author, A. A.; Author, B. B.',
    })
  }

  // Semicolon between authors
  if (/,\s[A-Z]\.\s[A-Z]?\.\s*,/.test(ref) && !/;\s/.test(ref)) {
    errors.push({
      field: 'author',
      type: 'punctuation',
      message: 'ACS: Authors should be separated by semicolons',
      suggestion: 'Use semicolons between authors: Author, A. A.; Author, B. B.',
    })
  }

  // Year, volume (issue), pages
  if (!/\d{4}\s*,\s*\d+\s*\(\d+\)\s*,\s*\d+/.test(ref) && !/\d{4}\s*,\s*\d+\s*,\s*\d+/.test(ref)) {
    errors.push({
      field: 'volume/pages',
      type: 'format',
      message: 'ACS: Expected "Year, Volume (Issue), Pages" pattern',
      suggestion: 'Use format: 2020, 149 (3), 234-251.',
    })
  }

  return errors
}

function getFormatChecker(
  formatId: string
): (ref: string) => CheckError[] {
  const id = formatId.toLowerCase()

  if (id.includes('apa')) return checkAPAFormat
  if (id.includes('ieee')) return checkIEEEFormat
  if (id.includes('nature') || id.includes('science') || id.includes('pnas')) return checkNatureFormat
  if (id.includes('vancouver') || id.includes('lancet') || id.includes('nejm') || id.includes('bmj') || id.includes('jama') || id.includes('plos')) return checkVancouverFormat
  if (id.includes('gb') || id.includes('chinese')) return checkGBTFormat
  if (id.includes('harvard') || id.includes('elsevier-harvard')) return checkHarvardFormat
  if (id.includes('acs') || id.includes('rsc') || id.includes('angewandte')) return checkACSFormat
  if (id.includes('chicago')) return checkAPAFormat // Close enough structurally
  if (id.includes('mla')) return checkHarvardFormat

  // Default: run common checks only
  return () => []
}

export function localCheck(
  referencesText: string,
  formatId: string,
  formatName: string
): CheckResult[] {
  const lines = referencesText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  const formatChecker = getFormatChecker(formatId)

  return lines.map((line, idx) => {
    const errors: CheckError[] = []

    // Run common checks
    for (const check of commonChecks) {
      if (check.pattern.test(line)) {
        errors.push({
          field: check.field,
          type: check.type,
          message: check.message,
          suggestion: `Fix the ${check.field} issue in reference #${idx + 1}`,
        })
      }
    }

    // Check if reference ends with a period
    if (!/[.\?\!]$/.test(line) && !/\d$/.test(line)) {
      errors.push({
        field: 'ending',
        type: 'punctuation',
        message: 'Reference should end with a period',
        suggestion: 'Add a period at the end of the reference',
      })
    }

    // Check for year presence
    if (!/\b(19|20)\d{2}\b/.test(line)) {
      errors.push({
        field: 'year',
        type: 'missing',
        message: 'No publication year found',
        suggestion: 'Include the publication year',
      })
    }

    // Run format-specific checks
    const formatErrors = formatChecker(line)
    errors.push(...formatErrors)

    const refType = detectRefType(line)
    const status: CheckResult['status'] =
      errors.length === 0 ? 'pass' : errors.some((e) => e.type === 'missing' || e.type === 'format') ? 'error' : 'warning'

    // Generate basic corrected text (trim whitespace, fix double punctuation)
    let corrected = line
      .replace(/\s{2,}/g, ' ')
      .replace(/\.\./g, '.')
      .replace(/,,/g, ',')
      .trim()

    return {
      index: idx + 1,
      original: line,
      refType,
      status,
      errors,
      corrected,
    }
  })
}
