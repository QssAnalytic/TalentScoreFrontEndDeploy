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
import Journey from './Journey'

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

				<Journey user={user} results={results} done={done} started={started} career={career} />
			</div>
		</div>
	)
}

export default Dashboard
