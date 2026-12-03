import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useAuth from 'hooks/useAuth'
import { axiosPrivateInstance } from 'axioss'
import { TESTS } from 'tests/registry'
import { ageFrom, imageToDataUrl, saveResults } from 'tests/store'
import { useTestStatus } from 'components/AppShell/AppShell'
import { IconArrow, IconCheck, IconClock, IconLock } from 'components/AppShell/icons'
import { MBTI_TYPES } from 'tests/mbti/data'
import { ENNEA_TYPES } from 'tests/enneagram/data'
import { BIG5_DOMAINS } from 'tests/big5/data'
import { useCareer } from 'jobs/store'
import { viewingAs } from 'demo/viewAs'

export async function uploadProfilePhoto(email: string, file: File) {
	const dataUrl = await imageToDataUrl(file)
	saveResults(email, { photo: dataUrl })
	if (viewingAs()) return dataUrl // demo profile: keep the photo in this browser only
	try {
		const form = new FormData()
		form.append('profile_photo', file)
		await axiosPrivateInstance.post('user/upload-profile-photo/', form, { headers: { 'Content-Type': 'multipart/form-data' } })
	} catch {
		/* the photo is still kept on this device for reports */
	}
	return dataUrl
}


type StepStatus = 'done' | 'progress' | 'todo' | 'locked'
const STATUS_LABEL: Record<StepStatus, string> = { done: 'Tamamlanıb', progress: 'Davam edir', todo: 'Başlanmayıb', locked: 'Kilidli' }

const StatusIcon = ({ status, small }: { status: StepStatus; small?: boolean }) => {
	const size = small ? 'w-5 h-5' : 'w-7 h-7'
	const icon = small ? 12 : 15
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
	return (
		<span className={`${size} shrink-0 rounded-full grid place-items-center box-border ${style[status]}`} role="img" aria-label={STATUS_LABEL[status]}>
			<svg width={icon} height={icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
				{paths[status]}
			</svg>
		</span>
	)
}

const genderAz = (g?: string) => (g === 'Male' ? 'Kişi' : g === 'Female' ? 'Qadın' : '')

const Dashboard = () => {
	const { user } = useAuth()
	const { done, started, results, count, total } = useTestStatus()
	const career = useCareer(user?.email)
	const fileRef = useRef<HTMLInputElement>(null)
	const [busy, setBusy] = useState(false)
	const photo = results.photo
	const age = ageFrom(user?.birth_date)

	const summary: Record<string, string> = {
		talent: results.talent ? 'Hesabat hazırdır' : done.talent ? 'Tamamlanıb' : '',
		iq: results.iq ? `IQ ${results.iq.iq} · ${results.iq.band}` : '',
		mbti: results.mbti ? `${results.mbti.code} · ${MBTI_TYPES[results.mbti.code]?.name || ''}` : '',
		ennea: results.ennea ? `Tip ${results.ennea.type}w${results.ennea.wing} · ${ENNEA_TYPES[results.ennea.type]?.name || ''}` : '',
		big5: results.big5 ? `Ən yüksək: ${BIG5_DOMAINS[(['O', 'C', 'E', 'A'] as const).reduce((a, b) => (results.big5!.domains[b] > results.big5!.domains[a] ? b : a))].name}` : '',
		riasec: results.riasec ? `Kod ${results.riasec.code}` : ''
	}
	// The chain: six tests, then the career steps they unlock.
	const chain = [
		...TESTS.map(t => ({ id: t.id, label: t.short, to: t.path, done: done[t.id], badge: !!career.badges[t.id] })),
		{ id: 'profile', label: 'Karyera profili', to: '/profile/jobs/profile', done: !!career.profile, badge: false },
		{ id: 'jobs', label: 'İlk müraciət', to: '/profile/jobs', done: career.applications.length > 0, badge: false },
		{ id: 'auto', label: 'Avto-müraciət', to: '/profile/jobs/auto', done: !!career.subscription?.active, badge: false }
	]
	const nextIdx = chain.findIndex(c => !c.done)
	const steps = chain.map((c, i) => {
		const test = TESTS.find(t => t.id === c.id)
		const prog = (results.progress || {})[c.id]
		const answered = prog?.answers ? Object.keys(prog.answers).length : 0
		const total = test ? parseInt(test.questions, 10) || 0 : 0
		const isCareer = !test
		const status: StepStatus = c.done
			? 'done'
			: test && started[c.id]
			? 'progress'
			: isCareer && i > TESTS.length && !chain[i - 1].done
			? 'locked'
			: 'todo'
		const pct = status === 'progress' && total ? Math.min(100, Math.round((answered / total) * 100)) : status === 'progress' ? 30 : 0
		return { ...c, status, answered, total, pct }
	})
	const doneCount = steps.filter(s => s.status === 'done').length

	const onPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const f = e.target.files?.[0]
		if (!f) return
		setBusy(true)
		try {
			await uploadProfilePhoto(user.email, f)
		} finally {
			setBusy(false)
		}
	}

	return (
		<div className="px-6 py-10 lg:px-12">
			<div className="max-w-[1120px] mx-auto flex flex-col gap-10">
				<section className="flex flex-wrap items-center gap-6">
					<button
						type="button"
						onClick={() => fileRef.current?.click()}
						className="relative w-24 h-24 rounded-full p-[3px] bg-gradient-to-t from-qss-gradientBottom to-qss-gradientTop shrink-0"
						aria-label={photo ? 'Profil şəklini dəyiş' : 'Profil şəkli əlavə et'}
					>
						{photo ? (
							<img src={photo} alt="" className="w-full h-full rounded-full object-cover bg-white" />
						) : (
							<span className="w-full h-full rounded-full bg-white grid place-items-center text-qss-secondary text-xs px-2 leading-tight">
								{busy ? '…' : 'Şəkil əlavə et'}
							</span>
						)}
					</button>
					<input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} />
					<div className="flex-1 min-w-[240px]">
						<p className="text-qss-inputText">Xoş gəlmisiniz,</p>
						<h1 className="font-manrope text-3xl font-bold text-qss-primary">
							{user?.first_name} {user?.last_name}
						</h1>
						<p className="text-sm text-qss-inputText mt-1">
							{[age != null ? `${age} yaş` : '', genderAz(user?.gender), user?.email].filter(Boolean).join(' · ')}
						</p>
						{!photo && <p className="text-xs text-[#8A4B00] mt-2">Hesabatlarda və sertifikatlarda görünməsi üçün profil şəkli əlavə edin.</p>}
					</div>
					<Link
						to="/profile/full-report"
						className="flex items-center gap-4 rounded-2xl bg-white shadow-sm border border-qss-border px-5 py-4 hover:border-qss-secondary transition-colors"
					>
						<span className="relative w-14 h-14">
							<svg viewBox="0 0 36 36" className="w-14 h-14 -rotate-90" aria-hidden="true">
								<circle cx="18" cy="18" r="15.5" fill="none" stroke="#E1EEED" strokeWidth="4" />
								<circle cx="18" cy="18" r="15.5" fill="none" stroke="#038477" strokeWidth="4" strokeDasharray={`${(count / total) * 97.4} 97.4`} strokeLinecap="round" />
							</svg>
							<span className="absolute inset-0 grid place-items-center text-sm font-bold text-qss-primary tabular-nums">{count}/{total}</span>
						</span>
						<span>
							<span className="block font-semibold text-qss-primary">Tam hesabat</span>
							<span className="text-sm text-qss-inputText">{count >= 2 ? 'Bütün nəticələriniz bir hesabatda' : 'Ən azı 2 test tamamlayın'}</span>
						</span>
					</Link>
				</section>

				<section className="rounded-2xl bg-white border border-[#E5E7EB] p-6 flex flex-col gap-5 font-manrope text-[#111]" aria-label="Test zənciri">
					<div className="flex flex-wrap items-end justify-between gap-4">
						<p className="flex items-baseline gap-2">
							<span className="text-[44px] font-extrabold leading-none tabular-nums">{doneCount}</span>
							<span className="text-lg font-medium text-[#8B93A1]">/ {steps.length} tamamlandı</span>
						</p>
						<ul className="flex flex-wrap gap-4 text-[13px] text-[#4B5563]">
							{(['done', 'progress', 'todo', 'locked'] as const).map(k => (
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
								style={{
									background:
										s.status === 'done'
											? '#12B886'
											: s.status === 'progress'
											? `linear-gradient(90deg, #F59F00 ${s.pct}%, #FAD999 ${s.pct}%)`
											: '#D5D9E0'
								}}
							/>
						))}
					</div>
					<ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
						{steps.map(s => {
							const body = (
								<>
									<span className="flex items-center gap-3">
										<StatusIcon status={s.status} />
										<span className={`text-[17px] font-bold leading-snug ${s.status === 'locked' ? 'text-[#9AA1AC]' : 'text-[#111]'}`}>{s.label}</span>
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
							const cls = `min-h-[64px] rounded-[14px] border bg-white p-4 flex flex-col justify-center gap-2.5 ${
								s.status === 'progress' ? 'border-[#F59F00]' : 'border-[#E5E7EB]'
							}`
							return (
								<li key={s.id}>
									{s.status === 'locked' ? (
										<div className={`${cls} h-full`} aria-disabled="true">{body}</div>
									) : (
										<Link to={s.to} className={`${cls} h-full transition-colors hover:border-[#12B886]`}>{body}</Link>
									)}
								</li>
							)
						})}
					</ol>
				</section>

				<section className="flex flex-col gap-4">
					<h2 className="font-manrope text-xl font-bold text-qss-primary">Testlər</h2>
					<div className="grid gap-5 md:grid-cols-2">
						{TESTS.map(t => (
							<div key={t.id} className="rounded-2xl bg-white border border-qss-border shadow-sm p-6 flex flex-col gap-4">
								<div className="flex items-start justify-between gap-4">
									<div className="flex items-center gap-3">
										<span className="w-9 h-9 rounded-xl grid place-items-center bg-qss-transbg text-qss-alternative font-bold tabular-nums">{t.number}</span>
										<h3 className="font-manrope text-lg font-bold text-qss-primary leading-snug">{t.title}</h3>
									</div>
									{done[t.id] ? (
										<span className="shrink-0 flex items-center gap-1 text-xs font-semibold text-qss-alternative bg-qss-transbg rounded-full px-3 py-1">
											<IconCheck /> Tamamlanıb
										</span>
									) : started[t.id] ? (
										<span className="shrink-0 text-xs font-semibold text-[#8A4B00] bg-[#FFF4E5] rounded-full px-3 py-1">Davam edir</span>
									) : (
										<span className="shrink-0 text-xs font-semibold text-qss-inputText bg-qss-input rounded-full px-3 py-1">Başlanmayıb</span>
									)}
								</div>
								<p className="text-sm text-qss-inputText leading-relaxed">{t.measures}</p>
								<div className="flex items-center gap-4 text-xs text-qss-inputText">
									<span className="flex items-center gap-1">
										<IconClock /> {t.minutes}
									</span>
									<span>{t.questions}</span>
								</div>
								<div className="flex items-center justify-between gap-4 mt-auto pt-2">
									<span className="text-sm font-semibold text-qss-primary">{summary[t.id]}</span>
									<Link
										to={t.path}
										className={`flex items-center gap-2 text-[14px] py-[9px] px-[22px] rounded-[25px] ${done[t.id] ? 'border border-qss-secondary text-qss-secondary hover:bg-qss-secondary hover:text-white' : 'bg-qss-secondary text-white hover:bg-qss-alternative'} transition-colors`}
									>
										{done[t.id] ? 'Nəticəyə bax' : started[t.id] ? 'Davam et' : 'Testə başla'}
										<IconArrow />
									</Link>
								</div>
							</div>
						))}
					</div>
				</section>

				<section className="grid gap-5 md:grid-cols-2">
					<Link to="/profile/cv" className="rounded-2xl bg-white border border-qss-border shadow-sm p-6 flex items-center justify-between gap-4 hover:border-qss-secondary transition-colors">
						<span>
							<span className="block font-manrope text-lg font-bold text-qss-primary">CV</span>
							<span className="text-sm text-qss-inputText">
								{done.talent ? 'Cavablarınızdan hazırlanmış CV — bir neçə şablonla yükləyin' : 'Talant testini tamamladıqdan sonra açılır'}
							</span>
						</span>
						{done.talent ? <IconArrow /> : <IconLock />}
					</Link>
					<Link to="/profile/certificates" className="rounded-2xl bg-white border border-qss-border shadow-sm p-6 flex items-center justify-between gap-4 hover:border-qss-secondary transition-colors">
						<span>
							<span className="block font-manrope text-lg font-bold text-qss-primary">Sertifikatlar</span>
							<span className="text-sm text-qss-inputText">IQ və talant sertifikatlarınız, paylaşmağa hazır</span>
						</span>
						<IconArrow />
					</Link>
				</section>
			</div>
		</div>
	)
}

export default Dashboard
