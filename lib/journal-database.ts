import type { JournalFormat } from './types'

export const journalFormats: JournalFormat[] = [
  // General Academic Styles
  {
    id: 'apa7',
    name: 'APA 7th Edition',
    publisher: 'American Psychological Association',
    category: 'General',
    description:
      'Author, A. A., & Author, B. B. (Year). Title of article. Title of Periodical, volume(issue), page-page. https://doi.org/xxx',
    example:
      'Smith, J. D., & Johnson, M. R. (2020). The effects of cognitive load on memory retention. Journal of Experimental Psychology, 149(3), 234-251. https://doi.org/10.1037/xge0000712',
  },
  {
    id: 'mla9',
    name: 'MLA 9th Edition',
    publisher: 'Modern Language Association',
    category: 'General',
    description:
      'Author Last, First. "Title of Article." Title of Journal, vol. #, no. #, Year, pp. #-#.',
    example:
      'Smith, John D. "The Effects of Cognitive Load on Memory Retention." Journal of Experimental Psychology, vol. 149, no. 3, 2020, pp. 234-251.',
  },
  {
    id: 'chicago-ad',
    name: 'Chicago (Author-Date)',
    publisher: 'University of Chicago Press',
    category: 'General',
    description:
      'Author Last, First. Year. "Title." Journal Title volume (issue): pages. doi.',
    example:
      'Smith, John D. 2020. "The Effects of Cognitive Load on Memory Retention." Journal of Experimental Psychology 149 (3): 234-251. https://doi.org/10.1037/xge0000712.',
  },
  {
    id: 'chicago-nb',
    name: 'Chicago (Notes-Bibliography)',
    publisher: 'University of Chicago Press',
    category: 'General',
    description:
      'Author First Last, "Title," Journal Title volume, no. issue (Year): pages.',
    example:
      'John D. Smith, "The Effects of Cognitive Load on Memory Retention," Journal of Experimental Psychology 149, no. 3 (2020): 234-251.',
  },
  {
    id: 'harvard',
    name: 'Harvard',
    publisher: 'Various',
    category: 'General',
    description:
      "Author, A.A. and Author, B.B. (Year) 'Title of article', Title of Journal, volume(issue), pp. page-page.",
    example:
      "Smith, J.D. and Johnson, M.R. (2020) 'The effects of cognitive load on memory retention', Journal of Experimental Psychology, 149(3), pp. 234-251.",
  },
  {
    id: 'vancouver',
    name: 'Vancouver',
    publisher: 'ICMJE',
    category: 'Medical',
    description:
      'Author AA, Author BB. Title of article. Abbreviated Journal Title. Year;volume(issue):pages.',
    example:
      'Smith JD, Johnson MR. The effects of cognitive load on memory retention. J Exp Psychol. 2020;149(3):234-251.',
  },
  // Science & Nature
  {
    id: 'nature',
    name: 'Nature',
    publisher: 'Springer Nature',
    category: 'Multidisciplinary',
    description:
      'Author, A. A. & Author, B. B. Title of article. Journal Title volume, pages (year).',
    example:
      'Smith, J. D. & Johnson, M. R. The effects of cognitive load on memory retention. J. Exp. Psychol. 149, 234-251 (2020).',
  },
  {
    id: 'science',
    name: 'Science',
    publisher: 'AAAS',
    category: 'Multidisciplinary',
    description:
      'A. A. Author, B. B. Author, Title of article. Abbreviated Journal Title volume, pages (year).',
    example:
      'J. D. Smith, M. R. Johnson, The effects of cognitive load on memory retention. J. Exp. Psychol. 149, 234-251 (2020).',
  },
  // Medical
  {
    id: 'lancet',
    name: 'The Lancet',
    publisher: 'Elsevier',
    category: 'Medical',
    description:
      'Author AA, Author BB. Title of article. Journal Title Year; volume: pages.',
    example:
      'Smith JD, Johnson MR. The effects of cognitive load on memory retention. J Exp Psychol 2020; 149: 234-251.',
  },
  {
    id: 'nejm',
    name: 'New England Journal of Medicine',
    publisher: 'NEJM Group',
    category: 'Medical',
    description:
      'Author AA, Author BB. Title of article. N Engl J Med Year;volume(issue):pages.',
    example:
      'Smith JD, Johnson MR. The effects of cognitive load on memory retention. N Engl J Med 2020;149(3):234-51.',
  },
  {
    id: 'bmj',
    name: 'BMJ',
    publisher: 'BMJ Publishing Group',
    category: 'Medical',
    description:
      'Author AA, Author BB. Title of article. BMJ Year;volume:page.',
    example:
      'Smith JD, Johnson MR. The effects of cognitive load on memory retention. BMJ 2020;149:234.',
  },
  {
    id: 'jama',
    name: 'JAMA',
    publisher: 'American Medical Association',
    category: 'Medical',
    description:
      'Author AA, Author BB. Title of article. JAMA. Year;volume(issue):pages. doi:',
    example:
      'Smith JD, Johnson MR. The effects of cognitive load on memory retention. JAMA. 2020;149(3):234-251. doi:10.1001/jama.2020.1234',
  },
  // Life Sciences
  {
    id: 'cell',
    name: 'Cell',
    publisher: 'Elsevier',
    category: 'Life Sciences',
    description:
      'Author, A.A., and Author, B.B. (Year). Title of article. Journal Title volume, pages.',
    example:
      'Smith, J.D., and Johnson, M.R. (2020). The effects of cognitive load on memory retention. J. Exp. Psychol. 149, 234-251.',
  },
  {
    id: 'pnas',
    name: 'PNAS',
    publisher: 'National Academy of Sciences',
    category: 'Multidisciplinary',
    description:
      'A. A. Author, B. B. Author, Title of article. Journal Abbr. volume, pages (year).',
    example:
      'J. D. Smith, M. R. Johnson, The effects of cognitive load on memory retention. J. Exp. Psychol. 149, 234-251 (2020).',
  },
  {
    id: 'plos',
    name: 'PLOS ONE',
    publisher: 'PLOS',
    category: 'Multidisciplinary',
    description:
      'Author AA, Author BB. Title of article. Journal Title. Year;volume(issue):pages. doi:',
    example:
      'Smith JD, Johnson MR. The effects of cognitive load on memory retention. PLoS One. 2020;149(3):e0234251. doi:10.1371/journal.pone.0234251',
  },
  // Engineering & CS
  {
    id: 'ieee',
    name: 'IEEE',
    publisher: 'Institute of Electrical and Electronics Engineers',
    category: 'Engineering',
    description:
      'A. A. Author and B. B. Author, "Title of article," Abbreviated Journal Title, vol. #, no. #, pp. #-#, Month Year.',
    example:
      'J. D. Smith and M. R. Johnson, "The effects of cognitive load on memory retention," J. Exp. Psychol., vol. 149, no. 3, pp. 234-251, Mar. 2020.',
  },
  {
    id: 'acm',
    name: 'ACM',
    publisher: 'Association for Computing Machinery',
    category: 'Computer Science',
    description:
      'Author First Last and Author First Last. Year. Title of article. Journal Title volume, issue (Month Year), pages. https://doi.org/xxx',
    example:
      'John D. Smith and Mary R. Johnson. 2020. The effects of cognitive load on memory retention. J. Exp. Psychol. 149, 3 (March 2020), 234-251. https://doi.org/10.1037/xge0000712',
  },
  // Chemistry
  {
    id: 'acs',
    name: 'ACS (American Chemical Society)',
    publisher: 'American Chemical Society',
    category: 'Chemistry',
    description:
      'Author, A. A.; Author, B. B. Title of Article. Abbreviated Journal Title Year, volume (issue), pages.',
    example:
      'Smith, J. D.; Johnson, M. R. The Effects of Cognitive Load on Memory Retention. J. Exp. Psychol. 2020, 149 (3), 234-251.',
  },
  {
    id: 'rsc',
    name: 'RSC (Royal Society of Chemistry)',
    publisher: 'Royal Society of Chemistry',
    category: 'Chemistry',
    description:
      'A. A. Author and B. B. Author, Abbreviated Journal Title, Year, volume, pages.',
    example:
      'J. D. Smith and M. R. Johnson, J. Exp. Psychol., 2020, 149, 234-251.',
  },
  {
    id: 'angewandte',
    name: 'Angewandte Chemie',
    publisher: 'Wiley-VCH',
    category: 'Chemistry',
    description:
      'A. A. Author, B. B. Author, Abbreviated Journal Title Year, volume, pages.',
    example:
      'J. D. Smith, M. R. Johnson, J. Exp. Psychol. 2020, 149, 234-251.',
  },
  // Physics
  {
    id: 'aps',
    name: 'APS (Physical Review)',
    publisher: 'American Physical Society',
    category: 'Physics',
    description:
      'A. A. Author and B. B. Author, Title, Journal Abbr. volume, page (year).',
    example:
      'J. D. Smith and M. R. Johnson, The effects of cognitive load, J. Exp. Psychol. 149, 234 (2020).',
  },
  // Publishers
  {
    id: 'elsevier-harvard',
    name: 'Elsevier (Harvard)',
    publisher: 'Elsevier',
    category: 'Publisher',
    description:
      'Author, A.A., Author, B.B., Year. Title of article. Journal Title volume (issue), pages. https://doi.org/xxx',
    example:
      'Smith, J.D., Johnson, M.R., 2020. The effects of cognitive load on memory retention. J. Exp. Psychol. 149 (3), 234-251. https://doi.org/10.1037/xge0000712',
  },
  {
    id: 'elsevier-num',
    name: 'Elsevier (Numbered)',
    publisher: 'Elsevier',
    category: 'Publisher',
    description:
      'A.A. Author, B.B. Author, Title of article, Journal Title volume (year) pages.',
    example:
      'J.D. Smith, M.R. Johnson, The effects of cognitive load on memory retention, J. Exp. Psychol. 149 (2020) 234-251.',
  },
  {
    id: 'springer-basic',
    name: 'Springer (Basic)',
    publisher: 'Springer Nature',
    category: 'Publisher',
    description:
      'Author AA, Author BB (Year) Title of article. Journal Title volume:pages',
    example:
      'Smith JD, Johnson MR (2020) The effects of cognitive load on memory retention. J Exp Psychol 149:234-251',
  },
  {
    id: 'wiley',
    name: 'Wiley',
    publisher: 'John Wiley & Sons',
    category: 'Publisher',
    description:
      'Author, A. A. and Author, B. B. (Year), Title. Journal Title, volume: pages. https://doi.org/xxx',
    example:
      'Smith, J. D. and Johnson, M. R. (2020), The effects of cognitive load on memory retention. J. Exp. Psychol., 149: 234-251. https://doi.org/10.1037/xge0000712',
  },
  {
    id: 'taylor-francis',
    name: 'Taylor & Francis',
    publisher: 'Taylor & Francis',
    category: 'Publisher',
    description:
      'Author, A. A., and B. B. Author. Year. "Title of Article." Journal Title volume (issue): pages. doi:',
    example:
      'Smith, J. D., and M. R. Johnson. 2020. "The Effects of Cognitive Load on Memory Retention." Journal of Experimental Psychology 149 (3): 234-251. doi:10.1037/xge0000712.',
  },
  // Chinese
  {
    id: 'gb-t-7714',
    name: 'GB/T 7714-2015',
    publisher: 'China National Standard',
    category: 'Chinese Standard',
    description:
      'Author. Title[J]. Journal Title, Year, Volume(Issue): Pages.',
    example:
      'SMITH J D, JOHNSON M R. The effects of cognitive load on memory retention[J]. Journal of Experimental Psychology, 2020, 149(3): 234-251.',
  },
  {
    id: 'chinese-journal',
    name: 'Chinese Journal Standard',
    publisher: 'China Academic Journals',
    category: 'Chinese Standard',
    description:
      'Author. Title[J]. Journal Name, Year, Volume(Issue): Pages.',
    example:
      'SMITH J D, JOHNSON M R. The effects of cognitive load on memory retention[J]. Journal of Experimental Psychology, 2020, 149(3): 234-251.',
  },
]

export const formatCategories = [
  'All',
  'General',
  'Medical',
  'Multidisciplinary',
  'Life Sciences',
  'Engineering',
  'Computer Science',
  'Chemistry',
  'Physics',
  'Publisher',
  'Chinese Standard',
] as const

export type FormatCategory = (typeof formatCategories)[number]
