// Segments: who the person is (pupil, student, job seeker, professional) decides
// which steps they take and what each step gives them.
import { ageFrom, UserResults } from 'tests/store'

export type SegmentId = 'pupil' | 'student' | 'seeker' | 'pro'
export type StepId = 'talent' | 'iq' | 'mbti' | 'ennea' | 'big5' | 'riasec' | 'profile' | 'jobs' | 'auto'
export type RewardKind = 'rep' | 'cert' | 'cv' | 'sug' | 'uni' | 'job' | 'full'

export interface Reward {
	kind: RewardKind
	label: string
	to: string
}

// One fixed colour per step, used for its number circle and its reward card.
export const STEP_META: Record<StepId, { label: string; color: string; tint: string; ink: string; to: string }> = {
	talent: { label: 'Talant testi', color: '#0CA678', tint: '#E6FCF5', ink: '#087F5B', to: '/profile/tests/talent' },
	iq: { label: 'IQ testi', color: '#4C6EF5', tint: '#EDF2FF', ink: '#364FC7', to: '/profile/tests/iq' },
	mbti: { label: '16 tip testi', color: '#7950F2', tint: '#F3F0FF', ink: '#5F3DC4', to: '/profile/tests/mbti' },
	ennea: { label: 'Enneaqram', color: '#E64980', tint: '#FFF0F6', ink: '#A61E4D', to: '/profile/tests/enneagram' },
	big5: { label: 'Big Five', color: '#FD7E14', tint: '#FFF4E6', ink: '#C2410C', to: '/profile/tests/big5' },
	riasec: { label: 'Karyera maraqları', color: '#15AABF', tint: '#E3FAFC', ink: '#0B7285', to: '/profile/tests/riasec' },
	profile: { label: 'Karyera profili', color: '#228BE6', tint: '#E7F5FF', ink: '#1864AB', to: '/profile/jobs/profile' },
	jobs: { label: 'İlk müraciət', color: '#40C057', tint: '#EBFBEE', ink: '#2B8A3E', to: '/profile/jobs' },
	auto: { label: 'Avto-müraciət', color: '#FA5252', tint: '#FFF5F5', ink: '#C92A2A', to: '/profile/jobs/auto' }
}

export const REWARD_STYLE: Record<RewardKind, { tint: string; ink: string; icon: string }> = {
	rep: { tint: '#E6FCF5', ink: '#087F5B', icon: 'file' },
	cert: { tint: '#EDF2FF', ink: '#364FC7', icon: 'cert' },
	cv: { tint: '#F3F0FF', ink: '#5F3DC4', icon: 'id' },
	sug: { tint: '#FFF4E6', ink: '#C2410C', icon: 'bulb' },
	uni: { tint: '#E3FAFC', ink: '#0B7285', icon: 'school' },
	job: { tint: '#EBFBEE', ink: '#2B8A3E', icon: 'briefcase' },
	full: { tint: '#FFF0F6', ink: '#A61E4D', icon: 'books' }
}

const REC = '/profile/recommendations'
const R = {
	talentRep: { kind: 'rep', label: 'Talant hesabatı', to: '/profile/report' },
	talentCert: { kind: 'cert', label: 'Talant sertifikatı', to: '/profile/certificates' },
	cv: { kind: 'cv', label: 'CV', to: '/profile/cv' },
	cvPupil: { kind: 'cv', label: 'Məktəbli CV / portfolio', to: '/profile/cv' },
	cvPro: { kind: 'cv', label: 'Peşəkar CV', to: '/profile/cv' },
	cvUpd: { kind: 'cv', label: 'Yenilənmiş CV', to: '/profile/cv' },
	iqRep: { kind: 'rep', label: 'IQ hesabatı', to: '/profile/tests/iq' },
	iqCert: { kind: 'cert', label: 'IQ sertifikatı', to: '/profile/certificates' },
	mbtiRep: { kind: 'rep', label: 'Şəxsiyyət tipi hesabatı', to: '/profile/tests/mbti' },
	enneaRep: { kind: 'rep', label: 'Enneaqram hesabatı', to: '/profile/tests/enneagram' },
	big5Rep: { kind: 'rep', label: 'Big Five profili', to: '/profile/tests/big5' },
	riasecRep: { kind: 'rep', label: 'Karyera maraqları hesabatı', to: '/profile/tests/riasec' },
	profSug: { kind: 'sug', label: 'Peşə tövsiyələri', to: `${REC}#professions` },
	learnSug: { kind: 'sug', label: 'Öyrənmə tərzi tövsiyəsi', to: `${REC}#learning` },
	teamSug: { kind: 'sug', label: 'Güclü tərəflər və komanda rolu', to: `${REC}#strengths` },
	leadSug: { kind: 'sug', label: 'Liderlik və idarəetmə tərzi', to: `${REC}#leadership` },
	growthSug: { kind: 'sug', label: 'Yüksəliş və ya sahə dəyişikliyi', to: `${REC}#growth` },
	majorSug: { kind: 'uni', label: 'İxtisas tövsiyəsi', to: `${REC}#majors` },
	uniSug: { kind: 'uni', label: 'Universitet tövsiyəsi', to: `${REC}#universities` },
	masterSug: { kind: 'uni', label: 'Magistratura və kurs tövsiyəsi', to: `${REC}#masters` },
	courseSug: { kind: 'uni', label: 'Kurs və sertifikat tövsiyəsi', to: `${REC}#courses` },
	planSug: { kind: 'sug', label: '12 aylıq inkişaf planı', to: `${REC}#plan` },
	jobMatch: { kind: 'job', label: 'Uyğun vakansiyalar', to: '/profile/jobs/profile' },
	jobMatchPrivate: { kind: 'job', label: 'Konfidensial vakansiya uyğunluğu', to: '/profile/jobs/profile' },
	internship: { kind: 'job', label: 'Təcrübə və ilk iş müraciəti', to: '/profile/jobs' },
	jobApply: { kind: 'job', label: 'İşə yerləşmə müraciəti', to: '/profile/jobs' },
	coach: { kind: 'job', label: 'Müsahibə koçu', to: '/profile/jobs/coach' },
	autoApply: { kind: 'job', label: 'Avtomatik müraciətlər', to: '/profile/jobs/auto' },
	full: { kind: 'full', label: 'İnteqrasiya hesabatı', to: '/profile/full-report' }
} satisfies Record<string, Reward>

export interface Segment {
	id: SegmentId
	name: string
	age: string
	who: string
	steps: { id: StepId; rewards: Reward[] }[]
	stages: { title: string; steps: StepId[]; extra?: Reward[]; note?: string }[]
	final: { text: string; rewards: Reward[] }
}

export const SEGMENTS: Segment[] = [
	{
		id: 'pupil',
		name: 'Məktəbli',
		age: '14–17 yaş',
		who: '8–11-ci sinif şagirdləri. Məqsəd: özünü tanımaq, peşə və universitet seçmək.',
		steps: [
			{ id: 'talent', rewards: [R.talentRep, R.talentCert] },
			{ id: 'iq', rewards: [R.iqRep, R.iqCert] },
			{ id: 'mbti', rewards: [R.mbtiRep, R.learnSug] },
			{ id: 'big5', rewards: [R.big5Rep] },
			{ id: 'riasec', rewards: [R.riasecRep, R.profSug] }
		],
		stages: [
			{ title: 'Özünü tanı', steps: ['talent', 'iq'] },
			{ title: 'Şəxsiyyətini kəşf et', steps: ['mbti', 'big5'] },
			{ title: 'Maraqlarını tap', steps: ['riasec'] },
			{ title: 'Gələcəyini planla', steps: [], note: 'Yeni test yoxdur — nəticələriniz birləşdirilir', extra: [R.majorSug, R.uniSug, R.cvPupil] }
		],
		final: { text: '5 testin birləşmiş təhlili, peşə və universitet yol xəritəsi', rewards: [R.full, R.majorSug, R.uniSug, R.cvPupil] }
	},
	{
		id: 'student',
		name: 'Tələbə',
		age: '17–24 yaş',
		who: 'Bakalavr və magistr tələbələri. Məqsəd: ixtisası düzgün istifadə etmək, təcrübə və ilk iş tapmaq.',
		steps: [
			{ id: 'talent', rewards: [R.talentRep, R.talentCert, R.cv] },
			{ id: 'iq', rewards: [R.iqRep, R.iqCert] },
			{ id: 'mbti', rewards: [R.mbtiRep, R.teamSug] },
			{ id: 'ennea', rewards: [R.enneaRep] },
			{ id: 'big5', rewards: [R.big5Rep] },
			{ id: 'riasec', rewards: [R.riasecRep, R.profSug, R.masterSug] },
			{ id: 'profile', rewards: [R.jobMatch] },
			{ id: 'jobs', rewards: [R.internship, R.coach] }
		],
		stages: [
			{ title: 'Özünü tanı', steps: ['talent', 'iq'] },
			{ title: 'Şəxsiyyətini kəşf et', steps: ['mbti', 'ennea', 'big5'] },
			{ title: 'Karyera istiqaməti', steps: ['riasec'] },
			{ title: 'Karyeraya başla', steps: ['profile', 'jobs'] }
		],
		final: { text: '6 testin birləşmiş təhlili və karyera yol xəritəsi', rewards: [R.full] }
	},
	{
		id: 'seeker',
		name: 'İş axtaran və məzun',
		age: '21+ yaş',
		who: 'Məzunlar və hazırda iş axtaranlar. Məqsəd: uyğun işə tez yerləşmək.',
		steps: [
			{ id: 'talent', rewards: [R.talentRep, R.talentCert, R.cvPro] },
			{ id: 'iq', rewards: [R.iqRep, R.iqCert] },
			{ id: 'mbti', rewards: [R.mbtiRep] },
			{ id: 'ennea', rewards: [R.enneaRep] },
			{ id: 'big5', rewards: [R.big5Rep, R.teamSug] },
			{ id: 'riasec', rewards: [R.riasecRep, R.profSug] },
			{ id: 'profile', rewards: [R.jobMatch] },
			{ id: 'jobs', rewards: [R.jobApply, R.coach] },
			{ id: 'auto', rewards: [R.autoApply] }
		],
		stages: [
			{ title: 'Profilini qur', steps: ['talent', 'iq'] },
			{ title: 'Güclü tərəflərini sübut et', steps: ['mbti', 'ennea', 'big5', 'riasec'] },
			{ title: 'Uyğun iş tap', steps: ['profile', 'jobs'] },
			{ title: 'Avtomatlaşdır', steps: ['auto'] }
		],
		final: { text: 'İşəgötürənlə paylaşıla bilən namizəd profili', rewards: [R.full] }
	},
	{
		id: 'pro',
		name: 'Peşəkar',
		age: '23+ yaş, çalışır',
		who: 'Hazırda işləyənlər. Məqsəd: karyerada yüksəlmək və ya sahəni dəyişmək.',
		steps: [
			{ id: 'talent', rewards: [R.talentRep, R.talentCert, R.cvUpd] },
			{ id: 'iq', rewards: [R.iqRep, R.iqCert] },
			{ id: 'mbti', rewards: [R.mbtiRep] },
			{ id: 'ennea', rewards: [R.enneaRep, R.leadSug] },
			{ id: 'big5', rewards: [R.big5Rep] },
			{ id: 'riasec', rewards: [R.riasecRep, R.growthSug, R.courseSug] },
			{ id: 'profile', rewards: [R.jobMatchPrivate] },
			{ id: 'auto', rewards: [R.autoApply] }
		],
		stages: [
			{ title: 'Mövqeyini qiymətləndir', steps: ['talent', 'iq'] },
			{ title: 'Liderlik profilin', steps: ['mbti', 'ennea', 'big5'] },
			{ title: 'Növbəti addım', steps: ['riasec'] },
			{ title: 'Gizli iş axtarışı', steps: ['profile', 'auto'] }
		],
		final: { text: '12 aylıq peşəkar inkişaf planı', rewards: [R.full, R.planSug] }
	}
]

export const segmentById = (id?: string | null) => SEGMENTS.find(s => s.id === id)

// Accounts that see every segment (the switch buttons). Staff accounts from the backend also count.
const ADMIN_EMAILS = ['etibarh2015@gmail.com', 'ehuseynli@beu.edu.az']
export const isAdmin = (user: any) => !!user && (ADMIN_EMAILS.includes(String(user.email || '').toLowerCase()) || !!user.is_staff || !!user.is_superuser)

// Placement: the person's own choice first, then the talent test answer, then age.
// Returns null when there is not enough to go on (the profile page then asks).
export function detectSegment(user: any, r: UserResults & { segment?: string }): SegmentId | null {
	if (segmentById(r.segment)) return r.segment as SegmentId
	const age = ageFrom(user?.birth_date)
	if (age != null && age < 17) return 'pupil'
	const a: any = (r.talent as any)?.answers
	const p: any = (r.progress as any)?.talent?.data
	const edu = (a && a.version === 2 ? a.education : p?.education) || {}
	switch (edu.occupation) {
		case 'Təhsil alıram':
			return edu.level === 'Orta təhsil' || (age != null && age < 18) ? 'pupil' : 'student'
		case 'Hər ikisi':
			return 'student'
		case 'İş axtarıram':
			return 'seeker'
		case 'Çalışıram':
			return 'pro'
	}
	if (age != null && age <= 23) return 'student'
	return null
}

export const DEFAULT_SEGMENT: SegmentId = 'seeker'

export const ASK_OPTIONS: [SegmentId, string][] = [
	['pupil', 'Məktəbliyəm'],
	['student', 'Tələbəyəm'],
	['seeker', 'İş axtarıram'],
	['pro', 'Çalışıram']
]
