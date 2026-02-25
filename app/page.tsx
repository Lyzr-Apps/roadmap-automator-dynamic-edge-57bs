'use client'

import React, { useState, useEffect, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiPlus, FiEdit, FiTrash2, FiSend, FiFileText, FiClock, FiCheckCircle, FiAlertTriangle, FiAlertCircle, FiSearch, FiFilter, FiChevronDown, FiX, FiMail, FiRefreshCw, FiCalendar, FiUser, FiFlag, FiLayout, FiList, FiArchive, FiChevronUp, FiChevronRight, FiExternalLink } from 'react-icons/fi'

// --- AGENT IDS ---
const MANAGER_AGENT_ID = '699ea2f955140cb9a8fc8d82'
const EMAIL_AGENT_ID = '699ea314a358916b07a1a95b'

// --- AGENT INFO ---
const AGENTS = [
  { id: MANAGER_AGENT_ID, name: 'Roadmap Report Coordinator', purpose: 'Coordinates analysis and report generation' },
  { id: '699ea2ce9978e27918d725c3', name: 'Progress Analyzer Agent', purpose: 'Categorizes items by status' },
  { id: '699ea2e4f8347a79762726df', name: 'Report Writer Agent', purpose: 'Generates structured stakeholder reports' },
  { id: EMAIL_AGENT_ID, name: 'Email Delivery Agent', purpose: 'Sends reports via Gmail' },
]

// --- THEME VARS ---
const THEME_VARS = {
  '--background': '0 0% 100%',
  '--foreground': '222 47% 11%',
  '--card': '0 0% 98%',
  '--card-foreground': '222 47% 11%',
  '--primary': '222 47% 11%',
  '--primary-foreground': '210 40% 98%',
  '--secondary': '210 40% 96%',
  '--secondary-foreground': '222 47% 11%',
  '--accent': '210 40% 92%',
  '--accent-foreground': '222 47% 11%',
  '--destructive': '0 84% 60%',
  '--muted': '210 40% 94%',
  '--muted-foreground': '215 16% 47%',
  '--border': '214 32% 91%',
  '--sidebar-background': '210 40% 97%',
} as React.CSSProperties

// --- INTERFACES ---
interface RoadmapItem {
  id: string;
  featureName: string;
  description: string;
  status: 'on-track' | 'at-risk' | 'delayed' | 'completed';
  priority: 'P0' | 'P1' | 'P2' | 'P3';
  owner: string;
  startDate: string;
  targetDate: string;
  notes: string;
  lastUpdated: string;
}

interface KeyMetrics {
  total_items: number;
  on_track: number;
  at_risk: number;
  delayed: number;
  completed: number;
  health_score: string;
}

interface OnTrackItem {
  feature_name: string;
  status_note: string;
  expected_completion: string;
}

interface AtRiskItem {
  feature_name: string;
  risk_description: string;
  mitigation: string;
  escalation_needed: boolean;
}

interface DelayedItem {
  feature_name: string;
  delay_reason: string;
  impact_description: string;
  recovery_plan: string;
}

interface CompletedItem {
  feature_name: string;
  completion_note: string;
}

interface GeneratedReport {
  report_title: string;
  generated_date: string;
  executive_summary: string;
  key_metrics: KeyMetrics;
  on_track_section: OnTrackItem[];
  at_risk_section: AtRiskItem[];
  delayed_section: DelayedItem[];
  completed_section: CompletedItem[];
  next_steps: string[];
  closing_note: string;
}

interface ReportHistoryEntry {
  id: string;
  report: GeneratedReport;
  dateSent: string;
  subject: string;
  recipients: string[];
  status: 'sent' | 'draft';
}

type ScreenName = 'dashboard' | 'report-review' | 'report-history';

// --- SAMPLE DATA ---
const SAMPLE_ITEMS: RoadmapItem[] = [
  { id: 's1', featureName: 'User Authentication v2', description: 'Implement OAuth2 and SSO login for enterprise clients.', status: 'on-track', priority: 'P0', owner: 'Alice Chen', startDate: '2025-01-15', targetDate: '2025-03-30', notes: 'OAuth2 integration complete. SSO in final testing.', lastUpdated: '2025-02-20' },
  { id: 's2', featureName: 'Dashboard Analytics', description: 'Real-time analytics dashboard with customizable widgets.', status: 'at-risk', priority: 'P1', owner: 'Bob Martinez', startDate: '2025-01-20', targetDate: '2025-04-15', notes: 'Widget framework delayed due to dependency on new charting library.', lastUpdated: '2025-02-18' },
  { id: 's3', featureName: 'Mobile App Redesign', description: 'Complete UI/UX overhaul of iOS and Android apps.', status: 'delayed', priority: 'P0', owner: 'Carol Wu', startDate: '2024-11-01', targetDate: '2025-02-28', notes: 'iOS redesign complete. Android blocked by new design system migration.', lastUpdated: '2025-02-22' },
  { id: 's4', featureName: 'API Rate Limiting', description: 'Implement tier-based rate limiting for public API.', status: 'completed', priority: 'P2', owner: 'Dave Johnson', startDate: '2025-01-05', targetDate: '2025-02-15', notes: 'Deployed to production on Feb 10. Monitoring shows stable performance.', lastUpdated: '2025-02-15' },
  { id: 's5', featureName: 'Search Infrastructure', description: 'Migrate from Elasticsearch to Meilisearch for faster indexing.', status: 'on-track', priority: 'P1', owner: 'Eve Park', startDate: '2025-02-01', targetDate: '2025-05-01', notes: 'Migration plan finalized. Staging environment set up.', lastUpdated: '2025-02-19' },
]

const SAMPLE_REPORT: GeneratedReport = {
  report_title: 'Q1 2025 Product Roadmap Progress Report',
  generated_date: '2025-02-25',
  executive_summary: 'The product roadmap is progressing with **3 out of 5 items on track or completed**. One item is at risk due to dependency delays, and one item has been delayed past its original target date. The overall health score is **Good** with immediate attention needed on the Mobile App Redesign timeline.',
  key_metrics: { total_items: 5, on_track: 2, at_risk: 1, delayed: 1, completed: 1, health_score: 'Good' },
  on_track_section: [
    { feature_name: 'User Authentication v2', status_note: 'OAuth2 integration complete. SSO in final testing phase with 95% pass rate.', expected_completion: '2025-03-30' },
    { feature_name: 'Search Infrastructure', status_note: 'Migration plan finalized. Staging environment operational with initial benchmarks showing 3x improvement.', expected_completion: '2025-05-01' },
  ],
  at_risk_section: [
    { feature_name: 'Dashboard Analytics', risk_description: 'Widget framework delayed due to dependency on new charting library release. Current ETA for library: March 5.', mitigation: 'Evaluate alternative charting libraries as fallback. Begin widget layout work independently of chart rendering.', escalation_needed: false },
  ],
  delayed_section: [
    { feature_name: 'Mobile App Redesign', delay_reason: 'Android implementation blocked by ongoing design system migration. iOS completed on time.', impact_description: 'Android release pushed to March 31. May affect Q2 feature launches that depend on new mobile shell.', recovery_plan: 'Allocate 2 additional Android developers. Parallelize design system migration with app rebuild using compatibility layer.' },
  ],
  completed_section: [
    { feature_name: 'API Rate Limiting', completion_note: 'Deployed to production on February 10. Monitoring shows stable performance with 99.97% uptime. Tier-based limits functioning correctly across all API consumers.' },
  ],
  next_steps: [
    'Schedule design system migration sync with Android team by Feb 28',
    'Evaluate charting library alternatives for Dashboard Analytics by Mar 3',
    'Begin SSO certification process for User Auth v2',
    'Review Search Infrastructure staging benchmarks in sprint review',
  ],
  closing_note: 'Overall the roadmap is in healthy shape with proactive risk mitigation in place. The delayed Mobile App Redesign requires the most immediate attention to prevent cascading impact on Q2 plans.',
}

// --- UTILITY FUNCTIONS ---
function generateId(): string {
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36)
}

function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'on-track': return 'bg-emerald-100 text-emerald-800 border-emerald-200'
    case 'at-risk': return 'bg-amber-100 text-amber-800 border-amber-200'
    case 'delayed': return 'bg-red-100 text-red-800 border-red-200'
    case 'completed': return 'bg-slate-100 text-slate-600 border-slate-200'
    default: return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'on-track': return 'On Track'
    case 'at-risk': return 'At Risk'
    case 'delayed': return 'Delayed'
    case 'completed': return 'Completed'
    default: return status
  }
}

function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'P0': return 'bg-red-50 text-red-700 border-red-200'
    case 'P1': return 'bg-orange-50 text-orange-700 border-orange-200'
    case 'P2': return 'bg-blue-50 text-blue-700 border-blue-200'
    case 'P3': return 'bg-gray-50 text-gray-500 border-gray-200'
    default: return 'bg-gray-50 text-gray-500 border-gray-200'
  }
}

function buildReportText(report: GeneratedReport): string {
  const onTrack = Array.isArray(report?.on_track_section) ? report.on_track_section : []
  const atRisk = Array.isArray(report?.at_risk_section) ? report.at_risk_section : []
  const delayed = Array.isArray(report?.delayed_section) ? report.delayed_section : []
  const completed = Array.isArray(report?.completed_section) ? report.completed_section : []
  const nextSteps = Array.isArray(report?.next_steps) ? report.next_steps : []

  let text = `${report?.report_title ?? 'Progress Report'}\nGenerated: ${report?.generated_date ?? ''}\n\n`
  text += `EXECUTIVE SUMMARY\n${report?.executive_summary ?? ''}\n\n`
  text += `KEY METRICS\nTotal: ${report?.key_metrics?.total_items ?? 0} | On Track: ${report?.key_metrics?.on_track ?? 0} | At Risk: ${report?.key_metrics?.at_risk ?? 0} | Delayed: ${report?.key_metrics?.delayed ?? 0} | Completed: ${report?.key_metrics?.completed ?? 0} | Health: ${report?.key_metrics?.health_score ?? 'N/A'}\n\n`
  if (onTrack.length > 0) { text += 'ON TRACK\n'; onTrack.forEach(it => { text += `- ${it?.feature_name ?? ''}: ${it?.status_note ?? ''} (ETA: ${it?.expected_completion ?? ''})\n` }); text += '\n' }
  if (atRisk.length > 0) { text += 'AT RISK\n'; atRisk.forEach(it => { text += `- ${it?.feature_name ?? ''}: ${it?.risk_description ?? ''}\n  Mitigation: ${it?.mitigation ?? ''}\n` }); text += '\n' }
  if (delayed.length > 0) { text += 'DELAYED\n'; delayed.forEach(it => { text += `- ${it?.feature_name ?? ''}: ${it?.delay_reason ?? ''}\n  Impact: ${it?.impact_description ?? ''}\n  Recovery: ${it?.recovery_plan ?? ''}\n` }); text += '\n' }
  if (completed.length > 0) { text += 'COMPLETED\n'; completed.forEach(it => { text += `- ${it?.feature_name ?? ''}: ${it?.completion_note ?? ''}\n` }); text += '\n' }
  if (nextSteps.length > 0) { text += 'NEXT STEPS\n'; nextSteps.forEach(s => { text += `- ${s}\n` }); text += '\n' }
  text += report?.closing_note ?? ''
  return text
}

// --- SUB-COMPONENTS ---

function SkeletonCard() {
  return (
    <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6 animate-pulse">
      <div className="h-5 bg-slate-200 rounded w-1/3 mb-4" />
      <div className="space-y-2">
        <div className="h-3 bg-slate-200 rounded w-full" />
        <div className="h-3 bg-slate-200 rounded w-5/6" />
        <div className="h-3 bg-slate-200 rounded w-4/6" />
      </div>
    </div>
  )
}

function SkeletonMetrics() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-4 animate-pulse">
          <div className="h-3 bg-slate-200 rounded w-2/3 mb-2" />
          <div className="h-8 bg-slate-200 rounded w-1/2" />
        </div>
      ))}
    </div>
  )
}

function ConfirmModal({ open, title, message, onConfirm, onCancel, confirmLabel, loading }: {
  open: boolean; title: string; message: string;
  onConfirm: () => void; onCancel: () => void; confirmLabel: string; loading?: boolean;
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
        <p className="text-sm text-slate-600 mb-6 leading-relaxed">{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} disabled={loading} className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center gap-2">
            {loading && <FiRefreshCw className="w-4 h-4 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

function SlideOver({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode;
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-white shadow-2xl overflow-y-auto">
        <div className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors"><FiX className="w-5 h-5" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-medium border ${getStatusColor(status)}`}>
      {getStatusLabel(status)}
    </span>
  )
}

function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-medium border ${getPriorityColor(priority)}`}>
      {priority}
    </span>
  )
}

function StatusDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    function handleClick(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])
  const options = ['on-track', 'at-risk', 'delayed', 'completed']
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1 group">
        <StatusBadge status={value} />
        <FiChevronDown className="w-3 h-3 text-slate-400 group-hover:text-slate-600 transition-colors" />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-30 min-w-[140px]">
          {options.map(opt => (
            <button key={opt} onClick={() => { onChange(opt); setOpen(false) }} className="w-full text-left px-3 py-1.5 hover:bg-slate-50 transition-colors">
              <StatusBadge status={opt} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function InlineBanner({ type, message, onDismiss }: { type: 'success' | 'error' | 'info'; message: string; onDismiss?: () => void }) {
  const styles: Record<string, string> = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  }
  const iconMap: Record<string, React.ReactNode> = {
    success: <FiCheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />,
    error: <FiAlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />,
    info: <FiAlertTriangle className="w-4 h-4 text-blue-600 flex-shrink-0" />,
  }
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm ${styles[type] ?? styles.info}`}>
      {iconMap[type] ?? iconMap.info}
      <span className="flex-1">{message}</span>
      {onDismiss && <button onClick={onDismiss} className="p-1 rounded hover:bg-black/5 transition-colors"><FiX className="w-4 h-4" /></button>}
    </div>
  )
}

// --- ERROR BOUNDARY ---
class PageErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white text-slate-900">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-500 mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- MAIN PAGE ---
export default function Page() {
  const [screen, setScreen] = useState<ScreenName>('dashboard')
  const [items, setItems] = useState<RoadmapItem[]>([])
  const [reportHistory, setReportHistory] = useState<ReportHistoryEntry[]>([])
  const [currentReport, setCurrentReport] = useState<GeneratedReport | null>(null)
  const [sampleMode, setSampleMode] = useState(false)
  const [slideOverOpen, setSlideOverOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<RoadmapItem | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [ownerFilter, setOwnerFilter] = useState<string>('all')
  const [sortField, setSortField] = useState<string>('lastUpdated')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [generatingReport, setGeneratingReport] = useState(false)
  const [sendingEmail, setSendingEmail] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [showSendConfirm, setShowSendConfirm] = useState(false)
  const [recipientEmails, setRecipientEmails] = useState<string[]>([])
  const [emailInput, setEmailInput] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null)
  const [filterOpen, setFilterOpen] = useState(false)
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const emptyForm: RoadmapItem = { id: '', featureName: '', description: '', status: 'on-track', priority: 'P1', owner: '', startDate: '', targetDate: '', notes: '', lastUpdated: '' }
  const [formData, setFormData] = useState<RoadmapItem>(emptyForm)

  // --- LOCALSTORAGE ---
  useEffect(() => {
    try {
      const savedItems = localStorage.getItem('roadmapPilot_items')
      const savedHistory = localStorage.getItem('roadmapPilot_history')
      if (savedItems) setItems(JSON.parse(savedItems))
      if (savedHistory) setReportHistory(JSON.parse(savedHistory))
    } catch { /* ignore parse errors */ }
  }, [])

  useEffect(() => {
    try { localStorage.setItem('roadmapPilot_items', JSON.stringify(items)) } catch { /* ignore */ }
  }, [items])

  useEffect(() => {
    try { localStorage.setItem('roadmapPilot_history', JSON.stringify(reportHistory)) } catch { /* ignore */ }
  }, [reportHistory])

  // --- AUTO DISMISS BANNER ---
  useEffect(() => {
    if (banner) {
      const t = setTimeout(() => setBanner(null), 6000)
      return () => clearTimeout(t)
    }
  }, [banner])

  // --- DERIVED DATA ---
  const displayItems = sampleMode && items.length === 0 ? SAMPLE_ITEMS : items
  const displayReport = sampleMode && !currentReport ? SAMPLE_REPORT : currentReport

  const uniqueOwners = Array.from(new Set(displayItems.map(it => it.owner).filter(Boolean)))

  const filteredItems = displayItems.filter(item => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      if (!item.featureName.toLowerCase().includes(q) && !item.owner.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) return false
    }
    if (statusFilter !== 'all' && item.status !== statusFilter) return false
    if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false
    if (ownerFilter !== 'all' && item.owner !== ownerFilter) return false
    return true
  })

  const sortedItems = [...filteredItems].sort((a, b) => {
    const aVal = (a as Record<string, string>)[sortField] ?? ''
    const bVal = (b as Record<string, string>)[sortField] ?? ''
    if (sortDir === 'asc') return aVal < bVal ? -1 : aVal > bVal ? 1 : 0
    return aVal > bVal ? -1 : aVal < bVal ? 1 : 0
  })

  // --- ACTIONS ---
  const openAddItem = () => {
    setEditingItem(null)
    setFormData(emptyForm)
    setSlideOverOpen(true)
  }

  const openEditItem = (item: RoadmapItem) => {
    setEditingItem(item)
    setFormData({ ...item })
    setSlideOverOpen(true)
  }

  const saveItem = () => {
    if (!formData.featureName.trim()) {
      setBanner({ type: 'error', message: 'Feature name is required.' })
      return
    }
    const now = new Date().toISOString().split('T')[0]
    if (editingItem) {
      setItems(prev => prev.map(it => it.id === editingItem.id ? { ...formData, lastUpdated: now } : it))
      setBanner({ type: 'success', message: `"${formData.featureName}" updated successfully.` })
    } else {
      const newItem = { ...formData, id: generateId(), lastUpdated: now }
      setItems(prev => [...prev, newItem])
      setBanner({ type: 'success', message: `"${formData.featureName}" added to roadmap.` })
    }
    setSlideOverOpen(false)
  }

  const deleteItem = (id: string) => {
    const item = items.find(it => it.id === id)
    setItems(prev => prev.filter(it => it.id !== id))
    setBanner({ type: 'success', message: `"${item?.featureName ?? 'Item'}" removed.` })
    setDeleteConfirmId(null)
  }

  const updateItemStatus = (id: string, newStatus: string) => {
    const now = new Date().toISOString().split('T')[0]
    setItems(prev => prev.map(it => it.id === id ? { ...it, status: newStatus as RoadmapItem['status'], lastUpdated: now } : it))
  }

  const handleGenerateReport = async () => {
    const itemsToAnalyze = displayItems
    if (itemsToAnalyze.length === 0) {
      setBanner({ type: 'error', message: 'Add some roadmap items first, or enable Sample Data to see a demo.' })
      return
    }
    setScreen('report-review')
    setGeneratingReport(true)
    setActiveAgentId(MANAGER_AGENT_ID)
    setCurrentReport(null)
    setBanner(null)
    try {
      const message = JSON.stringify({
        roadmap_items: itemsToAnalyze.map(it => ({
          feature_name: it.featureName,
          description: it.description,
          status: it.status,
          priority: it.priority,
          owner: it.owner,
          start_date: it.startDate,
          target_date: it.targetDate,
          notes: it.notes,
          last_updated: it.lastUpdated,
        }))
      })
      const result = await callAIAgent(message, MANAGER_AGENT_ID)
      if (result.success) {
        const reportData = result?.response?.result as unknown as GeneratedReport | undefined
        if (reportData) {
          setCurrentReport(reportData)
          setEmailSubject(reportData?.report_title ?? 'Roadmap Progress Report')
          const entry: ReportHistoryEntry = {
            id: generateId(),
            report: reportData,
            dateSent: reportData?.generated_date ?? new Date().toISOString().split('T')[0],
            subject: reportData?.report_title ?? '',
            recipients: [],
            status: 'draft',
          }
          setReportHistory(prev => [entry, ...prev])
          setBanner({ type: 'success', message: 'Report generated successfully.' })
        } else {
          setBanner({ type: 'error', message: 'Received an empty response from the agent.' })
        }
      } else {
        setBanner({ type: 'error', message: result?.error ?? 'Failed to generate report. Please try again.' })
      }
    } catch {
      setBanner({ type: 'error', message: 'Network error while generating report.' })
    } finally {
      setGeneratingReport(false)
      setActiveAgentId(null)
    }
  }

  const executeSendEmail = async () => {
    setShowSendConfirm(false)
    if (!displayReport) return
    setSendingEmail(true)
    setActiveAgentId(EMAIL_AGENT_ID)
    setBanner(null)
    try {
      const reportText = buildReportText(displayReport)
      const message = JSON.stringify({
        report_content: reportText,
        recipients: recipientEmails,
        subject: emailSubject || displayReport?.report_title || 'Roadmap Progress Report',
      })
      const result = await callAIAgent(message, EMAIL_AGENT_ID)
      if (result.success) {
        const emailData = result?.response?.result
        const deliveryStatus = emailData?.delivery_status ?? 'processing'
        const sentRecipients = Array.isArray(emailData?.recipients) ? emailData.recipients : recipientEmails
        setBanner({ type: 'success', message: `Report sent to ${sentRecipients.join(', ')}. Status: ${deliveryStatus}` })
        setReportHistory(prev => {
          const draftIdx = prev.findIndex(e => e.status === 'draft' && e.report?.report_title === displayReport?.report_title)
          if (draftIdx >= 0) {
            const updated = [...prev]
            updated[draftIdx] = { ...updated[draftIdx], status: 'sent', recipients: recipientEmails, subject: emailSubject || displayReport?.report_title || '', dateSent: emailData?.sent_at ?? new Date().toISOString().split('T')[0] }
            return updated
          }
          return [{
            id: generateId(),
            report: displayReport,
            dateSent: emailData?.sent_at ?? new Date().toISOString().split('T')[0],
            subject: emailSubject || displayReport?.report_title || '',
            recipients: recipientEmails,
            status: 'sent',
          }, ...prev]
        })
        setRecipientEmails([])
        setEmailInput('')
      } else {
        setBanner({ type: 'error', message: result?.error ?? 'Failed to send email. Please try again.' })
      }
    } catch {
      setBanner({ type: 'error', message: 'Network error while sending email.' })
    } finally {
      setSendingEmail(false)
      setActiveAgentId(null)
    }
  }

  const handleSendEmail = () => {
    if (recipientEmails.length === 0) {
      setBanner({ type: 'error', message: 'Add at least one recipient email address.' })
      return
    }
    if (!displayReport) {
      setBanner({ type: 'error', message: 'No report to send. Generate a report first.' })
      return
    }
    setShowSendConfirm(true)
  }

  const addEmailTag = () => {
    const email = emailInput.trim()
    if (!email) return
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setBanner({ type: 'error', message: 'Please enter a valid email address.' })
      return
    }
    if (recipientEmails.includes(email)) {
      setBanner({ type: 'error', message: 'This email is already added.' })
      return
    }
    setRecipientEmails(prev => [...prev, email])
    setEmailInput('')
  }

  const removeEmailTag = (email: string) => {
    setRecipientEmails(prev => prev.filter(e => e !== email))
  }

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  // --- NAV CONFIG ---
  const navItems: Array<{ id: ScreenName; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <FiLayout className="w-4 h-4" /> },
    { id: 'report-review', label: 'Report Review', icon: <FiFileText className="w-4 h-4" /> },
    { id: 'report-history', label: 'Report History', icon: <FiArchive className="w-4 h-4" /> },
  ]

  return (
    <PageErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-gradient-to-br from-[hsl(210,20%,97%)] via-[hsl(220,25%,95%)] to-[hsl(200,20%,96%)] text-slate-900 flex">

        {/* ====== SIDEBAR ====== */}
        <aside className={`${sidebarCollapsed ? 'w-16' : 'w-64'} flex-shrink-0 bg-[hsl(210,40%,97%)] border-r border-slate-200 flex flex-col transition-all duration-300 relative`}>
          <div className="px-4 py-5 border-b border-slate-200 flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center flex-shrink-0">
              <FiFlag className="w-4 h-4 text-white" />
            </div>
            {!sidebarCollapsed && <span className="font-semibold text-base tracking-tight text-slate-900 whitespace-nowrap">Roadmap Pilot</span>}
          </div>

          <button onClick={() => setSidebarCollapsed(prev => !prev)} className="absolute -right-3 top-16 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center shadow-sm hover:bg-slate-50 transition-colors z-10">
            {sidebarCollapsed ? <FiChevronRight className="w-3 h-3 text-slate-500" /> : <FiChevronDown className="w-3 h-3 text-slate-500 -rotate-90" />}
          </button>

          <nav className="flex-1 py-4 px-2 space-y-1">
            {navItems.map(nav => (
              <button key={nav.id} onClick={() => setScreen(nav.id)} title={sidebarCollapsed ? nav.label : undefined} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${screen === nav.id ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
                {nav.icon}
                {!sidebarCollapsed && <span>{nav.label}</span>}
              </button>
            ))}
          </nav>

          {!sidebarCollapsed && (
            <div className="px-4 py-3 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Sample Data</span>
                <button onClick={() => setSampleMode(prev => !prev)} className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${sampleMode ? 'bg-slate-900' : 'bg-slate-300'}`} aria-label="Toggle sample data">
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${sampleMode ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          )}

          {!sidebarCollapsed && (
            <div className="px-4 py-3 border-t border-slate-200">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">AI Agents</p>
              <div className="space-y-1.5">
                {AGENTS.map(agent => (
                  <div key={agent.id} className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                    <span className="text-[11px] text-slate-500 truncate" title={agent.purpose}>{agent.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* ====== MAIN ====== */}
        <main className="flex-1 flex flex-col overflow-hidden min-w-0">
          {/* Header */}
          <header className="flex-shrink-0 h-14 bg-white/60 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6">
            <h1 className="text-sm font-semibold text-slate-900 tracking-tight">
              {screen === 'dashboard' && 'Roadmap Dashboard'}
              {screen === 'report-review' && 'Report Review'}
              {screen === 'report-history' && 'Report History'}
            </h1>
            {sidebarCollapsed && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Sample Data</span>
                <button onClick={() => setSampleMode(prev => !prev)} className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${sampleMode ? 'bg-slate-900' : 'bg-slate-300'}`} aria-label="Toggle sample data">
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${sampleMode ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
            )}
          </header>

          {/* Banner */}
          {banner && (
            <div className="px-6 pt-3 flex-shrink-0">
              <InlineBanner type={banner.type} message={banner.message} onDismiss={() => setBanner(null)} />
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">

            {/* =============== DASHBOARD =============== */}
            {screen === 'dashboard' && (
              <div className="space-y-6">
                {/* Toolbar */}
                <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
                  <div className="flex flex-1 items-center gap-3 flex-wrap">
                    <div className="relative">
                      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input type="text" placeholder="Search features or owners..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-300 w-64 placeholder:text-slate-400" />
                    </div>
                    <button onClick={() => setFilterOpen(prev => !prev)} className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-xl border transition-colors ${filterOpen ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
                      <FiFilter className="w-4 h-4" />
                      Filters
                    </button>
                  </div>
                  <button onClick={openAddItem} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors shadow-md">
                    <FiPlus className="w-4 h-4" />
                    Add Item
                  </button>
                </div>

                {/* Filter row */}
                {filterOpen && (
                  <div className="flex flex-wrap gap-3 bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-4">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">Status</label>
                      <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border border-slate-200 rounded-xl px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-slate-300">
                        <option value="all">All Statuses</option>
                        <option value="on-track">On Track</option>
                        <option value="at-risk">At Risk</option>
                        <option value="delayed">Delayed</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">Priority</label>
                      <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="text-sm border border-slate-200 rounded-xl px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-slate-300">
                        <option value="all">All Priorities</option>
                        <option value="P0">P0</option>
                        <option value="P1">P1</option>
                        <option value="P2">P2</option>
                        <option value="P3">P3</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">Owner</label>
                      <select value={ownerFilter} onChange={e => setOwnerFilter(e.target.value)} className="text-sm border border-slate-200 rounded-xl px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-slate-300">
                        <option value="all">All Owners</option>
                        {uniqueOwners.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                    <button onClick={() => { setStatusFilter('all'); setPriorityFilter('all'); setOwnerFilter('all'); setSearchQuery('') }} className="self-end px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors">Clear All</button>
                  </div>
                )}

                {/* Summary cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Items', value: displayItems.length, icon: <FiList className="w-4 h-4 text-slate-600" />, color: 'text-slate-900' },
                    { label: 'On Track', value: displayItems.filter(i => i.status === 'on-track').length, icon: <FiCheckCircle className="w-4 h-4 text-emerald-600" />, color: 'text-emerald-600' },
                    { label: 'At Risk', value: displayItems.filter(i => i.status === 'at-risk').length, icon: <FiAlertTriangle className="w-4 h-4 text-amber-600" />, color: 'text-amber-600' },
                    { label: 'Delayed', value: displayItems.filter(i => i.status === 'delayed').length, icon: <FiAlertCircle className="w-4 h-4 text-red-600" />, color: 'text-red-600' },
                  ].map((card, idx) => (
                    <div key={idx} className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0">{card.icon}</div>
                      <div>
                        <p className="text-[11px] font-medium text-slate-500">{card.label}</p>
                        <p className={`text-xl font-semibold ${card.color}`}>{card.value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Data Table or Empty State */}
                {sortedItems.length === 0 ? (
                  <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-12 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                      <FiLayout className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">
                      {displayItems.length === 0 ? 'Add your first roadmap item' : 'No items match your filters'}
                    </h3>
                    <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto leading-relaxed">
                      {displayItems.length === 0 ? 'Start tracking your product roadmap by adding features, milestones, and deliverables. Then generate AI-powered progress reports.' : 'Try adjusting your search query or filter criteria.'}
                    </p>
                    {displayItems.length === 0 && (
                      <button onClick={openAddItem} className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors shadow-md">
                        <FiPlus className="w-4 h-4" />
                        Add First Item
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50/50">
                            {[
                              { key: 'featureName', label: 'Feature' },
                              { key: 'status', label: 'Status' },
                              { key: 'priority', label: 'Priority' },
                              { key: 'owner', label: 'Owner' },
                              { key: 'targetDate', label: 'Timeline' },
                              { key: 'lastUpdated', label: 'Updated' },
                            ].map(col => (
                              <th key={col.key} onClick={() => handleSort(col.key)} className="px-4 py-3 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-slate-700 transition-colors select-none">
                                <span className="flex items-center gap-1">
                                  {col.label}
                                  {sortField === col.key && (sortDir === 'asc' ? <FiChevronUp className="w-3 h-3" /> : <FiChevronDown className="w-3 h-3" />)}
                                </span>
                              </th>
                            ))}
                            <th className="px-4 py-3 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sortedItems.map((item, idx) => (
                            <tr key={item.id} className={`border-b border-slate-100 hover:bg-slate-50/50 transition-colors ${idx % 2 === 0 ? '' : 'bg-slate-50/30'}`}>
                              <td className="px-4 py-3">
                                <p className="font-medium text-slate-900 truncate max-w-[220px]">{item.featureName}</p>
                                {item.description && <p className="text-xs text-slate-500 truncate max-w-[220px] mt-0.5">{item.description}</p>}
                              </td>
                              <td className="px-4 py-3">
                                {sampleMode && items.length === 0 ? (
                                  <StatusBadge status={item.status} />
                                ) : (
                                  <StatusDropdown value={item.status} onChange={v => updateItemStatus(item.id, v)} />
                                )}
                              </td>
                              <td className="px-4 py-3"><PriorityBadge priority={item.priority} /></td>
                              <td className="px-4 py-3 text-slate-600">
                                <span className="flex items-center gap-1.5">
                                  <FiUser className="w-3 h-3 text-slate-400 flex-shrink-0" />
                                  {item.owner || '---'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-slate-600 text-xs whitespace-nowrap">
                                {item.startDate && item.targetDate ? (
                                  <span className="flex items-center gap-1.5"><FiCalendar className="w-3 h-3 text-slate-400 flex-shrink-0" />{formatDate(item.startDate)} - {formatDate(item.targetDate)}</span>
                                ) : item.targetDate ? (
                                  <span className="flex items-center gap-1.5"><FiCalendar className="w-3 h-3 text-slate-400 flex-shrink-0" />Due {formatDate(item.targetDate)}</span>
                                ) : <span className="text-slate-400">---</span>}
                              </td>
                              <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">{formatDate(item.lastUpdated)}</td>
                              <td className="px-4 py-3 text-right">
                                <div className="flex items-center justify-end gap-1">
                                  <button onClick={() => openEditItem(item)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors" title="Edit"><FiEdit className="w-3.5 h-3.5" /></button>
                                  <button onClick={() => setDeleteConfirmId(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors" title="Delete"><FiTrash2 className="w-3.5 h-3.5" /></button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="px-4 py-2 bg-slate-50/50 border-t border-slate-200 text-xs text-slate-500">
                      Showing {sortedItems.length} of {displayItems.length} items
                    </div>
                  </div>
                )}

                {/* Generate Report CTA */}
                {displayItems.length > 0 && (
                  <div className="fixed bottom-8 right-8 z-20">
                    <button onClick={handleGenerateReport} disabled={generatingReport} className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white text-sm font-semibold rounded-2xl hover:bg-slate-800 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed">
                      {generatingReport ? <FiRefreshCw className="w-4 h-4 animate-spin" /> : <FiFileText className="w-4 h-4" />}
                      Generate Progress Report
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* =============== REPORT REVIEW =============== */}
            {screen === 'report-review' && (
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Left: Report Preview */}
                <div className="flex-1 min-w-0 space-y-6">
                  {generatingReport ? (
                    <div className="space-y-6">
                      <SkeletonMetrics />
                      <SkeletonCard />
                      <SkeletonCard />
                      <SkeletonCard />
                      <SkeletonCard />
                    </div>
                  ) : displayReport ? (
                    <>
                      {/* Report Header */}
                      <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <h2 className="text-xl font-semibold text-slate-900 tracking-tight">{displayReport?.report_title ?? 'Progress Report'}</h2>
                            <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5"><FiCalendar className="w-3.5 h-3.5" /> Generated {formatDate(displayReport?.generated_date ?? '')}</p>
                          </div>
                          {displayReport?.key_metrics?.health_score && (
                            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold flex-shrink-0">
                              Health: {displayReport.key_metrics.health_score}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Key Metrics Grid */}
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                        {[
                          { label: 'Total', value: displayReport?.key_metrics?.total_items ?? 0, color: 'text-slate-900' },
                          { label: 'On Track', value: displayReport?.key_metrics?.on_track ?? 0, color: 'text-emerald-600' },
                          { label: 'At Risk', value: displayReport?.key_metrics?.at_risk ?? 0, color: 'text-amber-600' },
                          { label: 'Delayed', value: displayReport?.key_metrics?.delayed ?? 0, color: 'text-red-600' },
                          { label: 'Completed', value: displayReport?.key_metrics?.completed ?? 0, color: 'text-blue-600' },
                          { label: 'Health', value: displayReport?.key_metrics?.health_score ?? 'N/A', color: 'text-emerald-700' },
                        ].map((m, idx) => (
                          <div key={idx} className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-3 text-center">
                            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{m.label}</p>
                            <p className={`text-lg font-bold mt-1 ${m.color}`}>{m.value}</p>
                          </div>
                        ))}
                      </div>

                      {/* Executive Summary */}
                      <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
                        <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <FiFileText className="w-4 h-4 text-slate-500" />Executive Summary
                        </h3>
                        <div className="text-slate-700">{renderMarkdown(displayReport?.executive_summary ?? '')}</div>
                      </div>

                      {/* On Track Section */}
                      {(Array.isArray(displayReport?.on_track_section) ? displayReport.on_track_section : []).length > 0 && (
                        <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
                          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <FiCheckCircle className="w-4 h-4 text-emerald-600" />On Track Items
                          </h3>
                          <div className="space-y-3">
                            {(Array.isArray(displayReport?.on_track_section) ? displayReport.on_track_section : []).map((item, idx) => (
                              <div key={idx} className="border border-emerald-100 bg-emerald-50/30 rounded-xl p-4">
                                <div className="flex items-center justify-between mb-2 gap-2">
                                  <h4 className="font-medium text-slate-900">{item?.feature_name ?? ''}</h4>
                                  <span className="text-xs text-emerald-600 font-medium flex items-center gap-1 flex-shrink-0 whitespace-nowrap"><FiClock className="w-3 h-3" />ETA: {item?.expected_completion ?? ''}</span>
                                </div>
                                <p className="text-sm text-slate-600 leading-relaxed">{item?.status_note ?? ''}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* At Risk Section */}
                      {(Array.isArray(displayReport?.at_risk_section) ? displayReport.at_risk_section : []).length > 0 && (
                        <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
                          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <FiAlertTriangle className="w-4 h-4 text-amber-600" />At Risk Items
                          </h3>
                          <div className="space-y-3">
                            {(Array.isArray(displayReport?.at_risk_section) ? displayReport.at_risk_section : []).map((item, idx) => (
                              <div key={idx} className="border border-amber-100 bg-amber-50/30 rounded-xl p-4">
                                <div className="flex items-center justify-between mb-2 gap-2">
                                  <h4 className="font-medium text-slate-900">{item?.feature_name ?? ''}</h4>
                                  {item?.escalation_needed && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-lg font-medium flex-shrink-0">Escalation Needed</span>}
                                </div>
                                <div className="space-y-2">
                                  <div>
                                    <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider mb-0.5">Risk</p>
                                    <p className="text-sm text-slate-600 leading-relaxed">{item?.risk_description ?? ''}</p>
                                  </div>
                                  <div>
                                    <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider mb-0.5">Mitigation</p>
                                    <p className="text-sm text-slate-600 leading-relaxed">{item?.mitigation ?? ''}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Delayed Section */}
                      {(Array.isArray(displayReport?.delayed_section) ? displayReport.delayed_section : []).length > 0 && (
                        <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
                          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <FiAlertCircle className="w-4 h-4 text-red-600" />Delayed Items
                          </h3>
                          <div className="space-y-3">
                            {(Array.isArray(displayReport?.delayed_section) ? displayReport.delayed_section : []).map((item, idx) => (
                              <div key={idx} className="border border-red-100 bg-red-50/30 rounded-xl p-4">
                                <h4 className="font-medium text-slate-900 mb-2">{item?.feature_name ?? ''}</h4>
                                <div className="space-y-2">
                                  <div>
                                    <p className="text-[11px] font-semibold text-red-700 uppercase tracking-wider mb-0.5">Delay Reason</p>
                                    <p className="text-sm text-slate-600 leading-relaxed">{item?.delay_reason ?? ''}</p>
                                  </div>
                                  <div>
                                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Impact</p>
                                    <p className="text-sm text-slate-600 leading-relaxed">{item?.impact_description ?? ''}</p>
                                  </div>
                                  <div>
                                    <p className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider mb-0.5">Recovery Plan</p>
                                    <p className="text-sm text-slate-600 leading-relaxed">{item?.recovery_plan ?? ''}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Completed Section */}
                      {(Array.isArray(displayReport?.completed_section) ? displayReport.completed_section : []).length > 0 && (
                        <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
                          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <FiCheckCircle className="w-4 h-4 text-blue-600" />Completed Items
                          </h3>
                          <div className="space-y-3">
                            {(Array.isArray(displayReport?.completed_section) ? displayReport.completed_section : []).map((item, idx) => (
                              <div key={idx} className="border border-slate-100 bg-slate-50/30 rounded-xl p-4">
                                <h4 className="font-medium text-slate-900 mb-1">{item?.feature_name ?? ''}</h4>
                                <p className="text-sm text-slate-600 leading-relaxed">{item?.completion_note ?? ''}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Next Steps */}
                      {(Array.isArray(displayReport?.next_steps) ? displayReport.next_steps : []).length > 0 && (
                        <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
                          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <FiList className="w-4 h-4 text-slate-500" />Next Steps
                          </h3>
                          <ul className="space-y-2">
                            {(Array.isArray(displayReport?.next_steps) ? displayReport.next_steps : []).map((step, idx) => (
                              <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                                <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">{idx + 1}</span>
                                {step}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Closing Note */}
                      {displayReport?.closing_note && (
                        <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6">
                          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <FiFileText className="w-4 h-4 text-slate-500" />Closing Note
                          </h3>
                          <div className="text-slate-700">{renderMarkdown(displayReport.closing_note)}</div>
                        </div>
                      )}
                    </>
                  ) : (
                    /* Empty state */
                    <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-12 text-center">
                      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                        <FiFileText className="w-8 h-8 text-slate-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">No report generated yet</h3>
                      <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto leading-relaxed">Go to the Dashboard, add roadmap items, and click "Generate Progress Report" to create your first AI-powered progress report.</p>
                      <button onClick={() => setScreen('dashboard')} className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors shadow-md">
                        <FiLayout className="w-4 h-4" />
                        Go to Dashboard
                      </button>
                    </div>
                  )}
                </div>

                {/* Right: Email Config Sidebar */}
                <div className="lg:w-[340px] flex-shrink-0 space-y-6">
                  <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-6 space-y-4 lg:sticky lg:top-0">
                    <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                      <FiMail className="w-4 h-4 text-slate-500" />Send Report
                    </h3>

                    {/* Recipients */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Recipients</label>
                      {recipientEmails.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {recipientEmails.map(email => (
                            <span key={email} className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 rounded-lg text-xs font-medium text-slate-700">
                              {email}
                              <button onClick={() => removeEmailTag(email)} className="text-slate-400 hover:text-red-500 transition-colors"><FiX className="w-3 h-3" /></button>
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <input type="email" placeholder="stakeholder@company.com" value={emailInput} onChange={e => setEmailInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addEmailTag() } }} className="flex-1 text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder:text-slate-400 min-w-0" />
                        <button onClick={addEmailTag} className="px-3 py-2 text-sm bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors font-medium flex-shrink-0">Add</button>
                      </div>
                    </div>

                    {/* Subject */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Subject Line</label>
                      <input type="text" value={emailSubject} onChange={e => setEmailSubject(e.target.value)} placeholder="Report subject..." className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder:text-slate-400" />
                    </div>

                    {/* Buttons */}
                    <div className="space-y-2 pt-2">
                      <button onClick={handleSendEmail} disabled={sendingEmail || !displayReport || recipientEmails.length === 0} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed">
                        {sendingEmail ? <FiRefreshCw className="w-4 h-4 animate-spin" /> : <FiSend className="w-4 h-4" />}
                        Approve & Send via Gmail
                      </button>
                      <button onClick={handleGenerateReport} disabled={generatingReport || displayItems.length === 0} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-slate-700 text-sm font-medium rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        {generatingReport ? <FiRefreshCw className="w-4 h-4 animate-spin" /> : <FiRefreshCw className="w-4 h-4" />}
                        Regenerate Report
                      </button>
                    </div>
                  </div>

                  {/* Active Agent Indicator */}
                  {(generatingReport || sendingEmail) && (
                    <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-4">
                      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Active Agent</p>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-sm font-medium text-slate-900">
                          {activeAgentId === MANAGER_AGENT_ID ? 'Roadmap Report Coordinator' : activeAgentId === EMAIL_AGENT_ID ? 'Email Delivery Agent' : 'Processing...'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {activeAgentId === MANAGER_AGENT_ID ? 'Analyzing roadmap items and generating report...' : 'Sending report via Gmail...'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* =============== REPORT HISTORY =============== */}
            {screen === 'report-history' && (
              <div className="space-y-6">
                {reportHistory.length === 0 && !sampleMode ? (
                  <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md p-12 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                      <FiArchive className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">No report history yet</h3>
                    <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto leading-relaxed">Reports you generate and send will appear here for future reference.</p>
                    <button onClick={() => setScreen('dashboard')} className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors shadow-md">
                      <FiLayout className="w-4 h-4" />
                      Go to Dashboard
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(reportHistory.length > 0 ? reportHistory : sampleMode ? [{
                      id: 'sample-hist-1',
                      report: SAMPLE_REPORT,
                      dateSent: '2025-02-25',
                      subject: SAMPLE_REPORT.report_title,
                      recipients: ['ceo@acme.com', 'vp-engineering@acme.com'],
                      status: 'sent' as const,
                    }] : []).map(entry => (
                      <div key={entry.id} className="bg-white/75 backdrop-blur-md border border-white/20 rounded-xl shadow-md overflow-hidden">
                        <button onClick={() => setExpandedHistoryId(prev => prev === entry.id ? null : entry.id)} className="w-full flex items-center gap-4 px-6 py-4 text-left hover:bg-slate-50/50 transition-colors">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <h4 className="text-sm font-semibold text-slate-900 truncate">{entry?.subject || entry?.report?.report_title || 'Untitled Report'}</h4>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-semibold ${entry.status === 'sent' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                {entry.status === 'sent' ? 'Sent' : 'Draft'}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                              <span className="flex items-center gap-1"><FiCalendar className="w-3 h-3" />{formatDate(entry?.dateSent ?? '')}</span>
                              {Array.isArray(entry?.recipients) && entry.recipients.length > 0 && (
                                <span className="flex items-center gap-1 truncate"><FiMail className="w-3 h-3 flex-shrink-0" />{entry.recipients.join(', ')}</span>
                              )}
                            </div>
                          </div>
                          {expandedHistoryId === entry.id ? <FiChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" /> : <FiChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />}
                        </button>

                        {expandedHistoryId === entry.id && entry?.report && (
                          <div className="border-t border-slate-200 px-6 py-5 space-y-4 bg-slate-50/30">
                            {/* Executive Summary */}
                            <div>
                              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Executive Summary</p>
                              <div className="text-slate-700">{renderMarkdown(entry.report?.executive_summary ?? '')}</div>
                            </div>

                            {/* Metrics */}
                            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                              {[
                                { label: 'Total', value: entry.report?.key_metrics?.total_items ?? 0 },
                                { label: 'On Track', value: entry.report?.key_metrics?.on_track ?? 0 },
                                { label: 'At Risk', value: entry.report?.key_metrics?.at_risk ?? 0 },
                                { label: 'Delayed', value: entry.report?.key_metrics?.delayed ?? 0 },
                                { label: 'Completed', value: entry.report?.key_metrics?.completed ?? 0 },
                                { label: 'Health', value: entry.report?.key_metrics?.health_score ?? 'N/A' },
                              ].map((m, idx) => (
                                <div key={idx} className="text-center p-2 bg-white rounded-lg border border-slate-200">
                                  <p className="text-[10px] text-slate-500 font-medium">{m.label}</p>
                                  <p className="text-sm font-bold text-slate-900">{m.value}</p>
                                </div>
                              ))}
                            </div>

                            {/* On Track */}
                            {(Array.isArray(entry.report?.on_track_section) ? entry.report.on_track_section : []).length > 0 && (
                              <div>
                                <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider mb-1">On Track ({(Array.isArray(entry.report?.on_track_section) ? entry.report.on_track_section : []).length})</p>
                                {(Array.isArray(entry.report?.on_track_section) ? entry.report.on_track_section : []).map((it, i) => (
                                  <p key={i} className="text-sm text-slate-600 ml-3">- {it?.feature_name ?? ''}: {it?.status_note ?? ''}</p>
                                ))}
                              </div>
                            )}

                            {/* At Risk */}
                            {(Array.isArray(entry.report?.at_risk_section) ? entry.report.at_risk_section : []).length > 0 && (
                              <div>
                                <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider mb-1">At Risk ({(Array.isArray(entry.report?.at_risk_section) ? entry.report.at_risk_section : []).length})</p>
                                {(Array.isArray(entry.report?.at_risk_section) ? entry.report.at_risk_section : []).map((it, i) => (
                                  <p key={i} className="text-sm text-slate-600 ml-3">- {it?.feature_name ?? ''}: {it?.risk_description ?? ''}</p>
                                ))}
                              </div>
                            )}

                            {/* Delayed */}
                            {(Array.isArray(entry.report?.delayed_section) ? entry.report.delayed_section : []).length > 0 && (
                              <div>
                                <p className="text-[11px] font-semibold text-red-700 uppercase tracking-wider mb-1">Delayed ({(Array.isArray(entry.report?.delayed_section) ? entry.report.delayed_section : []).length})</p>
                                {(Array.isArray(entry.report?.delayed_section) ? entry.report.delayed_section : []).map((it, i) => (
                                  <p key={i} className="text-sm text-slate-600 ml-3">- {it?.feature_name ?? ''}: {it?.delay_reason ?? ''}</p>
                                ))}
                              </div>
                            )}

                            {/* Completed */}
                            {(Array.isArray(entry.report?.completed_section) ? entry.report.completed_section : []).length > 0 && (
                              <div>
                                <p className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider mb-1">Completed ({(Array.isArray(entry.report?.completed_section) ? entry.report.completed_section : []).length})</p>
                                {(Array.isArray(entry.report?.completed_section) ? entry.report.completed_section : []).map((it, i) => (
                                  <p key={i} className="text-sm text-slate-600 ml-3">- {it?.feature_name ?? ''}: {it?.completion_note ?? ''}</p>
                                ))}
                              </div>
                            )}

                            {/* Next Steps */}
                            {(Array.isArray(entry.report?.next_steps) ? entry.report.next_steps : []).length > 0 && (
                              <div>
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Next Steps</p>
                                {(Array.isArray(entry.report?.next_steps) ? entry.report.next_steps : []).map((step, i) => (
                                  <p key={i} className="text-sm text-slate-600 ml-3">- {step}</p>
                                ))}
                              </div>
                            )}

                            {/* Closing Note */}
                            {entry.report?.closing_note && (
                              <div>
                                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Closing Note</p>
                                <div className="text-slate-700">{renderMarkdown(entry.report.closing_note)}</div>
                              </div>
                            )}

                            {/* Open in Review */}
                            <div className="pt-2 flex gap-2">
                              <button onClick={() => { setCurrentReport(entry.report); setEmailSubject(entry?.subject || entry?.report?.report_title || ''); setScreen('report-review') }} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
                                <FiExternalLink className="w-3.5 h-3.5" />
                                Open in Review
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>

        {/* ====== ADD/EDIT SLIDE-OVER ====== */}
        <SlideOver open={slideOverOpen} onClose={() => setSlideOverOpen(false)} title={editingItem ? `Edit: ${editingItem.featureName}` : 'Add Roadmap Item'}>
          <div className="space-y-5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Feature Name *</label>
              <input type="text" value={formData.featureName} onChange={e => setFormData(prev => ({ ...prev, featureName: e.target.value }))} placeholder="e.g. User Authentication v2" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder:text-slate-400" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
              <textarea value={formData.description} onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))} placeholder="Brief description of the feature or deliverable..." rows={3} className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder:text-slate-400 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Status</label>
                <select value={formData.status} onChange={e => setFormData(prev => ({ ...prev, status: e.target.value as RoadmapItem['status'] }))} className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white">
                  <option value="on-track">On Track</option>
                  <option value="at-risk">At Risk</option>
                  <option value="delayed">Delayed</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Priority</label>
                <select value={formData.priority} onChange={e => setFormData(prev => ({ ...prev, priority: e.target.value as RoadmapItem['priority'] }))} className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300 bg-white">
                  <option value="P0">P0 - Critical</option>
                  <option value="P1">P1 - High</option>
                  <option value="P2">P2 - Medium</option>
                  <option value="P3">P3 - Low</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Owner</label>
              <input type="text" value={formData.owner} onChange={e => setFormData(prev => ({ ...prev, owner: e.target.value }))} placeholder="e.g. Alice Chen" className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder:text-slate-400" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Start Date</label>
                <input type="date" value={formData.startDate} onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))} className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Target Date</label>
                <input type="date" value={formData.targetDate} onChange={e => setFormData(prev => ({ ...prev, targetDate: e.target.value }))} className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Notes</label>
              <textarea value={formData.notes} onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))} placeholder="Additional context, blockers, dependencies..." rows={3} className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder:text-slate-400 resize-none" />
            </div>
            <div className="flex gap-3 pt-4 border-t border-slate-200">
              <button onClick={saveItem} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-colors shadow-md">
                {editingItem ? <FiEdit className="w-4 h-4" /> : <FiPlus className="w-4 h-4" />}
                {editingItem ? 'Update Item' : 'Add Item'}
              </button>
              <button onClick={() => setSlideOverOpen(false)} className="px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">Cancel</button>
            </div>
          </div>
        </SlideOver>

        {/* ====== DELETE CONFIRM ====== */}
        <ConfirmModal
          open={deleteConfirmId !== null}
          title="Delete Item"
          message={`Are you sure you want to delete "${items.find(it => it.id === deleteConfirmId)?.featureName ?? 'this item'}"? This action cannot be undone.`}
          onConfirm={() => { if (deleteConfirmId) deleteItem(deleteConfirmId) }}
          onCancel={() => setDeleteConfirmId(null)}
          confirmLabel="Delete"
        />

        {/* ====== SEND EMAIL CONFIRM ====== */}
        <ConfirmModal
          open={showSendConfirm}
          title="Send Report via Gmail"
          message={`Send this report to ${recipientEmails.join(', ')}?`}
          onConfirm={executeSendEmail}
          onCancel={() => setShowSendConfirm(false)}
          confirmLabel="Send"
          loading={sendingEmail}
        />
      </div>
    </PageErrorBoundary>
  )
}
