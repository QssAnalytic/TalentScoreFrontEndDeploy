import { useState } from 'react'
import { Link } from 'react-router-dom'
import { saveResults, UserResults } from 'tests/store'
import { TESTS } from 'tests/registry'
import { ASK_OPTIONS, DEFAULT_SEGMENT, REWARD_STYLE, Reward, SEGMENTS, Segment, SegmentId, STEP_META, StepId, detectSegment, isAdmin, segmentById } from 'tests/segments'

// Profile page: the person's steps (numbered, one colour each), what every step
// gives, and the stage roadmap of their segment. Admins can switch segments.

type StepStatus = 'done' | 'progress' | 'todo' | 'locked'
const STATUS_LABEL: Record<StepStatus, string> = { done: 'Tamamlanıb', progress: 'Davam edir', todo: 'Başlanmayıb', locked: 'Kilidli' }

export const StatusIcon = ({ status, small }: { status: StepStatus; small?: boolean }) => {
	const style: Record<StepStatus, string> = {
		done: 'bg-[#12B886] text-white',
		progress: 'bg-[#FFF4DB] text-[#D98A00] border-[1.5px] border-[#F59F00]',
		todo: 'bg-white text-[#8B93A1] border-[1.5px] border-dashed border-[#AEB5C1]',
		locked: 'bg-[#F3F4F6] text-[#9AA1AC]'
	}
	const paths: Record<StepStatus, JSX.Element> = {
		done: <path d="M5 12l5 5L20 7" />,
		progress: <path d="M9 6v12M15 6v12" />,
		todo: <path d="M8 5.5v13l11-6.5z" />,
		locked: (
			<>
				<rect x="5" y="11" width="14" height="9" rx="2" />
				<path d="M8 11V8a4 4 0 0 1 8 0v3" />
			</>
		)
	}
	const s = small ? 12 : 14
	return (
		<span className={`${small ? 'w-5 h-5' : 'w-[26px] h-[26px]'} shrink-0 rounded-full grid place-items-center box-border ${style[status]}`} role="img" aria-label={STATUS_LABEL[status]}>
			<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
				{paths[status]}
			</svg>
		</span>
	)
}

const Num = ({ n, color, size = 22 }: { n: number; color: string; size?: number }) => (
	<span className="shrink-0 rounded-full grid place-items-center text-white font-extrabold tabular-nums" style={{ width: size, height: size, background: color, fontSize: size * 0.52 }} aria-hidden="true">
		{n}
	</span>
)

const ICONS: Record<string, JSX.Element> = {
	file: <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4" />,
	cert: (
		<>
			<circle cx="12" cy="9" r="5" />
			<path d="M9 13.5L7.5 21 12 18.5 16.5 21 15 13.5" />
		</>
	),
	id: (
		<>
			<rect x="3" y="5" width="18" height="14" rx="2" />
			<circle cx="9" cy="11" r="2" />
			<path d="M6.5 16c.6-1.4 1.5-2 2.5-2s1.9.6 2.5 2M14 10h4M14 14h3" />
		</>
	),
	bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />,
	school: <path d="M3 9l9-5 9 5-9 5-9-5zM7 11.5V16c1.5 1.3 3.2 2 5 2s3.5-.7 5-2v-4.5" />,
	briefcase: (
		<>
			<rect x="3" y="7" width="18" height="13" rx="2" />
			<path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" />
		</>
	),
	books: <path d="M5 4h4v16H5zM10 4h4v16h-4zM15.5 4.5l3.8 1 -3.6 15-3.9-1" />
}
const RewardIcon = ({ kind, color }: { kind: Reward['kind']; color: string }) => (
	<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
		{ICONS[REWARD_STYLE[kind].icon]}
	</svg>
)

interface Props {
	user: any
	results: UserResults & { segment?: string }
	done: Record<string, boolean>
	started: Record<string, boolean>
	career: { profile?: any; applications: any[]; subscription?: any }
}

export default function Journey({ user, results, done, started, career }: Props) {
	const admin = isAdmin(user)
	const detected = detectSegment(user, results)
	const own: SegmentId = detected || DEFAULT_SEGMENT
	const [preview, setPreview] = useState<SegmentId | null>(null) // admin only
	const [asking, setAsking] = useState(false)
	const seg: Segment = segmentById(admin && preview ? preview : own)!

	const stepDone = (id: StepId) =>
		id === 'profile' ? !!career.profile : id === 'jobs' ? career.applications.length > 0 : id === 'auto' ? !!career.subscription?.active : !!done[id]

	const steps = seg.steps.map((s, i) => {
		const meta = STEP_META[s.id]
		const test = TESTS.find(t => t.id === s.id)
		const prog = (results.progress || {})[s.id]
		const answered = prog?.answers ? Object.keys(prog.answers).length : 0
		const total = test ? parseInt(test.questions, 10) || 0 : 0
		const isDone = stepDone(s.id)
		const prev = seg.steps[i - 1]
		const careerStep = !test
		const status: StepStatus = isDone
			? 'done'
			: test && started[s.id]
			? 'progress'
			: careerStep && prev && !TESTS.find(t => t.id === prev.id) && !stepDone(prev.id)
			? 'locked'
			: 'todo'
		const pct = status === 'progress' && total ? Math.min(100, Math.round((answered / total) * 100)) : status === 'progress' ? 30 : 0
		return { ...s, n: i + 1, meta, test, status, answered, total, pct }
	})
	const byId = Object.fromEntries(steps.map(s => [s.id, s]))
	const doneCount = steps.filter(s => s.status === 'done').length
	const allTestsDone = steps.filter(s => s.test).every(s => s.status === 'done')

	const choose = (id: SegmentId) => {
		saveResults(user?.email, { segment: id } as any)
		setAsking(false)
	}

	return (
		<div className="flex flex-col gap-10 font-manrope text-[#111]">
			{/* segment line / admin switcher */}
			<section className="rounded-2xl bg-white border border-[#E5E7EB] p-5 sm:p-6 flex flex-col gap-3" aria-label="Seqment">
				{admin && (
					<>
						<span className="self-start text-[12px] font-bold text-[#5F3DC4] bg-[#F3F0FF] rounded-full px-3 py-1">Admin görünüşü — bu düymələri yalnız siz görürsünüz</span>
						<div className="flex flex-wrap gap-2" role="tablist" aria-label="Seqmentlər">
							{SEGMENTS.map(s => {
								const on = s.id === seg.id
								return (
									<button
										key={s.id}
										type="button"
										role="tab"
										aria-selected={on}
										onClick={() => setPreview(s.id)}
										className={`rounded-full border-[1.5px] px-4 py-2 text-[14px] font-bold flex items-center gap-2 transition-colors ${on ? 'bg-[#111] border-[#111] text-white' : 'bg-white border-[#E5E7EB] hover:border-[#111]'}`}
									>
										{s.name}
										<span className={`text-[12px] font-semibold ${on ? 'text-[#C5CAD3]' : 'text-[#8B93A1]'}`}>{s.age}</span>
									</button>
								)
							})}
						</div>
					</>
				)}
				<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
					<p className="text-[15px]">
						<span className="text-[#6B7280]">{admin && preview && preview !== own ? 'Baxılan seqment:' : 'Sizin seqmentiniz:'}</span> <b>{seg.name}</b> <span className="text-[#8B93A1]">· {seg.age}</span>
					</p>
					{!admin && (
						<button type="button" onClick={() => setAsking(a => !a)} className="text-[13px] font-semibold text-[#0B6B4F] hover:underline">
							{asking ? 'Bağla' : 'Dəyiş'}
						</button>
					)}
				</div>
				<p className="text-[14px] text-[#6B7280] -mt-1">{seg.who}</p>
				{(asking || (!admin && !detected)) && (
					<div className="flex flex-col gap-2 pt-1">
						<p className="text-[14px] font-semibold">{detected ? 'Hazırda kimsiniz?' : 'Sizə uyğun yolu göstərək — hazırda kimsiniz?'}</p>
						<div className="flex flex-wrap gap-2">
							{ASK_OPTIONS.map(([id, label]) => (
								<button
									key={id}
									type="button"
									onClick={() => choose(id)}
									className={`rounded-full border-[1.5px] px-4 py-2 text-[14px] font-medium ${own === id && detected ? 'border-[#12B886] bg-[#E6F8F1] text-[#0B6B4F]' : 'border-[#E5E7EB] hover:border-[#12B886]'}`}
								>
									{label}
								</button>
							))}
						</div>
					</div>
				)}
				{seg.id === 'pupil' && <p className="text-[13px] text-[#B26B00]">16 yaşdan kiçiksinizsə, testlərə valideyninizin razılığı ilə başlayın.</p>}
			</section>

			{/* steps */}
			<section className="rounded-2xl bg-white border border-[#E5E7EB] p-6 flex flex-col gap-5" aria-label="Test zənciri">
				<div className="flex flex-wrap items-end justify-between gap-4">
					<p className="flex items-baseline gap-2">
						<span className="text-[44px] font-extrabold leading-none tabular-nums">{doneCount}</span>
						<span className="text-lg font-medium text-[#8B93A1]">/ {steps.length} tamamlandı</span>
					</p>
					<ul className="flex flex-wrap gap-4 text-[13px] text-[#4B5563]">
						{(['done', 'progress', 'todo', 'locked'] as const)
							.filter(k => k !== 'locked' || steps.some(s => !s.test))
							.map(k => (
								<li key={k} className="flex items-center gap-1.5">
									<StatusIcon status={k} small />
									{STATUS_LABEL[k]}
								</li>
							))}
					</ul>
				</div>
				<div className="flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount} aria-label={`${steps.length} addımdan ${doneCount}-i tamamlandı`}>
					{steps.map(s => (
						<span
							key={s.id}
							className="flex-1 h-2 rounded-full"
							style={{ background: s.status === 'done' ? '#12B886' : s.status === 'progress' ? `linear-gradient(90deg, #F59F00 ${s.pct}%, #FAD999 ${s.pct}%)` : '#D5D9E0' }}
						/>
					))}
				</div>
				<ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{steps.map(s => {
						const locked = s.status === 'locked'
						const body = (
							<>
								<span className="flex items-center gap-3">
									<Num n={s.n} color={locked ? '#B4B9C2' : s.meta.color} />
									<span className={`flex-1 text-[17px] font-bold leading-snug ${locked ? 'text-[#9AA1AC]' : ''}`}>{s.meta.label}</span>
									<StatusIcon status={s.status} />
								</span>
								{s.status === 'progress' && s.total > 0 && (
									<span className="flex items-center gap-2">
										<span className="flex-1 h-[5px] rounded-full bg-[#FAD999] overflow-hidden">
											<span className="block h-full rounded-full bg-[#F59F00]" style={{ width: `${s.pct}%` }} />
										</span>
										<span className="text-xs font-semibold text-[#B26B00] tabular-nums">
											{s.answered}/{s.total}
										</span>
									</span>
								)}
							</>
						)
						const cls = `min-h-[64px] h-full rounded-[14px] border bg-white p-4 flex flex-col justify-center gap-2.5 ${s.status === 'progress' ? 'border-[#F59F00]' : 'border-[#E5E7EB]'}`
						return (
							<li key={s.id}>
								{locked ? (
									<div className={cls} aria-disabled="true">
										{body}
									</div>
								) : (
									<Link to={s.meta.to} className={`${cls} transition-colors hover:border-[#12B886]`}>
										{body}
									</Link>
								)}
							</li>
						)
					})}
				</ol>
			</section>

			{/* what each step gives */}
			<section aria-labelledby="rewards-title" className="flex flex-col gap-4">
				<div>
					<h2 id="rewards-title" className="text-[22px] font-extrabold">
						Nə qazanırsınız
					</h2>
					<p className="text-[14px] text-[#6B7280]">Hər addımı bitirdikdə açılan nəticələr</p>
				</div>
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{steps.map(s => {
						const open = s.status === 'done'
						const prevLabel = s.n > 1 ? `${s.n - 1}-ci addımdan sonra` : ''
						return (
							<div key={s.id} className={`rounded-2xl p-4 flex flex-col gap-2.5 min-h-[150px] ${open || s.status === 'progress' ? '' : 'opacity-60'}`} style={{ background: s.meta.tint }}>
								<p className="flex items-center gap-2 text-[13px] font-bold" style={{ color: s.meta.ink }}>
									<Num n={s.n} color={s.meta.color} size={24} />
									{s.meta.label}
								</p>
								<ul className="flex flex-col gap-1.5">
									{s.rewards.map(r => (
										<li key={r.label}>
											{open ? (
												<Link to={r.to} className="flex items-center gap-2 text-[14px] font-semibold hover:underline">
													<RewardIcon kind={r.kind} color={s.meta.color} />
													{r.label}
												</Link>
											) : (
												<span className="flex items-center gap-2 text-[14px] font-semibold">
													<RewardIcon kind={r.kind} color={s.meta.color} />
													{r.label}
												</span>
											)}
										</li>
									))}
								</ul>
								<p className="mt-auto text-[13px] font-bold" style={{ color: s.meta.ink }}>
									{open
										? 'Açıqdır — üzərinə klikləyin'
										: s.status === 'progress'
										? `Davam edir${s.total ? ` — ${s.answered}/${s.total}` : ''}`
										: s.status === 'locked'
										? prevLabel
										: s.test
										? 'Testi bitirin'
										: s.id === 'profile'
										? 'Profili doldurun'
										: 'Addımı tamamlayın'}
								</p>
							</div>
						)
					})}
				</div>
			</section>

			{/* stage roadmap */}
			<section aria-labelledby="road-title" className="flex flex-col gap-4">
				<div>
					<h2 id="road-title" className="text-[22px] font-extrabold">
						Yol xəritəniz
					</h2>
					<p className="text-[14px] text-[#6B7280]">Mərhələni bitirin — nəticələri alın</p>
				</div>
				<ol className="flex flex-col">
					{seg.stages.map((st, i) => {
						const stSteps = st.steps.map(id => byId[id]).filter(Boolean)
						const stDone = stSteps.length ? stSteps.every(s => s.status === 'done') : allTestsDone
						const rewards = [...stSteps.flatMap(s => s.rewards.map(r => ({ r, open: s.status === 'done' }))), ...(st.extra || []).map(r => ({ r, open: stDone }))]
						return (
							<li key={st.title} className="grid grid-cols-[44px_1fr] gap-x-3.5">
								<div className="flex flex-col items-center">
									<span className={`w-10 h-10 rounded-full grid place-items-center font-extrabold ${stDone ? 'bg-[#12B886] text-white' : 'bg-[#111] text-white'}`} aria-hidden="true">
										{stDone ? '✓' : i + 1}
									</span>
									<span className="flex-1 w-0.5 bg-[#E5E7EB] my-1" />
								</div>
								<div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5 mb-3.5">
									<p className="text-[12px] font-bold tracking-[0.12em] uppercase text-[#8B93A1]">{i + 1}-ci mərhələ</p>
									<p className="text-[18px] font-extrabold mt-0.5 mb-3">{st.title}</p>
									<div className="grid gap-3 md:grid-cols-2">
										<div>
											<p className="text-[12px] font-bold text-[#6B7280] mb-2">Bunu bitirin</p>
											<div className="flex flex-wrap gap-1.5">
												{stSteps.length ? (
													stSteps.map(s => (
														<Link key={s.id} to={s.meta.to} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] py-1 pl-1 pr-3 text-[13px] font-bold hover:border-[#111]">
															<Num n={s.n} color={s.status === 'locked' ? '#B4B9C2' : s.meta.color} size={20} />
															{s.meta.label}
															{s.status === 'done' && <span className="text-[#12B886]">✓</span>}
														</Link>
													))
												) : (
													<span className="text-[13px] text-[#6B7280]">{st.note}</span>
												)}
											</div>
										</div>
										<div>
											<p className="text-[12px] font-bold text-[#6B7280] mb-2">Bunları alın</p>
											<div className="flex flex-wrap gap-1.5">
												{rewards.map(({ r, open }) => {
													const style = REWARD_STYLE[r.kind]
													const inner = (
														<>
															<RewardIcon kind={r.kind} color={style.ink} />
															{r.label}
														</>
													)
													const cls = `inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[13px] font-semibold ${open ? '' : 'opacity-55'}`
													return open ? (
														<Link key={r.label} to={r.to} className={`${cls} hover:underline`} style={{ background: style.tint, color: style.ink }}>
															{inner}
														</Link>
													) : (
														<span key={r.label} className={cls} style={{ background: style.tint, color: style.ink }}>
															{inner}
														</span>
													)
												})}
											</div>
										</div>
									</div>
								</div>
							</li>
						)
					})}
					<li className="grid grid-cols-[44px_1fr] gap-x-3.5">
						<span className="w-10 h-10 rounded-full grid place-items-center bg-[#12B886] text-white" aria-hidden="true">
							★
						</span>
						<div className="rounded-2xl bg-[#111] text-white p-4 sm:p-5 flex flex-col gap-3">
							<p className="font-bold">Hamısını bitirdikdə: {seg.final.text}</p>
							<div className="flex flex-wrap gap-2">
								{seg.final.rewards.map(r =>
									allTestsDone ? (
										<Link key={r.label} to={r.to} className="rounded-full bg-white text-[#111] px-3.5 py-1.5 text-[13px] font-bold hover:bg-[#E6F8F1]">
											{r.label} →
										</Link>
									) : (
										<span key={r.label} className="rounded-full border border-white/30 px-3.5 py-1.5 text-[13px] font-semibold text-white/70">
											{r.label}
										</span>
									)
								)}
							</div>
						</div>
					</li>
				</ol>
			</section>
		</div>
	)
}
