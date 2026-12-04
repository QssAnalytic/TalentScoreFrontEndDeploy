import { ReactNode, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import useAuth from 'hooks/useAuth'
import { useTestStatus } from 'components/AppShell/AppShell'
import { DEFAULT_SEGMENT, SegmentId, STEP_META, StepId, detectSegment, isAdmin, segmentById } from 'tests/segments'
import { SCHOLARSHIPS, courses, growth, leadership, learningStyle, majors, plan, professions, riasecCareers, strengths, universities } from './recommend'

type SectionId = 'professions' | 'majors' | 'universities' | 'learning' | 'strengths' | 'leadership' | 'growth' | 'masters' | 'courses' | 'plan'

const SECTIONS_FOR: Record<SegmentId, SectionId[]> = {
	pupil: ['professions', 'majors', 'universities', 'learning', 'strengths'],
	student: ['professions', 'strengths', 'masters', 'courses'],
	seeker: ['professions', 'strengths', 'courses'],
	pro: ['growth', 'leadership', 'courses', 'plan', 'professions']
}
const ALL: SectionId[] = ['professions', 'majors', 'universities', 'learning', 'strengths', 'leadership', 'growth', 'masters', 'courses', 'plan']

// Which finished tests each section needs (any one of `any`, all of `all`).
const NEEDS: Record<SectionId, { any?: StepId[]; all?: StepId[] }> = {
	professions: { any: ['riasec', 'iq', 'mbti', 'ennea', 'talent'] },
	majors: { any: ['riasec', 'mbti', 'iq'] },
	universities: { any: ['riasec', 'mbti', 'iq'] },
	learning: { all: ['mbti'] },
	strengths: { all: ['mbti'] },
	leadership: { all: ['mbti'] },
	growth: { any: ['riasec', 'iq', 'mbti'] },
	masters: { any: ['riasec', 'mbti', 'iq'] },
	courses: { any: ['riasec', 'iq', 'mbti', 'talent'] },
	plan: { any: ['riasec', 'iq', 'mbti'] }
}
const TITLES: Record<SectionId, string> = {
	professions: 'Peşə tövsiyələri',
	majors: 'İxtisas tövsiyəsi',
	universities: 'Universitet tövsiyəsi',
	learning: 'Öyrənmə tərzi',
	strengths: 'Güclü tərəflər və komanda rolu',
	leadership: 'Liderlik və idarəetmə tərzi',
	growth: 'Yüksəliş və ya sahə dəyişikliyi',
	masters: 'Magistratura və təqaüdlər',
	courses: 'Kurs və sertifikat tövsiyəsi',
	plan: '12 aylıq inkişaf planı'
}

const Card = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
	<section id={id} className="scroll-mt-24 rounded-2xl bg-white border border-[#E5E7EB] p-5 sm:p-7 flex flex-col gap-4" aria-labelledby={`${id}-t`}>
		<h2 id={`${id}-t`} className="text-[20px] font-extrabold">
			{title}
		</h2>
		{children}
	</section>
)
const Bullets = ({ items }: { items: string[] }) => (
	<ul className="flex flex-col gap-2">
		{items.map(t => (
			<li key={t} className="flex gap-2.5 text-[15px] leading-relaxed">
				<span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#12B886] shrink-0" aria-hidden="true" />
				{t}
			</li>
		))}
	</ul>
)
const Chip = ({ children, tint = '#F3F4F6', ink = '#111' }: { children: ReactNode; tint?: string; ink?: string }) => (
	<span className="inline-flex items-center rounded-full px-3 py-1.5 text-[13px] font-semibold" style={{ background: tint, color: ink }}>
		{children}
	</span>
)

export default function Recommendations() {
	const { user } = useAuth()
	const status = useTestStatus()
	const done = status.done as Record<string, boolean>
	const r = status.results
	const loc = useLocation()
	const admin = isAdmin(user)
	const segId = detectSegment(user, r as any) || DEFAULT_SEGMENT
	const seg = segmentById(segId)!
	const shown = admin ? ALL : SECTIONS_FOR[segId]

	useEffect(() => {
		const id = loc.hash.replace('#', '')
		if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
	}, [loc.hash])

	const ready = (s: SectionId) => {
		const n = NEEDS[s]
		return (!n.all || n.all.every(t => done[t])) && (!n.any || n.any.some(t => done[t]))
	}
	const missing = (s: SectionId): StepId[] => {
		const n = NEEDS[s]
		return (n.all || []).filter(t => !done[t]).concat(n.any && !n.any.some(t => done[t]) ? [n.any[0]] : [])
	}
	const order = seg.steps.map(s => s.id)
	const numberOf = (t: StepId) => order.indexOf(t) + 1

	const Locked = ({ s }: { s: SectionId }) => (
		<div className="flex flex-wrap items-center gap-2 text-[14px] text-[#6B7280]">
			Açmaq üçün bitirin:
			{missing(s).map(t => (
				<Link key={t} to={STEP_META[t].to} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] py-1 pl-1 pr-3 font-bold text-[#111] hover:border-[#111]">
					<span className="w-5 h-5 rounded-full grid place-items-center text-white text-[11px] font-extrabold" style={{ background: STEP_META[t].color }}>
						{numberOf(t) || '•'}
					</span>
					{STEP_META[t].label}
				</Link>
			))}
		</div>
	)

	const body: Record<SectionId, () => ReactNode> = {
		professions: () => {
			const list = professions(r, 8)
			const extra = riasecCareers(r).filter(c => !list.some(p => p.name.toLowerCase().includes(c.toLowerCase().split(' ')[0])))
			return (
				<>
					<ol className="flex flex-col divide-y divide-[#F1F3F5]">
						{list.map((p, i) => (
							<li key={p.name} className="py-3 flex gap-4 items-start">
								<span className="w-7 text-[15px] font-extrabold text-[#8B93A1] tabular-nums">{i + 1}</span>
								<div className="flex-1">
									<p className="font-bold text-[16px]">
										{p.name} <span className="font-medium text-[13px] text-[#8B93A1]">· {p.field}</span>
									</p>
									{p.reasons.length > 0 && <p className="text-[13px] text-[#6B7280] mt-0.5">{p.reasons.join(' · ')}</p>}
								</div>
								<span className="text-[15px] font-extrabold text-[#0B6B4F] tabular-nums">{p.score}%</span>
							</li>
						))}
					</ol>
					{extra.length > 0 && (
						<div>
							<p className="text-[13px] font-bold text-[#6B7280] mb-2">Karyera maraqlarınıza görə digər peşələr</p>
							<div className="flex flex-wrap gap-2">
								{extra.map(c => (
									<Chip key={c} tint="#E3FAFC" ink="#0B7285">
										{c}
									</Chip>
								))}
							</div>
						</div>
					)}
				</>
			)
		},
		majors: () => (
			<ul className="grid gap-2.5 sm:grid-cols-2">
				{majors(r, 8).map(m => (
					<li key={m.name} className="rounded-xl border border-[#E5E7EB] p-3.5">
						<p className="font-bold">{m.name}</p>
						<p className="text-[13px] text-[#6B7280]">{m.why.slice(0, 2).join(' · ')}</p>
					</li>
				))}
			</ul>
		),
		universities: () => {
			const list = universities(majors(r, 8))
			return (
				<>
					<div className="flex flex-col gap-3">
						<p className="text-[13px] font-bold text-[#6B7280]">Azərbaycanda</p>
						{list.length ? (
							list.map(x => (
								<div key={x.major} className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
									<span className="font-bold min-w-[180px]">{x.major}</span>
									<span className="flex flex-wrap gap-1.5">
										{x.unis.map(u => (
											<Chip key={u} tint="#E6FCF5" ink="#087F5B">
												{u}
											</Chip>
										))}
									</span>
								</div>
							))
						) : (
							<p className="text-[14px] text-[#6B7280]">İxtisaslarınız üçün universitet siyahısı hazırlanır.</p>
						)}
					</div>
					<div className="flex flex-col gap-2">
						<p className="text-[13px] font-bold text-[#6B7280]">Xaricdə — təqaüd proqramları</p>
						<ul className="grid gap-2 sm:grid-cols-3">
							{SCHOLARSHIPS.bachelor.map(s => (
								<li key={s.name} className="rounded-xl bg-[#EDF2FF] p-3">
									<p className="font-bold text-[#364FC7]">{s.name}</p>
									<p className="text-[13px] text-[#4B5563]">
										{s.where} — {s.note}
									</p>
								</li>
							))}
						</ul>
					</div>
				</>
			)
		},
		learning: () => <Bullets items={learningStyle(r)} />,
		strengths: () => {
			const s = strengths(r)
			return (
				<>
					<div className="flex flex-wrap gap-2">
						{s.list.map(x => (
							<Chip key={x} tint="#F3F0FF" ink="#5F3DC4">
								{x}
							</Chip>
						))}
					</div>
					{s.team && <p className="text-[15px] leading-relaxed text-[#374151]">{s.team}</p>}
				</>
			)
		},
		leadership: () => {
			const l = leadership(r)
			return (
				<>
					{l.text && <p className="text-[15px] leading-relaxed text-[#374151]">{l.text}</p>}
					{l.ennea && <p className="text-[14px] text-[#A61E4D]">Enneaqram motivasiyanız — {l.ennea}</p>}
					{l.tips.length > 0 && <Bullets items={l.tips} />}
				</>
			)
		},
		growth: () => {
			const g = growth(r)
			return (
				<>
					{g.current && (
						<p className="text-[14px] text-[#6B7280]">
							Cari işiniz: <b className="text-[#111]">{g.current}</b>
						</p>
					)}
					<p className="text-[15px] leading-relaxed">{g.text}</p>
					<div className="flex flex-wrap gap-2">
						{g.targets.map(t => (
							<Chip key={t} tint={g.mode === 'switch' ? '#FFF4E6' : '#EBFBEE'} ink={g.mode === 'switch' ? '#C2410C' : '#2B8A3E'}>
								{t}
							</Chip>
						))}
					</div>
				</>
			)
		},
		masters: () => (
			<>
				<div className="flex flex-wrap gap-2">
					{majors(r, 6).map(m => (
						<Chip key={m.name} tint="#E3FAFC" ink="#0B7285">
							{m.name}
						</Chip>
					))}
				</div>
				<ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
					{SCHOLARSHIPS.master.map(s => (
						<li key={s.name} className="rounded-xl bg-[#EDF2FF] p-3">
							<p className="font-bold text-[#364FC7]">{s.name}</p>
							<p className="text-[13px] text-[#4B5563]">
								{s.where} — {s.note}
							</p>
						</li>
					))}
				</ul>
			</>
		),
		courses: () => (
			<ul className="grid gap-2.5 sm:grid-cols-2">
				{courses(r).map(c => (
					<li key={c.name} className="rounded-xl border border-[#E5E7EB] p-3.5">
						<p className="font-bold">{c.name}</p>
						<p className="text-[13px] text-[#6B7280]">{c.why}</p>
					</li>
				))}
			</ul>
		),
		plan: () => (
			<ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				{plan(r).map((q, i) => (
					<li key={q.q} className="rounded-xl p-4" style={{ background: ['#E6FCF5', '#EDF2FF', '#FFF4E6', '#FFF0F6'][i] }}>
						<p className="font-extrabold mb-2">{q.q}</p>
						<ul className="flex flex-col gap-1.5 text-[14px]">
							{q.items.map(t => (
								<li key={t}>{t}</li>
							))}
						</ul>
					</li>
				))}
			</ol>
		)
	}

	return (
		<div className="px-6 py-10 lg:px-12 font-manrope text-[#111]">
			<div className="max-w-[1120px] mx-auto flex flex-col gap-5">
				<div>
					<Link to="/profile" className="text-[14px] font-semibold text-[#6B7280] hover:text-[#111]">
						← Profil
					</Link>
					<h1 className="text-[28px] font-extrabold mt-2">Tövsiyələr</h1>
					<p className="text-[15px] text-[#6B7280]">
						Test nəticələrinizə əsasən hazırlanıb · Seqment: <b className="text-[#111]">{seg.name}</b>
						{admin && <span className="ml-2 text-[12px] font-bold text-[#5F3DC4] bg-[#F3F0FF] rounded-full px-2.5 py-0.5">Admin: bütün bölmələr</span>}
					</p>
				</div>
				{shown.map(s => (
					<Card key={s} id={s} title={TITLES[s]}>
						{ready(s) ? body[s]() : <Locked s={s} />}
					</Card>
				))}
			</div>
		</div>
	)
}
