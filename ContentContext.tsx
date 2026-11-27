import { useAuth } from '@/context/AuthContext'
import { apiJson } from '@/lib/api'
import { toast } from 'sonner'
import { cacheCms } from '@/lib/content'
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import {
  getCms,
  saveManagedMedia,
  updateCmsCourses,
  updateCmsDepartments,
  updateCmsDiscounts,
  updateCmsMedia,
  updateCmsNotes,
  updateCmsQuestions,
  updateCmsSite,
  updateCmsTeam,
  updateCmsDepartmentResources,
  syncFromServer,
  type CmsState,
  type Department,
  type DiscountCode,
  type ManagedCourse,
  type ManagedMedia,
  type ManagedNote,
  type ManagedQuestion,
  type TeamMember
} from '@/lib/content'
import type { DepartmentResource } from '@/lib/departmentResources'
import { site as defaultSite } from '@/data/site'
import type { site } from '@/data/site'

type ContentValue = {
  content: CmsState
  saveSite: (patch: Partial<typeof site>) => Promise<boolean>
  saveTeam: (team: TeamMember[]) => Promise<boolean>
  saveDepartments: (departments: Department[]) => Promise<boolean>
  saveDepartmentResources: (resources: DepartmentResource[]) => Promise<boolean>
  saveMedia: (media: ManagedMedia[]) => Promise<boolean>
  addMedia: (media: Omit<ManagedMedia, 'id' | 'createdAt'>) => Promise<boolean>
  saveCourses: (courses: ManagedCourse[]) => Promise<boolean>
  saveNotes: (notes: ManagedNote[]) => Promise<boolean>
  saveQuestions: (questions: ManagedQuestion[]) => Promise<boolean>
  saveDiscounts: (discounts: DiscountCode[]) => Promise<boolean>
  reloadCms: () => Promise<void>
}

const ContentContext = createContext<ContentValue | null>(null)

export function ContentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [content, setContent] = useState<CmsState>(getCms)

  // Sync with persistent backend
  useEffect(() => {
    syncFromServer().then(data => {
      if (data) setContent(data)
    }).catch(() => {})
  }, [user?.id, user?.role])

  const reloadCms = async () => {
    const fresh = await syncFromServer()
    setContent(fresh)
  }

  const persist = async (key: keyof CmsState, endpoint: string, payload: unknown): Promise<boolean> => {
    try {
      await apiJson(endpoint, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      setContent(previous => { const next = { ...previous, [key]: payload }; cacheCms(next); return next })
      return true
    } catch (error) { toast.error(error instanceof Error ? error.message : 'تغییرات ذخیره نشد.'); return false }
  }
  return (
    <ContentContext.Provider value={{
      content,
      saveSite: async patch => {
        const site = { ...content.site, ...patch }
        return persist('site', '/api/site/settings', site)
      },
      saveTeam: team => persist('team', '/api/cms/team', team),
      saveDepartments: departments => persist('departments', '/api/cms/departments', departments),
      saveDepartmentResources: resources => persist('departmentResources', '/api/resources', resources),
      saveMedia: media => persist('media', '/api/cms/media', media),
      addMedia: media => persist('media', '/api/cms/media', [{ ...media, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...content.media]),
      saveCourses: courses => persist('courses', '/api/cms/courses', courses),
      saveNotes: notes => persist('notes', '/api/cms/notes', notes),
      saveQuestions: questions => persist('questions', '/api/cms/questions', questions),
      saveDiscounts: discounts => persist('discountCodes', '/api/cms/discounts', discounts),
      reloadCms
    }}>
      {children}
    </ContentContext.Provider>
  )
}

export const useContent = () => {
  const value = useContext(ContentContext)
  if (!value) throw new Error('useContent باید داخل ContentProvider استفاده شود.')
  return value
}
