// Recommendations built from the person's own results: professions, majors,
// universities, scholarships, courses, learning style, strengths, leadership,
// growth and a 12-month plan. Pure functions — the page only renders them.
import { CAREERS, CAREER_RIASEC, rankCombined } from 'tests/careers'
import { MBTI_TYPES } from 'tests/mbti/data'
import { ENNEA_TYPES } from 'tests/enneagram/data'
import { RIASEC_TYPES } from 'tests/riasec/data'
import { BIG5_DOMAINS } from 'tests/big5/data'
import { talentLabel } from 'tests/registry'
import { talentPercent, UserResults } from 'tests/store'
import { RiasecType } from 'tests/types'

function riasecFit(code: string, careerId: string) {
	const c = CAREER_RIASEC[careerId]
	if (!c || !code) return 0
	let s = 0
	code.split('').forEach((l, i) => {
		const j = c.indexOf(l)
		if (j >= 0) s += (3 - i) * (3 - j)
	})
	return s / 14 // 0–1
}

export interface Profession {
	name: string
	field: string
	score: number
	reasons: string[]
	majors: string[]
}

export function professions(r: UserResults, n = 8): Profession[] {
	const base = rankCombined(r, CAREERS.length)
	const code = r.riasec?.code || ''
	return base
		.map(x => {
			const fit = riasecFit(code, x.career.id)
			const reasons = [...x.reasons]
			let score = x.score
			if (code) {
				score = Math.round(score * 0.75 + fit * 100 * 0.25)
				if (fit >= 0.5) reasons.push(`Karyera maraqlarınız (${code}) bu sahəyə uyğundur`)
			}
			return { name: x.career.name, field: x.career.field, score, reasons, majors: x.career.majors }
		})
		.sort((a, b) => b.score - a.score)
		.slice(0, n)
}

export function riasecCareers(r: UserResults): string[] {
	if (!r.riasec) return []
	const top = r.riasec.code.split('').slice(0, 2) as RiasecType[]
	return Array.from(new Set(top.flatMap(t => RIASEC_TYPES[t]?.careers.slice(0, 5) || [])))
}

// Majors: counted across the interest types, the personality type and the best-fitting careers.
export function majors(r: UserResults, n = 8): { name: string; why: string[] }[] {
	const tally = new Map<string, Set<string>>()
	const add = (m: string, why: string) => {
		const k = m.trim()
		if (!k) return
		if (!tally.has(k)) tally.set(k, new Set())
		tally.get(k)!.add(why)
	}
	if (r.riasec) (r.riasec.code.split('').slice(0, 2) as RiasecType[]).forEach(t => RIASEC_TYPES[t]?.majors.forEach(m => add(m, `Karyera maraqları: ${RIASEC_TYPES[t].name}`)))
	const mbti = r.mbti ? MBTI_TYPES[r.mbti.code] : undefined
	if (mbti) mbti.majors.forEach(m => add(m, `${r.mbti!.code} şəxsiyyət tipi`))
	professions(r, 5).forEach(p => p.majors.forEach(m => add(m, `Uyğun peşə: ${p.name}`)))
	return Array.from(tally.entries())
		.sort((a, b) => b[1].size - a[1].size)
		.slice(0, n)
		.map(([name, why]) => ({ name, why: Array.from(why) }))
}

// Azerbaijani universities known for each broad field (matched on words in the major's name).
const UNI_BY_FIELD: [RegExp, string[]][] = [
	[/kompüter|proqram|informasiya|data|süni intellekt|kiber|telekom/i, ['ADA Universiteti', 'Bakı Ali Neft Məktəbi', 'Azərbaycan Texniki Universiteti', 'Fransa-Azərbaycan Universiteti (UFAZ)', 'Bakı Mühəndislik Universiteti']],
	[/maliyy|iqtisad|mühasib|audit|bank|menecment|biznes|marketinq|logistika|aktuar|statistika/i, ['Azərbaycan Dövlət İqtisad Universiteti (UNEC)', 'ADA Universiteti', 'Xəzər Universiteti', 'Bakı Biznes Universiteti']],
	[/tibb|müalicə|stomatolo|əczaç|səhiyyə|tibbi/i, ['Azərbaycan Tibb Universiteti', 'Birinci Moskva Dövlət Tibb Universitetinin Bakı filialı']],
	[/hüquq/i, ['Bakı Dövlət Universiteti', 'ADA Universiteti', 'Dövlət İdarəçilik Akademiyası']],
	[/memar|şəhərsalma|inşaat/i, ['Azərbaycan Memarlıq və İnşaat Universiteti', 'Bakı Mühəndislik Universiteti']],
	[/dizayn|təsviri|rəssam|incəsənət/i, ['Azərbaycan Dövlət Rəssamlıq Akademiyası', 'Azərbaycan Memarlıq və İnşaat Universiteti', 'ADA Universiteti']],
	[/mühəndis|neft|mexanika|elektrik|kimya mühəndis|enerji|geologiya/i, ['Azərbaycan Dövlət Neft və Sənaye Universiteti', 'Bakı Ali Neft Məktəbi', 'Azərbaycan Texniki Universiteti', 'Bakı Mühəndislik Universiteti']],
	[/fizika|kimya|biologiya|riyaziyyat|ekologiya|coğrafiya/i, ['Bakı Dövlət Universiteti', 'Fransa-Azərbaycan Universiteti (UFAZ)', 'Xəzər Universiteti']],
	[/pedaqo|müəllim|təhsil|psixolo/i, ['Azərbaycan Dövlət Pedaqoji Universiteti', 'Bakı Dövlət Universiteti', 'Xəzər Universiteti']],
	[/dil|filolog|tərcümə|linqvist|beynəlxalq münasibət|diplomat/i, ['Azərbaycan Dillər Universiteti', 'Bakı Slavyan Universiteti', 'ADA Universiteti']],
	[/jurnalist|media|kommunikasiya|ictimaiyyət/i, ['Bakı Dövlət Universiteti', 'Bakı Slavyan Universiteti']],
	[/musiqi/i, ['Bakı Musiqi Akademiyası', 'Azərbaycan Milli Konservatoriyası']],
	[/idman|bədən tərbiyə/i, ['Azərbaycan Dövlət Bədən Tərbiyəsi və İdman Akademiyası']],
	[/turizm|qonaqpərvər/i, ['Azərbaycan Turizm və Menecment Universiteti']],
	[/aqrar|kənd|aqronom|baytar/i, ['Azərbaycan Dövlət Aqrar Universiteti']],
	[/aviasiya|pilot/i, ['Milli Aviasiya Akademiyası']]
]

export function universities(ms: { name: string }[]): { major: string; unis: string[] }[] {
	return ms
		.map(m => ({ major: m.name, unis: (UNI_BY_FIELD.find(([re]) => re.test(m.name))?.[1] || []).slice(0, 3) }))
		.filter(x => x.unis.length)
}

export const SCHOLARSHIPS = {
	bachelor: [
		{ name: 'Türkiye Bursları', where: 'Türkiyə', note: 'Bakalavr, magistratura və doktorantura üçün tam təqaüd' },
		{ name: 'Stipendium Hungaricum', where: 'Macarıstan', note: 'Bakalavr və magistratura üçün dövlət təqaüdü' },
		{ name: 'DAAD', where: 'Almaniya', note: 'Əsasən magistratura və doktorantura; bəzi bakalavr proqramları' }
	],
	master: [
		{ name: 'Chevening', where: 'Böyük Britaniya', note: '1 illik magistratura, iş təcrübəsi tələb olunur' },
		{ name: 'Erasmus Mundus', where: 'Avropa', note: 'Bir neçə ölkədə birgə magistratura proqramları' },
		{ name: 'Fulbright', where: 'ABŞ', note: 'Magistratura və tədqiqat təqaüdü' },
		{ name: 'DAAD', where: 'Almaniya', note: 'Magistratura və doktorantura təqaüdləri' },
		{ name: 'Türkiye Bursları', where: 'Türkiyə', note: 'Magistratura və doktorantura üçün tam təqaüd' }
	]
}

const COURSES_BY_FIELD: [RegExp, string[]][] = [
	[/informasiya|analitika|proqram/i, ['Google Data Analytics', 'AWS Cloud Practitioner', 'SQL və Python əsasları', 'CCNA']],
	[/maliyyə|sığorta/i, ['ACCA', 'CFA (Level I)', 'Financial Modeling (FMVA)', 'Excel üzrə irəli səviyyə']],
	[/dizayn|memarlıq/i, ['Google UX Design', 'Figma irəli səviyyə', 'Adobe Certified Professional']],
	[/mühəndislik/i, ['AutoCAD Certified User', 'PMP / CAPM', 'Six Sigma Yellow Belt']],
	[/hüquq/i, ['Beynəlxalq hüquq onlayn kursları (Coursera)', 'Legal English (ILEC)']],
	[/səhiyyə/i, ['BLS / ACLS', 'Səhiyyə menecmenti kursları']],
	[/elm/i, ['Tədqiqat metodologiyası', 'R və ya Python ilə statistika']],
	[/marketinq|satış|media/i, ['Google Ads', 'HubSpot Inbound Marketing', 'Meta Blueprint']],
	[/insan|kadr/i, ['SHRM-CP', 'CIPD Level 5']],
	[/təhsil/i, ['TESOL / CELTA', 'Rəqəmsal pedaqogika kursları']]
]
const TALENT_TIPS: Record<string, string> = {
	language: 'İngilis dili: IELTS 6.5+ hədəfi ilə kurs',
	program: 'Excel və SQL əsasları — istənilən sahədə dəyərlidir',
	work: 'Könüllülük və ya təcrübə proqramı ilə ilk iş təcrübəsi',
	education: 'Sahənizdə onlayn sertifikat proqramı (Coursera, edX)',
	special: 'Yaradıcı layihə portfoliosu',
	sport: 'Komanda idmanı — liderlik və dözümlülük üçün'
}

export function courses(r: UserResults): { name: string; why: string }[] {
	const out: { name: string; why: string }[] = []
	professions(r, 3).forEach(p => {
		const list = COURSES_BY_FIELD.find(([re]) => re.test(p.field))?.[1] || []
		list.slice(0, 2).forEach(c => out.push({ name: c, why: p.name }))
	})
	if (r.talent?.data) {
		const weakest = Object.entries(r.talent.data)
			.map(([k, v]: any) => [k, talentPercent(v?.score)] as [string, number])
			.sort((a, b) => a[1] - b[1])[0]
		if (weakest && TALENT_TIPS[weakest[0]]) out.push({ name: TALENT_TIPS[weakest[0]], why: `Ən çox inkişaf yeri: ${talentLabel(r.talent.data[weakest[0]]?.text || weakest[0])}` })
	}
	const seen = new Set<string>()
	return out.filter(c => (seen.has(c.name) ? false : (seen.add(c.name), true))).slice(0, 6)
}

export function learningStyle(r: UserResults): string[] {
	const out: string[] = []
	const code = r.mbti?.code || ''
	if (code[0] === 'E') out.push('Qrup işində, müzakirə və izah edərək daha yaxşı öyrənirsiniz — dərs yoldaşlarınızla birlikdə hazırlaşın.')
	if (code[0] === 'I') out.push('Sakit mühitdə, təkbaşına oxuyaraq daha yaxşı öyrənirsiniz — öz tempinizlə işləyin.')
	if (code[1] === 'S') out.push('Konkret nümunələr, praktik tapşırıqlar və addım-addım izah sizə uyğundur.')
	if (code[1] === 'N') out.push('Əvvəlcə ümumi mənzərəni və “niyə”ni anlamaq, sonra detallara keçmək sizə uyğundur.')
	if (code[3] === 'J') out.push('Aydın plan və cədvəl sizi motivasiya edir — həftəlik oxu planı qurun.')
	if (code[3] === 'P') out.push('Çeviklik sizə vacibdir — qısa, müxtəlif tapşırıqlarla növbələyərək oxuyun.')
	const b = r.big5?.domains
	if (b) {
		if (b.C >= 60) out.push('Nizam-intizamınız güclüdür — uzunmüddətli hədəflərə (olimpiada, beynəlxalq imtahan) hazırlaşa bilərsiniz.')
		else if (b.C < 40) out.push('Kiçik, gündəlik hədəflər və xatırlatmalar sizə ardıcıllıq qazandıracaq.')
		if (b.O >= 60) out.push('Yeni mövzulara marağınız böyükdür — layihə əsaslı öyrənmə və müsabiqələr sizə uyğundur.')
	}
	return out
}

export function strengths(r: UserResults): { list: string[]; team: string } {
	const mbti = r.mbti ? MBTI_TYPES[r.mbti.code] : undefined
	const list = [...(mbti?.strengths.slice(0, 4) || [])]
	if (r.big5) {
		const top = (Object.entries(r.big5.domains) as [keyof typeof BIG5_DOMAINS, number][]).filter(([k]) => k !== 'N').sort((a, b) => b[1] - a[1])[0]
		if (top && BIG5_DOMAINS[top[0]]) list.push(`${BIG5_DOMAINS[top[0]].name}: ${BIG5_DOMAINS[top[0]].highLabel.toLowerCase()}`)
	}
	return { list, team: mbti?.workStyle || '' }
}

export function leadership(r: UserResults): { text: string; ennea?: string; tips: string[] } {
	const mbti = r.mbti ? MBTI_TYPES[r.mbti.code] : undefined
	const ennea = r.ennea ? ENNEA_TYPES[r.ennea.type] : undefined
	const tips: string[] = []
	const b = r.big5?.domains
	if (b) {
		if (b.E < 40) tips.push('Komandanızla qısa, müntəzəm təkbətək görüşlər ünsiyyəti sizə enerji itirmədən gücləndirəcək.')
		if (b.A >= 65) tips.push('Empatiyanız güclüdür — çətin qərarlarda aydın sərhədlər qoymağı məşq edin.')
		if (b.C >= 65) tips.push('Planlamanız güclüdür — tapşırıqları komandaya həvalə etməyi öyrənmək növbəti addımdır.')
	}
	return { text: mbti?.leadership || '', ennea: ennea ? `${ennea.name}: ${ennea.coreDesire}` : undefined, tips }
}

export function growth(r: UserResults): { current?: string; mode: 'promote' | 'switch' | 'unknown'; text: string; targets: string[] } {
	const a: any = (r.talent as any)?.answers
	const job = a?.version === 2 ? (a.work?.jobs || []).find((j: any) => j.current) || a.work?.jobs?.[0] : undefined
	const top = professions(r, 3)
	if (!job) return { mode: 'unknown', text: 'Talant testində cari işinizi qeyd etsəniz, yüksəliş və sahə dəyişikliyi tövsiyəsi dəqiqləşəcək.', targets: top.map(p => p.name) }
	const current = [job.position, job.company].filter(Boolean).join(', ')
	const industry = String(job.industry || '').toLowerCase()
	const match = top.find(p => industry && (p.field.toLowerCase().split(/\s+/).some(w => w.length > 4 && industry.includes(w.slice(0, 5)))))
	const ladder = ['Təcrübəçi', 'Kiçik mütəxəssis', 'Mütəxəssis', 'Baş mütəxəssis', 'Komanda rəhbəri', 'Departament rəhbəri', 'Top menecment']
	const next = ladder[Math.min(ladder.indexOf(job.seniority) + 1, ladder.length - 1)]
	if (match || !top.length)
		return { current, mode: 'promote', text: `Nəticələriniz indiki sahənizi dəstəkləyir. Növbəti hədəf: ${next || 'növbəti vəzifə'} — liderlik və sahə sertifikatı ilə.`, targets: [next].filter(Boolean) }
	return { current, mode: 'switch', text: `Nəticələriniz başqa sahələrə daha güclü uyğunluq göstərir. Sahə dəyişikliyi üçün ən uyğun istiqamətlər:`, targets: top.map(p => p.name) }
}

export function plan(r: UserResults): { q: string; items: string[] }[] {
	const c = courses(r)
	const g = growth(r)
	const p = professions(r, 1)[0]
	return [
		{ q: '1–3-cü ay', items: [c[0] ? `Kursa başlayın: ${c[0].name}` : 'Sahənizdə bir onlayn kursa başlayın', 'CV-ni yeniləyin və LinkedIn profilinizi uyğunlaşdırın'] },
		{ q: '4–6-cı ay', items: [g.mode === 'switch' ? `${g.targets[0]} sahəsində kiçik layihə və ya könüllü iş` : 'İşdə görünən bir layihəyə rəhbərlik edin', 'Sahədən 5 mütəxəssislə tanışlıq (networking)'] },
		{ q: '7–9-cu ay', items: [c[1] ? `Sertifikat: ${c[1].name}` : 'Sahə sertifikatı alın', 'Nəticələrinizi ölçülə bilən nailiyyət kimi CV-yə əlavə edin'] },
		{ q: '10–12-ci ay', items: [g.mode === 'switch' ? `${p?.name || 'Hədəf vəzifə'} vakansiyalarına müraciət` : `${g.targets[0] || 'Növbəti vəzifə'} üçün daxili və ya xarici müraciət`, 'Talent Score testlərini təkrarlayın və irəliləyişi müqayisə edin'] }
	]
}
