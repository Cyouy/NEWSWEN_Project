import companies from '@/data/companies.json'

export function getCompanies() {
  return companies
}

export function getCompany(id: string | undefined) {
  return companies.find((company) => company.id === id)
}
