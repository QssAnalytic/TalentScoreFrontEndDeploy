import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from 'hooks/useAuth'
import { axiosPrivateInstance } from 'axioss'
import { clearProgress, loadResults, saveProgress, saveResults } from 'tests/store'
import { STAGES, StageId, TalentAnswers, countAll, countStage, emptyAnswers, mergeCv, normalize, stageComplete } from './model'
import { CertStage, CreativeStage, DigitalStage, EducationStage, LanguageStage, SportStage, StageProps, WorkStage } from './stages'
import { STATUS_LABEL, StatusIcon, StepStatus } from './ui'
import { summarize } from './summary'

const FORMS: Record<StageId, (p: StageProps) => JSX.Element> = {
	education: EducationStage,
	languages: LanguageStage,
	work: WorkStage,
	digital: DigitalStage,
	certs: CertStage,
	creative: CreativeStage,
	sport: SportStage
}

const REVIEW = STAGES.length // index of the review step

interface Saved {
	data?: TalentAnswers
	stage?: number
	answers?: Record<string, true> // completed stages (read by the profile page)
	cv?: { found: number; remaining: number; file: string }
}

export default function TalentRun() {
	const { user } = useAuth()
	const email = user?.email
	const nav = useNavigate()
	const saved: Saved = useMemo(() => loadResults(email).progress?.talent || {}, [email])
	const [a, setA] = useState<TalentAnswers>(() => normalize(saved.data || emptyAnswers()))
	const [step, setStep] = useState<number>(() => Math.min(saved.stage ?? 0, REVIEW))
	const [miss, setMiss] = useState(false)
	const [cv, setCv] = useState<Saved['cv']>(saved.cv)
	const [savedAt, setSavedAt] = useState<number | null>(null)
	const [busy, setBusy] = useState(false)
	const [error, setError] = useState('')
	const topRef = useRef<HTMLDivElement>(null)
	const touched = useRef(false)

	const update = useCallback((fn: (d: TalentAnswers) => void) => {
		touched.current = true
		setA(prev => {
			const d: TalentAnswers = JSON.parse(JSON.stringify(prev))
			fn(d)
			return d
		})
	}, [])

	// Autosave every change, so the person can leave and continue at the same place.
	useEffect(() => {
		if (!email || (!touched.current && !saved.data)) return
		const done = Object.fromEntries(STAGES.filter(s => stageComplete(a, s.id)).map(s => [s.id, true])) as Record<string, true>
		saveProgress(email, 'talent', { data: a, stage: step, answers: done, cv } as Saved)
		setSavedAt(Date.now())
	}, [a, step, cv, email])

	const counts = useMemo(() => countAll(a), [a])
	const status = (id: StageId): StepStatus => {
		const [x, t] = counts.per[id]
		return t > 0 && x === t ? 'done' : x > 0 ? 'progress' : 'todo'
	}
	const doneCount = STAGES.filter(s => status(s.id) === 'done').length

	const go = (i: number) => {
		setMiss(false)
		setError('')
		setStep(i)
		requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
	}
	const next = () => {
		const id = STAGES[step].id
		if (!stageComplete(a, id)) {
			setMiss(true)
			requestAnimationFrame(() => document.querySelector('[data-missing="true"], .ring-2')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
			return
		}
		go(step + 1)
	}

	// ------------------------------------------------------------- CV import
	const fileRef = useRef<HTMLInputElement>(null)
	const [cvBusy, setCvBusy] = useState(false)
	const [cvError, setCvError] = useState('')
	const onCv = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const f = e.target.files?.[0]
		e.target.value = ''
		if (!f) return
		setCvError('')
		if (!/\.(pdf|docx|txt)$/i.test(f.name)) return setCvError('PDF, DOCX və ya TXT faylı seçin.')
		if (f.size > 8 * 1024 * 1024) return setCvError('Fayl 8 MB-dan böyük olmamalıdır.')
		setCvBusy(true)
		try {
			const form = new FormData()
			form.append('file', f)
			const { data } = await axiosPrivateInstance.post('user/cv-extract/', form, { headers: { 'Content-Type': 'multipart/form-data' } })
			const before = countAll(a).answered
			const merged = mergeCv(a, data?.answers)
			const after = countAll(merged)
			touched.current = true
			setA(merged)
			setCv({ found: Math.max(0, after.answered - before), remaining: after.total - after.answered, file: f.name })
			if (after.answered === before) setCvError('CV-dən yeni cavab tapılmadı. Sualları özünüz doldurun.')
		} catch (err: any) {
			const code = err?.response?.data?.detail
			setCvError(code === 'unreadable' || code === 'unsupported' ? 'Bu faylı oxumaq mümkün olmadı. Başqa PDF və ya DOCX sınayın.' : 'CV yüklənmədi. Bir az sonra yenidən cəhd edin.')
		} finally {
			setCvBusy(false)
		}
	}

	// ------------------------------------------------------------- submit
	const allDone = doneCount === STAGES.length
	const submit = async () => {
		if (!allDone || busy) return
		setBusy(true)
		setError('')
		try {
			const { data } = await axiosPrivateInstance.post('user/talent-score-v2/', { answers: a })
			saveResults(email, { talent: { data: data.data, report_key: data.report_key, date: new Date().toISOString(), answers: a as any } })
			clearProgress(email, 'talent')
			nav('/profile/report')
		} catch (err: any) {
			setError(err?.response?.status === 403 ? 'Bu hesab üçün talant hesabatı artıq yaradılıb.' : 'Nəticə hesablanmadı. İnternet bağlantınızı yoxlayıb yenidən cəhd edin.')
		} finally {
			setBusy(false)
		}
	}

	const Form = step < REVIEW ? FORMS[STAGES[step].id] : null
	const [sx, st] = step < REVIEW ? countStage(a, STAGES[step].id) : [0, 0]

	return (
		<div className="flex flex-col gap-5 font-manrope text-[#111]" ref={topRef}>
			{/* CV import */}
			<div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:p-5 flex flex-wrap items-center gap-4">
				<span className="w-10 h-10 rounded-full bg-[#E6F8F1] text-[#0B6B4F] grid place-items-center shrink-0" aria-hidden="true">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
						<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
						<path d="M14 3v5h5M12 18v-6M9 15l3-3 3 3" />
					</svg>
				</span>
				<div className="flex-1 min-w-[220px]">
					{cv ? (
						<>
							<p className="font-bold text-[15px]">
								CV-dən <span className="text-[#0B6B4F]">{cv.found} sualın</span> cavabı tapıldı · <span className={cv.remaining ? 'text-[#B26B00]' : 'text-[#0B6B4F]'}>{counts.total - counts.answered} sual qalıb</span>
							</p>
							<p className="text-[13px] text-[#6B7280]">{cv.file} — tapılan cavabları yoxlayın, qalanları doldurun.</p>
						</>
					) : (
						<>
							<p className="font-bold text-[15px]">CV-nizi yükləyin — cavabların bir hissəsini avtomatik dolduraq</p>
							<p className="text-[13px] text-[#6B7280]">PDF, DOCX və ya TXT, 8 MB-a qədər. Fayl saxlanılmır, yalnız oxunur.</p>
						</>
					)}
					{cvError && <p className="text-[13px] text-[#C2410C] mt-1">{cvError}</p>}
				</div>
				<input ref={fileRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={onCv} />
				<button type="button" disabled={cvBusy} onClick={() => fileRef.current?.click()} className="rounded-full border-[1.5px] border-[#111] px-5 py-2.5 text-[14px] font-semibold hover:bg-[#111] hover:text-white transition-colors disabled:opacity-50">
					{cvBusy ? 'Oxunur…' : cv ? 'Başqa CV yüklə' : 'CV yüklə'}
				</button>
			</div>

			{/* progress + legend */}
			<div className="flex flex-wrap items-end justify-between gap-4">
				<p className="flex items-baseline gap-2">
					<span className="text-[40px] font-extrabold leading-none tabular-nums">{doneCount}</span>
					<span className="text-[17px] font-medium text-[#8B93A1]">/ {STAGES.length} tamamlandı</span>
				</p>
				<ul className="flex flex-wrap gap-4 text-[13px] text-[#4B5563]">
					{(['done', 'progress', 'todo'] as const).map(k => (
						<li key={k} className="flex items-center gap-1.5">
							<StatusIcon status={k} small />
							{STATUS_LABEL[k]}
						</li>
					))}
				</ul>
			</div>
			<div className="flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={STAGES.length} aria-valuenow={doneCount} aria-label={`${STAGES.length} mərhələdən ${doneCount}-i tamamlandı`}>
				{STAGES.map(s => {
					const [x, t] = counts.per[s.id]
					const pct = t ? Math.round((x / t) * 100) : 0
					const stt = status(s.id)
					return <span key={s.id} className="flex-1 h-2 rounded-full" style={{ background: stt === 'done' ? '#12B886' : stt === 'progress' ? `linear-gradient(90deg,#F59F00 ${pct}%,#FAD999 ${pct}%)` : '#D5D9E0' }} />
				})}
			</div>

			{/* stage cards */}
			<div className="grid gap-2.5 grid-cols-2 lg:grid-cols-4" role="tablist" aria-label="Mərhələlər">
				{STAGES.map((s, i) => {
					const stt = status(s.id)
					const active = i === step
					return (
						<button
							key={s.id}
							type="button"
							role="tab"
							aria-selected={active}
							onClick={() => go(i)}
							className={`flex items-center gap-2.5 min-h-[56px] rounded-[14px] bg-white text-left transition-colors ${active ? 'border-2 border-[#111] px-[13px] py-[13px]' : `border ${stt === 'progress' ? 'border-[#F59F00]' : 'border-[#E5E7EB]'} p-[14px] hover:border-[#12B886]`}`}
						>
							<StatusIcon status={stt} />
							<span className="text-[15px] font-bold leading-snug">{s.name}</span>
						</button>
					)
				})}
				<button
					type="button"
					role="tab"
					aria-selected={step === REVIEW}
					onClick={() => go(REVIEW)}
					className={`flex items-center gap-2.5 min-h-[56px] rounded-[14px] bg-white text-left ${step === REVIEW ? 'border-2 border-[#111] px-[13px] py-[13px]' : 'border border-dashed border-[#AEB5C1] p-[14px] hover:border-[#12B886]'}`}
				>
					<span className="w-[26px] h-[26px] rounded-full bg-[#111] text-white grid place-items-center shrink-0" aria-hidden="true">
						<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
							<path d="M4 6h16M4 12h16M4 18h10" />
						</svg>
					</span>
					<span className="text-[15px] font-bold">Yoxla və bitir</span>
				</button>
			</div>

			{/* active stage */}
			{Form ? (
				<section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7 flex flex-col gap-6" aria-labelledby="stage-title">
					<div className="flex flex-wrap items-baseline justify-between gap-2">
						<h2 id="stage-title" className="text-[22px] font-extrabold">
							{STAGES[step].name}
						</h2>
						<span className="text-[13px] text-[#8B93A1] tabular-nums">
							{sx} / {st} sual cavablandı{savedAt ? ' · saxlanıldı' : ''}
						</span>
					</div>
					<Form a={a} update={update} miss={miss} />
					{miss && !stageComplete(a, STAGES[step].id) && (
						<p className="text-[14px] text-[#B26B00]" role="alert">
							{st - sx} sual cavabsızdır — narıncı ilə işarələnib.
						</p>
					)}
					<div className="flex items-center justify-between pt-2">
						{step > 0 ? (
							<button type="button" onClick={() => go(step - 1)} className="text-[14px] font-semibold text-[#6B7280] hover:text-[#111]">
								← Geri
							</button>
						) : (
							<span />
						)}
						<button type="button" onClick={next} className="rounded-full bg-[#111] text-white px-7 py-3 text-[15px] font-semibold hover:bg-[#333]">
							{step === REVIEW - 1 ? 'Yoxla və bitir →' : 'Növbəti →'}
						</button>
					</div>
				</section>
			) : (
				<section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7 flex flex-col gap-5" aria-labelledby="review-title">
					<h2 id="review-title" className="text-[22px] font-extrabold">
						Cavablarınızı yoxlayın
					</h2>
					<p className="text-[14px] text-[#6B7280] -mt-3">Nəticə hesablandıqdan sonra cavabları dəyişmək olmur.</p>
					<div className="flex flex-col divide-y divide-[#F1F3F5]">
						{STAGES.map((s, i) => {
							const [x, t] = counts.per[s.id]
							const stt = status(s.id)
							return (
								<div key={s.id} className="py-4 flex flex-wrap items-start gap-3">
									<StatusIcon status={stt} />
									<div className="flex-1 min-w-[200px]">
										<p className="font-bold text-[16px]">{s.name}</p>
										<ul className="text-[14px] text-[#4B5563] mt-1 flex flex-col gap-0.5">
											{summarize(a, s.id).map((line, k) => (
												<li key={k}>{line}</li>
											))}
										</ul>
										{stt !== 'done' && <p className="text-[13px] text-[#B26B00] mt-1">{t - x} sual cavabsızdır</p>}
									</div>
									<button type="button" onClick={() => go(i)} className="text-[14px] font-semibold text-[#0B6B4F] hover:underline">
										Düzəliş et
									</button>
								</div>
							)
						})}
					</div>
					{error && (
						<p className="text-[14px] text-[#C2410C]" role="alert">
							{error}
						</p>
					)}
					<div className="flex flex-wrap items-center justify-between gap-3 pt-2">
						<button type="button" onClick={() => go(REVIEW - 1)} className="text-[14px] font-semibold text-[#6B7280] hover:text-[#111]">
							← Geri
						</button>
						<button
							type="button"
							onClick={submit}
							disabled={!allDone || busy}
							className="rounded-full bg-[#111] text-white px-7 py-3 text-[15px] font-semibold hover:bg-[#333] disabled:bg-[#D5D9E0] disabled:text-[#6B7280] disabled:cursor-not-allowed"
						>
							{busy ? 'Hesablanır…' : allDone ? 'Testi bitir və nəticəni gör' : `${STAGES.length - doneCount} mərhələ qalıb`}
						</button>
					</div>
				</section>
			)}
		</div>
	)
}
