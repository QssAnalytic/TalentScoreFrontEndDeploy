// Talent test v2: the grouped questionnaire. Answers are plain values (no weights);
// the server scores them (POST user/talent-score-v2/).

export type Level3 = '' | 'İlkin' | 'Orta' | 'İrəli'

export interface Degree {
	level: 'Bakalavr' | 'Magistratura' | 'PhD'
	country?: string
	university?: string
	major?: string
	start?: string
	end?: string
	current?: boolean
	gpa?: string
	gpaScale?: string
	admission?: string
	examName?: string
	examScore?: string
	examMax?: string
}
export interface Olympiad {
	subject?: string
	round?: string
	place?: string
	year?: string
}
export interface LangItem {
	lang: string
	level?: string
	cert?: string
	certScore?: string
	certName?: string
}
export interface Job {
	company?: string
	position?: string
	industry?: string
	type?: string
	seniority?: string
	team?: string
	start?: string
	end?: string
	current?: boolean
	achievement?: string
}
export interface CertItem {
	name?: string
	issuer?: string
	year?: string
	category?: string
}
export interface CreativeItem {
	skill: string
	level?: string
	achRound?: string
	achPlace?: string
	achYear?: string
}
export interface SportItem {
	sport: string
	level?: string
	years?: string
	comp?: string
	place?: string
}
export type ToolGroup = 'office' | 'data' | 'programming' | 'design' | 'ai'

export interface TalentAnswers {
	version: 2
	education: {
		occupation?: string
		level?: string
		schoolGrade?: string
		degrees: Degree[]
		olympiad?: string
		olympiads: Olympiad[]
	}
	languages: { none?: boolean; items: LangItem[] }
	work: { has?: string; jobs: Job[] }
	digital: { none?: boolean; groups: (ToolGroup | 'other')[]; office: Record<string, Level3>; data: Record<string, Level3>; programming: Record<string, Level3>; design: Record<string, Level3>; ai: Record<string, Level3>; other: { name?: string; level?: Level3 }[] }
	certs: { none?: boolean; items: CertItem[] }
	creative: { none?: boolean; items: CreativeItem[] }
	sport: { none?: boolean; items: SportItem[] }
}

export const emptyAnswers = (): TalentAnswers => ({
	version: 2,
	education: { degrees: [], olympiads: [] },
	languages: { items: [] },
	work: { jobs: [] },
	digital: { groups: [], office: {}, data: {}, programming: {}, design: {}, ai: {}, other: [] },
	certs: { items: [] },
	creative: { items: [] },
	sport: { items: [] }
})

// Older saved drafts may miss newer keys.
export function normalize(a: any): TalentAnswers {
	const e = emptyAnswers()
	if (!a || typeof a !== 'object') return e
	return {
		version: 2,
		education: { ...e.education, ...(a.education || {}), degrees: a.education?.degrees || [], olympiads: a.education?.olympiads || [] },
		languages: { ...e.languages, ...(a.languages || {}), items: a.languages?.items || [] },
		work: { ...e.work, ...(a.work || {}), jobs: a.work?.jobs || [] },
		digital: { ...e.digital, ...(a.digital || {}) },
		certs: { ...e.certs, ...(a.certs || {}), items: a.certs?.items || [] },
		creative: { ...e.creative, ...(a.creative || {}), items: a.creative?.items || [] },
		sport: { ...e.sport, ...(a.sport || {}), items: a.sport?.items || [] }
	}
}

// ------------------------------------------------------------------ options
export const OPT = {
	occupation: ['Təhsil alıram', 'Çalışıram', 'Hər ikisi', 'İş axtarıram', 'Digər'],
	level: ['Orta təhsil', 'Peşə təhsili', 'Bakalavr', 'Magistratura', 'PhD'],
	school: ['Əlaçı', 'Zərbəçi', 'Heç biri'],
	admission: ['Lokal imtahan', 'Müraciət', 'Hər ikisi'],
	gpaScale: ['4', '5', '100'],
	yesNo: ['Bəli', 'Xeyr'],
	subjects: ['Riyaziyyat', 'Fizika', 'Kimya', 'Biologiya', 'İnformatika', 'Tarix', 'Coğrafiya', 'Azərbaycan dili və ədəbiyyat', 'İngilis dili'],
	olympRound: ['Rayon', 'Region', 'Respublika', 'Beynəlxalq'],
	place4: ['1', '2', '3', '4'],
	langs: ['İngilis dili', 'Rus dili', 'Türk dili', 'Alman dili', 'Fransız dili', 'İspan dili', 'İtalyan dili', 'Ərəb dili', 'Çin dili', 'Yapon dili', 'Koreya dili', 'Fars dili', 'Gürcü dili'],
	cefr: [
		['A1', 'Sadə ifadələri başa düşürəm'],
		['A2', 'Gündəlik mövzularda qısa danışıram'],
		['B1', 'Tanış mövzularda sərbəst danışıram'],
		['B2', 'İş görüşmələrində sərbəst danışıram'],
		['C1', 'Peşəkar və akademik mühitdə rahatam'],
		['C2', 'Ana dili səviyyəsinə yaxın']
	] as [string, string][],
	engCerts: ['IELTS', 'TOEFL iBT', 'Duolingo', 'Cambridge', 'Digər', 'Yoxdur'],
	otherCerts: {
		'Alman dili': ['Goethe', 'TestDaF'],
		'Fransız dili': ['DELF', 'DALF'],
		'Rus dili': ['TORFL'],
		'Türk dili': ['TÖMER', 'YÖS'],
		'İspan dili': ['DELE'],
		'İtalyan dili': ['CILS'],
		'Çin dili': ['HSK'],
		'Yapon dili': ['JLPT'],
		'Koreya dili': ['TOPIK']
	} as Record<string, string[]>,
	certScores: {
		IELTS: ['4.0', '4.5–5.0', '5.5', '6.0', '6.5', '7.0–7.5', '8.0–9.0'],
		'TOEFL iBT': ['≤31', '32–45', '46–59', '60–78', '79–93', '94–109', '110–120'],
		Duolingo: ['≤85', '90–105', '110–125', '130–145', '150–160'],
		Cambridge: ['B2 First', 'C1 Advanced', 'C2 Proficiency']
	} as Record<string, string[]>,
	industries: ['Bank və maliyyə', 'İT və telekommunikasiya', 'Təhsil', 'Səhiyyə', 'Neft-qaz və enerji', 'Dövlət sektoru', 'Ticarət və satış', 'İstehsalat', 'Tikinti və daşınmaz əmlak', 'Logistika və nəqliyyat', 'Marketinq və media', 'Turizm və qonaqpərvərlik', 'Hüquq', 'Konsaltinq və audit', 'QHT və beynəlxalq təşkilatlar', 'Kənd təsərrüfatı', 'Digər'],
	jobType: ['Tam ştat', 'Yarım ştat', 'Təcrübə proqramı', 'Frilans', 'Sahibkar'],
	seniority: ['Təcrübəçi', 'Kiçik mütəxəssis', 'Mütəxəssis', 'Baş mütəxəssis', 'Komanda rəhbəri', 'Departament rəhbəri', 'Top menecment'],
	team: ['0', '1–5', '6–20', '20+'],
	level3: ['İlkin', 'Orta', 'İrəli'] as Level3[],
	toolGroups: [
		['office', 'Ofis proqramları'],
		['data', 'Data və analitika'],
		['programming', 'Proqramlaşdırma dilləri'],
		['design', 'Dizayn proqramları'],
		['ai', 'Süni intellekt alətləri'],
		['other', 'Digər']
	] as [ToolGroup | 'other', string][],
	tools: {
		office: ['Excel', 'Word', 'PowerPoint', 'Outlook', 'Google Workspace'],
		data: ['SQL', 'Power BI', 'Tableau', 'SPSS'],
		programming: ['Python', 'Java', 'C/C++', 'C#', 'JavaScript', 'TypeScript', 'HTML/CSS', 'Kotlin', 'Swift', 'R', 'PHP', 'Go'],
		design: ['Figma', 'Canva', 'Photoshop', 'Illustrator', 'After Effects'],
		ai: ['ChatGPT', 'Copilot', 'Midjourney', 'Gemini', 'Claude']
	} as Record<ToolGroup, string[]>,
	certCategories: ['Maliyyə və mühasibatlıq', 'Layihə idarəetməsi', 'İT və texnologiya', 'Marketinq', 'İnsan resursları', 'Digər'],
	certNames: ['ACCA', 'CFA', 'CPA', 'CIMA', 'FRM', 'PMP', 'PRINCE2', 'Scrum Master (PSM / CSM)', 'Six Sigma', 'ITIL', 'CCNA', 'CCNP', 'CISSP', 'CompTIA Security+', 'AWS Certified Solutions Architect', 'Microsoft Azure Fundamentals', 'Google Data Analytics', 'Google Project Management', 'Google Ads', 'HubSpot Inbound Marketing', 'SHRM-CP', 'CIPD', 'Coursera kursu', 'Udemy kursu'],
	creative: ['Rəsm', 'Musiqi', 'Rəqs', 'Yazıçılıq', 'Fotoqrafiya', 'Video və montaj', 'Aktyorluq', 'Dizayn və illüstrasiya', 'İctimai çıxış və debat', 'Könüllülük'],
	amateurPro: ['Həvəskar', 'Peşəkar'],
	achRound: ['Rayon', 'Region', 'Respublika', 'Beynəlxalq'],
	achPlace: ['1', '2', '3', 'İştirak'],
	sports: ['Futbol', 'Basketbol', 'Voleybol', 'Handbol', 'Güləş', 'Boks', 'Döyüş növləri', 'Atletika', 'Üzgüçülük', 'Tennis', 'Stolüstü tennis', 'Badminton', 'Gimnastika', 'Şahmat'],
	sportYears: ['<1', '1–3', '3–5', '5+'],
	comp: ['Rayon', 'Region', 'Respublika', 'Avropa', 'Dünya', 'Olimpiya oyunları'],
	place5: ['1', '2', '3', '4', '5']
}

export const AZ_UNIVERSITIES = [
	'ADA Universiteti', 'Azərbaycan Dövlət Neft və Sənaye Universiteti (ADNSU)', 'Azərbaycan Texniki Universiteti (AzTU)', 'Bakı Dövlət Universiteti (BDU)',
	'Azərbaycan Dövlət İqtisad Universiteti (UNEC)', 'Bakı Ali Neft Məktəbi', 'Azərbaycan Tibb Universiteti', 'Azərbaycan Dövlət Pedaqoji Universiteti',
	'Azərbaycan Memarlıq və İnşaat Universiteti', 'Bakı Mühəndislik Universiteti', 'Azərbaycan Dillər Universiteti', 'Bakı Slavyan Universiteti',
	'Xəzər Universiteti', 'Azərbaycan Universiteti', 'Qərbi Kaspi Universiteti', 'Odlar Yurdu Universiteti', 'Bakı Biznes Universiteti',
	'Azərbaycan Texnologiya Universiteti', 'Azərbaycan Kooperasiya Universiteti', 'Azərbaycan Turizm və Menecment Universiteti',
	'Milli Aviasiya Akademiyası', 'Azərbaycan Dövlət Dəniz Akademiyası', 'Dövlət İdarəçilik Akademiyası', 'Azərbaycan Dövlət Mədəniyyət və İncəsənət Universiteti',
	'Bakı Musiqi Akademiyası', 'Azərbaycan Milli Konservatoriyası', 'Azərbaycan Dövlət Rəssamlıq Akademiyası', 'Azərbaycan Dövlət Bədən Tərbiyəsi və İdman Akademiyası',
	'Azərbaycan Dövlət Aqrar Universiteti', 'Fransa-Azərbaycan Universiteti (UFAZ)', 'Moskva Dövlət Universitetinin Bakı filialı',
	'Birinci Moskva Dövlət Tibb Universitetinin Bakı filialı', 'Gəncə Dövlət Universiteti', 'Sumqayıt Dövlət Universiteti', 'Lənkəran Dövlət Universiteti',
	'Naxçıvan Dövlət Universiteti', 'Mingəçevir Dövlət Universiteti', 'Azərbaycan Respublikası Polis Akademiyası', 'Azərbaycan İlahiyyat İnstitutu'
]

export const DEGREES_FOR: Record<string, Degree['level'][]> = {
	Bakalavr: ['Bakalavr'],
	Magistratura: ['Bakalavr', 'Magistratura'],
	PhD: ['Bakalavr', 'Magistratura', 'PhD']
}

// ------------------------------------------------------------------ stages
export type StageId = 'education' | 'languages' | 'work' | 'digital' | 'certs' | 'creative' | 'sport'
export const STAGES: { id: StageId; name: string }[] = [
	{ id: 'education', name: 'Təhsil' },
	{ id: 'languages', name: 'Dil bilikləri' },
	{ id: 'work', name: 'İş təcrübəsi' },
	{ id: 'digital', name: 'Rəqəmsal bacarıqlar' },
	{ id: 'certs', name: 'Sertifikatlar və kurslar' },
	{ id: 'creative', name: 'Yaradıcılıq və nailiyyətlər' },
	{ id: 'sport', name: 'İdman' }
]

const has = (v: unknown) => (typeof v === 'boolean' ? true : v !== undefined && v !== null && String(v).trim() !== '')

// Required questions currently shown in a stage: [answered, total].
// The same rules decide what the form shows, so the counts match the screen.
export function countStage(a: TalentAnswers, id: StageId): [number, number] {
	const q: boolean[] = []
	if (id === 'education') {
		const e = a.education
		q.push(has(e.occupation), has(e.level))
		if (e.level === 'Orta təhsil' || e.level === 'Peşə təhsili') q.push(has(e.schoolGrade))
		for (const d of e.degrees) {
			q.push(has(d.country), has(d.university), has(d.major), has(d.start), !!d.current || has(d.end), has(d.admission))
			if (d.admission === 'Lokal imtahan' || d.admission === 'Hər ikisi') q.push(has(d.examScore) && has(d.examMax))
		}
		q.push(has(e.olympiad))
		if (e.olympiad === 'Bəli') {
			if (!e.olympiads.length) q.push(false)
			for (const o of e.olympiads) q.push(has(o.subject), has(o.round), has(o.place))
		}
	}
	if (id === 'languages') {
		const l = a.languages
		q.push(!!l.none || l.items.length > 0)
		if (!l.none)
			for (const i of l.items) {
				q.push(has(i.level), has(i.cert))
				if (i.cert && OPT.certScores[i.cert]) q.push(has(i.certScore))
			}
	}
	if (id === 'work') {
		const w = a.work
		q.push(has(w.has))
		if (w.has === 'Bəli') {
			if (!w.jobs.length) q.push(false)
			for (const j of w.jobs) q.push(has(j.company), has(j.position), has(j.industry), has(j.type), has(j.seniority), has(j.team), has(j.start), !!j.current || has(j.end))
		}
	}
	if (id === 'digital') {
		const d = a.digital
		q.push(!!d.none || d.groups.length > 0)
		if (!d.none)
			for (const g of d.groups) {
				if (g === 'other') {
					if (!d.other.length) q.push(false)
					d.other.forEach(o => q.push(has(o.name) && has(o.level)))
				} else {
					const tools = Object.entries(d[g] || {})
					if (!tools.length) q.push(false)
					tools.forEach(([, lvl]) => q.push(has(lvl)))
				}
			}
	}
	if (id === 'certs') {
		const c = a.certs
		q.push(!!c.none || c.items.length > 0)
		if (!c.none) for (const i of c.items) q.push(has(i.name), has(i.category), has(i.year))
	}
	if (id === 'creative') {
		const c = a.creative
		q.push(!!c.none || c.items.length > 0)
		if (!c.none) for (const i of c.items) q.push(has(i.level))
	}
	if (id === 'sport') {
		const s = a.sport
		q.push(!!s.none || s.items.length > 0)
		if (!s.none)
			for (const i of s.items) {
				q.push(has(i.level), has(i.years))
				if (i.level === 'Peşəkar') q.push(has(i.comp) && has(i.place))
			}
	}
	return [q.filter(Boolean).length, q.length]
}

export function countAll(a: TalentAnswers) {
	const per = Object.fromEntries(STAGES.map(s => [s.id, countStage(a, s.id)])) as Record<StageId, [number, number]>
	const answered = Object.values(per).reduce((n, [x]) => n + x, 0)
	const total = Object.values(per).reduce((n, [, t]) => n + t, 0)
	return { per, answered, total }
}

export const stageComplete = (a: TalentAnswers, id: StageId) => {
	const [x, t] = countStage(a, id)
	return t > 0 && x === t
}

// ------------------------------------------------------------------ CV import
// Fill only what is still empty; keep everything the person already entered.
export function mergeCv(cur: TalentAnswers, cv: any): TalentAnswers {
	const a = normalize(JSON.parse(JSON.stringify(cur)))
	if (!cv || typeof cv !== 'object') return a
	const fill = (t: any, s: any) => {
		for (const [k, v] of Object.entries(s || {})) if (!has(t[k]) && has(v)) t[k] = v
	}
	if (cv.education) {
		if (!a.education.level && cv.education.level) {
			a.education.level = cv.education.level
			a.education.degrees = (DEGREES_FOR[cv.education.level] || []).map(level => ({ level }))
		}
		for (const d of cv.education.degrees || []) {
			let t = a.education.degrees.find(x => x.level === d.level)
			if (!t && (DEGREES_FOR[a.education.level || ''] || []).includes(d.level)) {
				t = { level: d.level }
				a.education.degrees.push(t)
			}
			if (t) fill(t, d)
		}
	}
	if (cv.languages?.items?.length && !a.languages.none) {
		for (const i of cv.languages.items) {
			const t = a.languages.items.find(x => x.lang === i.lang)
			if (t) fill(t, i)
			else a.languages.items.push({ ...i })
		}
	}
	if (cv.work?.jobs?.length) {
		if (!a.work.has) a.work.has = 'Bəli'
		if (a.work.has === 'Bəli')
			for (const j of cv.work.jobs) {
				const same = a.work.jobs.find(x => (x.company || '').toLowerCase() === (j.company || '').toLowerCase() && (x.position || '').toLowerCase() === (j.position || '').toLowerCase())
				if (same) fill(same, j)
				else a.work.jobs.push({ ...j })
			}
	}
	if (cv.digital && !a.digital.none) {
		for (const g of Object.keys(OPT.tools) as ToolGroup[]) {
			const found = cv.digital[g]
			if (!found || !Object.keys(found).length) continue
			if (!a.digital.groups.includes(g)) a.digital.groups.push(g)
			for (const [name, lvl] of Object.entries(found)) if (!(name in a.digital[g]) || !a.digital[g][name]) a.digital[g][name] = (lvl as Level3) || a.digital[g][name] || ''
		}
	}
	if (cv.certs?.items?.length && !a.certs.none) {
		for (const c of cv.certs.items) if (!a.certs.items.some(x => (x.name || '').toLowerCase() === (c.name || '').toLowerCase())) a.certs.items.push({ ...c })
	}
	if (cv.creative?.items?.length && !a.creative.none) {
		for (const c of cv.creative.items) if (!a.creative.items.some(x => x.skill === c.skill)) a.creative.items.push({ skill: c.skill })
	}
	if (cv.sport?.items?.length && !a.sport.none) {
		for (const s of cv.sport.items) if (!a.sport.items.some(x => x.sport === s.sport)) a.sport.items.push({ sport: s.sport })
	}
	return a
}
