import { apiFetch } from '@/lib/api'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Instagram,
  Youtube,
  Linkedin,
  Send,
  Globe,
  Video,
  Twitter,
  Github,
  Mail,
  Phone,
  Clock,
  MapPin,
  ShieldCheck,
  Download
} from 'lucide-react'
import { Logo } from '@/components/Logo'
import { site } from '@/data/site'

interface SocialItem {
  id?: string
  platform: string
  label: string
  href: string
  icon?: string
}

export function Footer() {
  const [socialLinks, setSocialLinks] = useState<SocialItem[]>([
    { platform: 'instagram', label: 'اینستاگرام بایونوا', href: 'https://www.instagram.com/bionova_ac' },
    { platform: 'telegram', label: 'کانال تلگرام بایونوا', href: 'https://t.me/bionova_ac' },
    { platform: 'linkedin', label: 'صفحه لینکدین شرکت زیست اندیشان پرتو فردا', href: 'https://linkedin.com/company/bionova-biotech' },
    { platform: 'youtube', label: 'کانال یوتیوب بایونوا', href: 'https://www.youtube.com/@Bionova_ac' },
    { platform: 'aparat', label: 'کانال رسمی آپارات', href: 'https://aparat.com/bionova_ac' }
  ])

  const [contactInfo, setContactInfo] = useState(site.contact)

  useEffect(() => {
    // Fetch live social links
    apiFetch('/api/social-links')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const active = data
            .filter((l: any) => l.active !== false && l.showInFooter !== false)
            .map((l: any) => ({
              id: l.id,
              platform: l.platform || 'other',
              label: l.title,
              href: l.url,
              icon: l.icon
            }))
          if (active.length > 0) {
            setSocialLinks(active)
          }
        }
      })
      .catch(() => {})

    // Fetch live site contact settings
    apiFetch('/api/site/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.contact) {
          setContactInfo(data.contact)
        }
      })
      .catch(() => {})
  }, [])

  const renderSocialIcon = (platform: string) => {
    const p = platform.toLowerCase()
    switch (p) {
      case 'instagram':
        return <Instagram className="h-4 w-4" />
      case 'telegram':
        return <Send className="h-4 w-4" />
      case 'youtube':
        return <Youtube className="h-4 w-4" />
      case 'linkedin':
        return <Linkedin className="h-4 w-4" />
      case 'github':
        return <Github className="h-4 w-4" />
      case 'twitter':
      case 'x':
        return <Twitter className="h-4 w-4" />
      case 'aparat':
        return <Video className="h-4 w-4" />
      default:
        return <Globe className="h-4 w-4" />
    }
  }

  return (
    <footer className="bg-navy text-white border-t border-navy-soft" dir="rtl">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1.2fr]">
        {/* Brand & Social Icons */}
        <div>
          <Logo light />

          <div className="mt-6">
            <p className="text-xs font-semibold text-violet-300 uppercase tracking-wider mb-3">
              شبکه‌های اجتماعی و کانال‌های رسمی
            </p>
            {/* Clean, modern icon row replacing old text-heavy links */}
            <div className="flex flex-wrap items-center gap-2.5">
              {socialLinks.map((s) => (
                <a
                  key={s.label + s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="group flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/80 transition-all hover:border-violet-400 hover:bg-violet-600 hover:text-white hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                >
                  {renderSocialIcon(s.platform)}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Nav Links */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-violet-300">بخش‌های سامانه</h3>
          <ul className="space-y-2.5 text-sm text-white/75">
            {site.nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="inline-block transition-colors hover:text-white hover:translate-x-0.5"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Information from CMS */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-violet-300">ارتباط و پشتیبانی</h3>
          <ul className="space-y-3 text-sm text-white/75">
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-violet-300 shrink-0" />
              <span dir="ltr" className="font-mono text-xs">
                {contactInfo.email}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-violet-300 shrink-0" />
              <span className="font-mono text-xs">{contactInfo.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-violet-300 shrink-0" />
              <span className="text-xs">{contactInfo.hours}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-violet-300 shrink-0 mt-0.5" />
              <span className="text-xs leading-relaxed">مشهد</span>
            </li>
          </ul>

          <div className="mt-5 flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 p-2.5 text-xs text-white/60">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>بایونوا، زیست اندیشان پرتو فردا</span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/50 sm:flex-row">
          <span>
            © {new Date().getFullYear().toLocaleString('fa-IR', { useGrouping: false })} بایونوا، زیست اندیشان پرتو فردا؛ همه حقوق محفوظ است.
          </span>
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-white/40 hidden md:inline">
              آموزش، یادگیری و پژوهش
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
